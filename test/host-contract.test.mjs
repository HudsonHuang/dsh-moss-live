/**
 * Host contract tests for the pieces that do not need a live relay:
 *
 * - createTaskRunner: the ctx.subagents contract (getProvider/startActivation
 *   shapes) and its degradation behaviour. A DSH API drift used to break the
 *   subagent path at runtime (ctx.subagents.list is not a function,
 *   2026-11-12) with no test noticing — these tests pin the contract both
 *   ways: API present -> called with the documented shape; API missing or
 *   broken -> graceful fallback to the main session with the reason recorded.
 * - resolveRelayToken: user-writable location, legacy migration, read-only
 *   degradation (P2-2).
 * - localRequestAllowed + the /speech/calls and /speech/call/sandbox* guards
 *   (P2-4).
 * - the rotating debug log and its env override (P2-1: tests must never write
 *   debug lines into the source tree).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  apply,
  buildCallRecordMessage,
  SESSION_POLICY,
  createTaskRunner,
  localRequestAllowed,
  resolveRelayToken,
} from '../index.js'
import { appendJsonLine, logTargetFromEnv } from '../lib/rotating-log.mjs'
import { startMockMoss, connectBrowser, freePort } from '../lib/mock-moss.mjs'
import { startLocalClient } from '../vendor/runtime/server.mjs'

// P2-1: test runs must not append debug lines into the source tree.
process.env.DSH_MOSS_RELAY_DEBUG_LOG = join(tmpdir(), `dsh-host-test-debug-${process.pid}.jsonl`)
process.env.DSH_MOSS_RUN_DEBUG_LOG = join(tmpdir(), `dsh-host-test-run-${process.pid}.jsonl`)

const TASK = { delegationId: 'call_x', objective: '查一下北京今天的天气', purpose: 'task', context: [] }
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function runnerFixture({ subagents, waitImpl, promptImpl, agentsParent = { id: 'parent-agent' }, cwd = '/work', settings = {} } = {}) {
  const promptCalls = []
  const cancelCalls = []
  const debugEntries = []
  const ctx = {
    subagents,
    agents: { get: () => agentsParent },
    sessions: { get: () => ({ header: { cwd }, seq: 7 }) },
    sessionController: {
      cancel: args => { cancelCalls.push(args) },
      prompt: async args => { promptCalls.push(args); if (promptImpl) await promptImpl(args) },
      wait: waitImpl ?? (async () => ({
        reason: 'done',
        output: { records: [{ type: 'event', event: { type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '主会话回答' }] } } } }] },
      })),
    },
  }
  const merged = { sessionTimeoutMs: 1000, lateResultMaxMs: 0, ...settings }
  const state = { boundSessionId: 'session-1', subagentDisabled: false }
  const { run } = createTaskRunner({ ctx, settings: merged, state, debug: entry => debugEntries.push(entry) })
  return { run, ctx, state, promptCalls, cancelCalls, debugEntries }
}

test('a voice task goes to the conversation\'s own agent, which decides the depth', async () => {
  // 2026-12-03: the voice layer used to spawn a subagent first, which forced the
  // parent's maximum reasoning effort on every task and hid the section history.
  // The conversation's own agent is now the primary executor: it answers simple
  // questions itself and chooses a child's effort only when it delegates.
  let subagentCalls = 0
  const { run, promptCalls, debugEntries } = runnerFixture({
    subagents: {
      getProvider: () => ({ name: 'spawn' }),
      startActivation: async () => { subagentCalls += 1; return { childId: 'x', result: Promise.resolve({ output: [] }), dispose: async () => {} } },
      interrupt: () => {},
    },
  })
  const result = await run(TASK, { signal: new AbortController().signal })

  assert.equal(result, '主会话回答')
  assert.equal(promptCalls.length, 1)
  assert.equal(subagentCalls, 0, '主会话可用时不得绕过它直接拉子代理')
  assert.ok(debugEntries.some(entry => entry.mode === 'session'), JSON.stringify(debugEntries))

  const prompt = promptCalls[0].content[0].text
  assert.match(prompt, /查一下北京今天的天气/, 'objective 必须完整进 prompt')
  assert.match(prompt, /session-1/, '必须把会话 id 交给它，便于委派时让子代理查历史')
  assert.match(prompt, /思考强度/, '必须提醒它按难度选子代理强度，而不是一律拉满')
  assert.match(prompt, /session_search/, '必须告诉它有历史可查')
  assert.match(prompt, /200 字/, '回复要能被直接念出来')
})

test('an urgent instruction cancels the running turn but keeps the queue', async () => {
  // "立刻发布" / "马上停" must not wait behind the current turn: cancel stops
  // the running turn, the documented semantics keep queued inbox work, and this
  // instruction is then delivered right behind that queue.
  const { run, cancelCalls, promptCalls, debugEntries } = runnerFixture({})
  await run({ ...TASK, urgent: true }, { signal: new AbortController().signal })

  assert.equal(cancelCalls.length, 1, '紧急指令必须先中断当前这一轮')
  assert.equal(cancelCalls[0].sessionId, 'session-1')
  assert.equal(promptCalls.length, 1, '中断之后仍然要把这条指令送进去')
  assert.ok(debugEntries.some(entry => entry.mode === 'urgent-cancel'), JSON.stringify(debugEntries))
})

test('a normal instruction is queued without cancelling anything', async () => {
  const { run, cancelCalls } = runnerFixture({})
  await run(TASK, { signal: new AbortController().signal })
  assert.equal(cancelCalls.length, 0, '普通请求不能打断正在跑的任务')
})

test('when the conversation cannot answer, a subagent gets the documented activation shape', async () => {
  const captured = {}
  const activation = {
    childId: 'child-1',
    result: Promise.resolve({ output: [{ type: 'text', text: '子代理结果' }] }),
    dispose: async () => {},
  }
  const { run, debugEntries } = runnerFixture({
    promptImpl: async () => { throw new Error('session is busy') },
    subagents: {
      getProvider: name => (name === 'spawn' ? { name: 'spawn' } : null),
      startActivation: async spec => { Object.assign(captured, spec); return activation },
      interrupt: () => {},
    },
  })
  const result = await run(TASK, { signal: new AbortController().signal })

  assert.equal(result, '子代理结果')
  assert.equal(captured.provider, 'spawn')
  assert.equal(captured.label, 'voice-task')
  assert.equal(captured.delivery, 'caller')
  assert.equal(captured.parent && captured.parent.id, 'parent-agent')
  assert.equal(captured.cwd, '/work')
  assert.ok(captured.signal instanceof AbortSignal)
  assert.match(captured.prompt[0].text, /查一下北京今天的天气/, 'objective 必须完整进 prompt')
  assert.match(captured.prompt[0].text, /session-1/, '子代理没有历史，必须拿到会话 id 去查')
  assert.ok(debugEntries.some(entry => entry.mode === 'fallback' && entry.reason === 'session-error'))
  assert.ok(debugEntries.some(entry => entry.mode === 'subagent' && entry.provider === 'spawn'))
})

test('a subagents API drift only matters on the fallback path and is reported', async () => {
  const { run, debugEntries } = runnerFixture({
    promptImpl: async () => { throw new Error('session is busy') },
    subagents: { list: () => [] },
  })
  await assert.rejects(run(TASK, { signal: new AbortController().signal }), /没有执行通道/)
  assert.ok(
    debugEntries.some(entry => entry.mode === 'fallback' && entry.reason === 'no-provider-or-parent'),
    '降级原因必须记录：' + JSON.stringify(debugEntries),
  )
})

test('the front model is told it has history, not that it is blind', () => {
  // 2026-12-03: the voice front model answered "我只能看到咱们这次通话里说过的话"
  // to a user who had opened the call from a long-running section. The prompt
  // must forbid that claim and route the question instead.
  const rules = SESSION_POLICY.instructions
  assert.match(rules, /不要声称自己看不到历史/)
  assert.match(rules, /dsh_task/, '过往相关的问题必须转交，而不是自己否认')
})

test('clientTimeZone follows the host timezone by default and can be pinned', async () => {
  const hostZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const auto = runnerFixture({ settings: { clientTimeZone: '' } })
  await auto.run(TASK, { signal: new AbortController().signal })
  assert.equal(auto.promptCalls[0].clientTimeZone, hostZone, '默认必须跟随宿主时区（P2-3）')

  const pinned = runnerFixture({ settings: { clientTimeZone: 'Asia/Tokyo' } })
  await pinned.run(TASK, { signal: new AbortController().signal })
  assert.equal(pinned.promptCalls[0].clientTimeZone, 'Asia/Tokyo')
})

test('resolveRelayToken persists to the user directory and is reused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-token-'))
  const first = resolveRelayToken({ dir })
  assert.match(first, /^[0-9a-f]{64}$/)
  assert.equal(resolveRelayToken({ dir }), first, '同一安装必须复用同一个 token（重连不再 403）')
  assert.equal(readFileSync(join(dir, '.relay-token'), 'utf8').trim(), first)
})

test('resolveRelayToken migrates the legacy package-dir token once', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-token-'))
  const legacyDir = mkdtempSync(join(tmpdir(), 'dsh-token-legacy-'))
  const legacyFile = join(legacyDir, '.relay-token')
  writeFileSync(legacyFile, 'f'.repeat(64) + '\n')

  const token = resolveRelayToken({ dir, legacyFile })
  assert.equal(token, 'f'.repeat(64), '旧包目录里的 token 必须被迁移，老通话页不掉线')
  assert.equal(readFileSync(join(dir, '.relay-token'), 'utf8').trim(), token)
  assert.equal(resolveRelayToken({ dir, legacyFile }), token)
})

test('resolveRelayToken degrades to a random token when nothing is writable', () => {
  const fileAsDir = join(mkdtempSync(join(tmpdir(), 'dsh-token-')), 'a-file')
  writeFileSync(fileAsDir, 'x')
  const debugEntries = []
  const token = resolveRelayToken({ dir: fileAsDir, debug: entry => debugEntries.push(entry) })
  assert.match(token, /^[0-9a-f]{64}$/)
  assert.ok(debugEntries.some(entry => entry.mode === 'relay-token-unwritable'), '不可写必须记录原因')
})

test('localRequestAllowed: loopback plus token or harness origin, nothing else', () => {
  const token = 'd'.repeat(64)
  const origins = ['http://127.0.0.1:63881', 'dsh-app://app']
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '10.0.0.5' }, headers: { 'x-dsh-speech-token': token } }, { token, origins }), false, '远程地址必须拒绝')
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '127.0.0.1' }, headers: {} }, { token, origins }), false, '无凭证本地请求必须拒绝')
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '::1' }, headers: { 'x-dsh-speech-token': token } }, { token, origins }), true)
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '::ffff:127.0.0.1' }, headers: { origin: 'http://127.0.0.1:63881' } }, { token, origins }), true)
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '127.0.0.1' }, headers: { 'x-dsh-speech-token': 'e'.repeat(64), origin: 'http://evil.example' } }, { token, origins }), false, '错 token + 陌生 Origin 必须拒绝')
  // The desktop shell's custom scheme may vary per build; the relay's WebSocket
  // side already trusts it, and the panel's history fetch comes from there.
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '127.0.0.1' }, headers: { origin: 'dsh-app://dsh' } }, { token, origins }), true)
  assert.equal(localRequestAllowed({ socket: { remoteAddress: '127.0.0.1' }, headers: { origin: 'https://evil.example' } }, { token, origins }), false, '普通网站 Origin 必须拒绝')
})

test('the calls and sandbox routes reject unauthenticated callers (P2-4)', async () => {
  const routes = new Map()
  const ctx = {
    effect(fn) { try { fn() } catch { /* registration failures surface in tests */ } },
    logger: { info() {}, warn() {} },
    webServer: {
      register({ path, handler }) { routes.set(path, handler) },
      getOrigin() { return 'http://127.0.0.1:63881' },
    },
    sessions: { get: () => undefined },
    sessionController: { create: async () => ({ sessionId: 'sandbox-1' }) },
    workspaceController: { archiveSession: async () => {} },
    agents: { get: () => undefined },
    subagents: undefined,
  }
  const callsDir = join(mkdtempSync(join(tmpdir(), 'dsh-host-')), 'calls')
  apply(ctx, { callsDir, apiKey: 'k' })
  const token = readFileSync(join(dirname(callsDir), '.relay-token'), 'utf8').trim()

  const freshRes = () => ({
    code: 0,
    body: '',
    writeHead(code) { this.code = code },
    end(body) { this.body = body },
  })

  for (const path of ['/speech/calls', '/speech/call/sandbox', '/speech/call/sandbox/close']) {
    const handler = routes.get(path)
    assert.ok(handler, path + ' 应被注册')

    const remote = freshRes()
    await handler({ method: 'GET', url: path, headers: {}, socket: { remoteAddress: '10.0.0.5' } }, remote)
    assert.equal(remote.code, 403, path + ' 必须拒绝远程请求')

    const anonymous = freshRes()
    await handler({ method: 'GET', url: path, headers: {}, socket: { remoteAddress: '127.0.0.1' } }, anonymous)
    assert.equal(anonymous.code, 403, path + ' 必须拒绝无凭证的本地请求')
  }

  // The authorised path still works (list only — the sandbox open path would
  // start a real relay, which this unit test must not do).
  const ok = freshRes()
  await routes.get('/speech/calls')(
    { method: 'GET', url: '/speech/calls?limit=5', headers: { 'x-dsh-speech-token': token }, socket: { remoteAddress: '127.0.0.1' } },
    ok,
  )
  assert.equal(ok.code, 200, '带 token 的本地请求应正常返回')
  assert.ok(JSON.parse(ok.body).calls)
})

test('appendJsonLine rotates at maxBytes and keeps bounded backups', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-rotate-'))
  const file = join(dir, 'debug.jsonl')
  for (let index = 0; index < 40; index++) {
    appendJsonLine(file, { index, pad: 'x'.repeat(50) }, { maxBytes: 200, keep: 2 })
  }
  const names = readdirSync(dir).sort()
  assert.ok(names.includes('debug.jsonl'))
  assert.ok(names.includes('debug.jsonl.1'))
  assert.ok(names.includes('debug.jsonl.2'))
  assert.ok(!names.includes('debug.jsonl.3'), 'keep=2 时不得出现第 3 份备份')
  assert.ok(names.length <= 3, '备份总数必须有界：' + names.join(','))
})

test('logTargetFromEnv: off disables, a path overrides, unset keeps the default', () => {
  assert.equal(logTargetFromEnv('off', '/x/log.jsonl'), '')
  assert.equal(logTargetFromEnv('/tmp/other.jsonl', '/x/log.jsonl'), '/tmp/other.jsonl')
  assert.equal(logTargetFromEnv(undefined, '/x/log.jsonl'), '/x/log.jsonl')
})

test('relay debug lines go to the env target, never into the source tree', async () => {
  const target = join(mkdtempSync(join(tmpdir(), 'dsh-dbg-')), 'relay.jsonl')
  process.env.DSH_MOSS_RELAY_DEBUG_LOG = target
  const treeFile = new URL('../vendor/.relay-debug.jsonl', import.meta.url)
  const snapshot = () => { try { return readFileSync(treeFile, 'utf8') } catch { return null } }
  const before = snapshot()

  const moss = await startMockMoss()
  const relay = await startLocalClient({
    listen: `127.0.0.1:${await freePort()}`,
    url: moss.url,
    apiKey: 'test-key',
    model: 'moss-live-1.0',
    delegation: 'client',
    run: async () => 'ok',
    token: 'e'.repeat(64),
    maxConcurrency: 2,
    executionTimeoutMs: 30000,
  })
  const browser = await connectBrowser(relay.url)
  try {
    await browser.waitFor(() => browser.framesOf('session_attached').length > 0, { label: 'session_attached' })
    browser.sendRaw('{"action":"bad.frame"}')
    await sleep(200)
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }

  const logged = readFileSync(target, 'utf8')
  assert.match(logged, /ws-upgrade|browser-input-error|relay-notice/, '调试行应落在 env 指定的临时文件')
  assert.equal(snapshot(), before, '源码树里的 vendor/.relay-debug.jsonl 不得被测试改动')
})

test('the saved-call bubble is a DSH-valid user message, id included', () => {
  // 2026-12-02: writeCallRecord appended a user/message without a message id.
  // Session.append accepted it, the reader rejected it as corrupt, and one
  // corrupt log killed session_search for the whole profile. Pin the shape.
  const message = buildCallRecordMessage('/Users/juju/.dsh/moss-live/calls/20261202-234500.md')
  assert.match(message.id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, '合成消息必须带消息 id')
  assert.equal(message.role, 'user')
  assert.equal(message.source.kind, 'user')
  assert.equal(message.content[0].type, 'text')
  assert.match(message.content[0].text, /20261202-234500\.md/)
  assert.notEqual(buildCallRecordMessage('a.md').id, message.id, '两条记录不能共用同一个消息 id')
})

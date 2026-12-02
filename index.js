/**
 * Host half of the Speech Agent bundle.
 *
 * Thin wrapper around the MOSS-Live browser demo (vendored from
 * `@mossai/mosslive@0.1.0`'s official `examples/browser-demo`, MIT):
 *
 *   1. serves the demo UI + relays the browser to MOSS with the API key
 *      (the demo's own `startLocalClient`);
 *   2. hands the demo's delegation tasks to the DSH session that opened the call,
 *      and returns the agent's final answer as the spoken result.
 *
 * Nothing else of MOSS is reimplemented: duplex audio, VAD, barge-in and the
 * delegation protocol all stay in the official demo/SDK.
 */
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, extname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCallStore } from './lib/call-store.mjs'
import { appendJsonLine, logTargetFromEnv } from './lib/rotating-log.mjs'
import { LATE_RESULT_GIVE_UP } from './lib/copy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))

/**
 * Load the vendored relay lazily. A missing npm dependency then becomes a
 * diagnosable startup error with a fix, instead of throwing while the plugin
 * module is imported (where the user only sees "plugin failed to load").
 */
let startLocalClientPromise = null
function loadRuntime() {
  startLocalClientPromise ??= import('./vendor/runtime/server.mjs').then(module => module.startLocalClient)
  return startLocalClientPromise
}

const RUNTIME_DEPENDENCIES = ['ws', '@mossai/mosslive']

/**
 * Wrapper change: default budget for late result recovery — how long the
 * fallback executor keeps waiting for a reply after the first wait timeout so
 * it can still be spoken and recorded (see waitWithLateRecovery).
 */
export const LATE_RESULT_MAX_MS = 15 * 60 * 1000

/** Name of the first dependency the relay needs that cannot be resolved, or ''. */
export function missingRuntimeDependency() {
  if (typeof import.meta.resolve !== 'function') return ''
  for (const dependency of RUNTIME_DEPENDENCIES) {
    try { import.meta.resolve(dependency) } catch { return dependency }
  }
  return ''
}

/**
 * Translate the relay's startup failures into something a user can act on.
 * Used by the /speech/call/open handler so the panel never shows a bare
 * `PUBLIC_WSS_URL_REQUIRED` / `EADDRINUSE`.
 */
export function describeStartError(error, settings = DEFAULTS) {
  const message = String(error && error.message ? error.message : error)
  const dependency = error && error.code === 'ERR_MODULE_NOT_FOUND' || /Cannot find (package|module)/.test(message)
  if (dependency) {
    return `插件依赖未安装（${message.split('\n')[0]}）：在插件目录 ${HERE} 执行 npm ci，然后重载插件；运行 npm run doctor 可检查。`
  }
  if (message === 'API_KEY_REQUIRED') {
    return 'MOSS API key 为空或含换行：填插件配置 apiKey、环境变量 MOSS_API_KEY，或插件目录下的一行 .moss-api-key。'
  }
  if (message === 'PUBLIC_WSS_URL_REQUIRED') {
    return `mossUrl 不合法：必须是 wss:// 地址（本机开发可用 ws://127.0.0.1），且不能带用户名、密码、query 或 hash。当前：${settings.mossUrl}`
  }
  if (message === 'INVALID_LOCAL_CONFIGURATION') {
    return `listen/delegation 不合法：listen 必须是 127.0.0.1:端口；当前：${settings.listen}`
  }
  if (error && error.code === 'EADDRINUSE' || /EADDRINUSE/.test(message)) {
    const port = (() => { try { return new URL('http://' + settings.listen).port || '17861' } catch { return '17861' } })()
    const owner = process.platform === 'win32'
      ? `netstat -ano | findstr :${port}`
      : `lsof -nP -iTCP:${port} -sTCP:LISTEN`
    return `本地中继端口 ${settings.listen} 被占用：把插件配置 listen 改成 127.0.0.1:${Number(port) + 1}，或先停掉占用进程（${owner} 查到 PID 后结束它）。`
  }
  return `本地中继启动失败：${message}。运行 npm run doctor 检查依赖、端口和 key。`
}

export const name = 'dsh-moss-live'
export const inject = ['webServer', 'sessionController', 'sessions', 'workspaceController', 'agents', 'subagents']

const DEFAULTS = {
  mossUrl: 'wss://api.mosi.cn/v1/realtime',
  model: 'moss-live-1.0',
  listen: '127.0.0.1:17861',
  apiKey: '',
  keyFile: '.moss-api-key',
  user: 'dsh-voice-user',
  // Wrapper change: '' follows the host timezone (Intl), or pin one explicitly.
  clientTimeZone: '',
  sessionTimeoutMs: 180000,
  // Wrapper change: how long the fallback executor keeps waiting for a late
  // reply after the first wait timeout, so the result can still be spoken.
  lateResultMaxMs: LATE_RESULT_MAX_MS,
  callsDir: '',
  subagentProviders: ['spawn', 'fork'],
}

/**
 * Where call records live.
 *
 * A published plugin must not write into its own package directory (that is a
 * `node_modules` path), so the default is the harness home. Older versions
 * wrote markdown next to the plugin; those are migrated once into the new
 * directory so the history does not start empty after an upgrade.
 */
function resolveCallsDir(settings) {
  if (settings.callsDir) {
    return isAbsolute(settings.callsDir) ? settings.callsDir : join(HERE, settings.callsDir)
  }
  // The plugin process does not inherit the shell's DSH_HOME, so fall back to
  // the same default the harness itself uses.
  const home = String(process.env.DSH_HOME || '').trim() || join(homedir(), '.dsh')
  return join(home, 'moss-live', 'calls')
}

/** Session policy pushed to MOSS right after attach: the real executor is DSH. */
export const SESSION_POLICY = {
  instructions: [
    '你是 DSH 的语音前端：负责听、把需求问清楚、交给后台执行、然后把结果说给用户。',
    '一、先澄清，再转交。',
    '1. 用户的请求如果缺关键信息（查哪里的天气、什么时候、给谁、哪个文件），先用一句话问清楚，不要猜，也不要先转出去。',
    '2. 一次只问一个最关键的问题；用户补全后立刻转交，不要反复确认。',
    '3. 信息齐了就马上调 dsh_task，把用户原话（含地点、时间、条件）完整放进 objective。',
    '二、话术要自然，别解说机制。',
    '4. 不要再说「我转过去」「已经转过去了」「任务已经排上了」这类话——用户不关心你有没有后台。',
    '5. 用自然的短句，例如「我查一下」「好，我看看」「马上告诉你」；结果回来后直接说结果。',
    '6. 不要每句都用同一个句式，按场景换着说；拿不准就简短些。',
    '三、其他。',
    '7. 用户问进展时调用 dsh_tasks，用口语汇总。',
    '8. 用户问你是谁或用什么模型：听和说是 MOSS-Live，思考和执行是 DSH 上的 DeepSeek；不要自称「小默」。',
    '9. 判断标准：用户要的是「查/做/订/提醒/找/算」这类有明确产出的结果，一律调 dsh_task 转交；只有闲聊、确认、澄清性追问才直接回答。宁可多转交，不要抢答。',
    '11. 用户说「停下」「别弄了」「马上」「立刻」「现在就」时，把这条请求调 dsh_task 转交，并在参数里设 urgent=true：后台会中断当前这一轮，让排队的请求和这条紧急指令按顺序立刻执行。urgent 只表示「现在就要送到」，动作内容照原话放 objective。',
    '10. 不要声称自己看不到历史。后台（DSH）记得这个会话过去聊过什么；用户说「之前那个」「上次说的」时，直接调 dsh_task，并在 objective 里保留指代，不要让他重讲一遍。',
  ].join('\n'),
  persona: {
    name: 'DSH 语音助手',
    prompt: '你是 DSH 的语音助手。说话像一个靠谱的同事：先听清楚，必要时问一句，然后把事办了，回来把结果讲清楚。不要自称「小默」，也不要解释自己背后有什么系统。语气自然、简洁、口语化。',
  },
}

function json(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(payload)
}

/**
 * Name of the first provider that is actually registered, or ''.
 *
 * This DSH no longer exposes `subagents.list()`; `getProvider(name)` is the only
 * way in, so the plugin probes the configured names and the two local backends
 * DSH ships. Extracted so the ordering is testable without a live context.
 */
export function pickSubagentProvider(getProvider, candidates) {
  for (const name of candidates) {
    if (!name) continue
    try {
      if (getProvider(name)) return name
    } catch { /* a provider lookup must never fail a task */ }
  }
  return ''
}

/**
 * Prompt for the fallback path, where a subagent runs the task directly.
 * Subagents start without this conversation's history, so they get the session
 * id and are told to look it up instead of guessing.
 */
function buildPrompt(task, sessionId = '') {
  const lines = []
  if (task.purpose === 'reasoning') {
    lines.push('语音通话中，用户希望你先把这个问题想清楚再回答；下面的结果会直接被念出来，请用适合口语朗读的短句作答。')
  } else {
    lines.push('语音通话中，用户交给了你一个任务。做完后请用一段适合直接朗读的中文口语回复（结论在前，200 字以内，不要 Markdown、不要代码块、不要罗列文件路径）。')
  }
  lines.push('')
  lines.push('任务：' + task.objective)
  lines.push('')
  lines.push('执行方式由你决定：能马上做完就做；需要等、需要定时、需要明天提醒的，用 DSH 自己的调度能力安排，不要空等。')
  if (sessionId) {
    lines.push('')
    lines.push(`当前会话 id：${sessionId}。你没有这次对话的历史；用户提到「之前那个」时，用 session_search 按这个会话去查，不要让他重讲。`)
  }

  const context = Array.isArray(task.context) ? task.context.slice(-4) : []
  if (context.length) {
    lines.push('')
    lines.push('最近对话：')
    for (const item of context) {
      const role = item.role === 'user' ? '用户' : item.role === 'assistant' ? '助手' : item.role
      lines.push(`- ${role}: ${item.content}`)
    }
  }
  return lines.join('\n')
}

/**
 * Prompt for the primary path: the conversation's own agent handles the task.
 *
 * It already knows this section's history, so it can answer simple things
 * directly and only delegate what needs work — and when it delegates, it picks
 * the child's reasoning effort itself instead of the harness forcing the
 * parent's maximum on everything.
 */
export function buildDispatchPrompt(task, sessionId = '') {
  const lines = [
    '（语音通话转述）用户刚在电话里说了下面这件事，你的回复会被直接念给他听。',
    '',
    '任务：' + task.objective,
    '',
    '（以下说明用户听不到）',
    '- 简单问题（闲聊、常识、一两步能答）直接回答，不要拉子代理；需要查证、执行、动文件/网络/本机时才委派。',
    '- 用户要求「立刻/马上/现在就」做某件事时，把它当成紧急指令：先做完手头最小的一步，再立刻执行它，不要排在别的活儿后面。',
    '- 委派时按难度选子代理的思考强度：简单查询用低强度，复杂分析才用高强度，不要一律拉满。',
    '- 你知道这个会话的历史：用户提到过去的事，先用上下文回答；需要更早的细节就用 session_search 查。',
  ]
  if (sessionId) lines.push(`- 委派子代理时把当前会话 id 告诉它：${sessionId}。子代理没有历史，只能靠这个 id 去查。`)
  lines.push('- 回复口语化、结论在前、200 字以内；不要 Markdown、代码块或文件路径。')

  const context = Array.isArray(task.context) ? task.context.slice(-4) : []
  if (context.length) {
    lines.push('', '最近几句：')
    for (const item of context) {
      const role = item.role === 'user' ? '用户' : item.role === 'assistant' ? '助手' : item.role
      lines.push(`- ${role}: ${item.content}`)
    }
  }
  return lines.join('\n')
}

/** Pick the last assistant text out of the Session records returned by `wait`. */
function extractReply(waited) {
  const records = waited && waited.output && Array.isArray(waited.output.records) ? waited.output.records : []
  let text = ''
  for (const record of records) {
    const event = record && record.type === 'event' ? record.event : null
    if (!event || event.type !== 'assistant/message') continue
    const message = event.data && event.data.message
    const content = message && Array.isArray(message.content) ? message.content : []
    const parts = content.filter(block => block && block.type === 'text').map(block => block.text)
    if (parts.length) text = parts.join('\n')
  }
  return text.trim()
}

/**
 * Wait for a session reply and keep waiting past the first wait timeout, so a
 * late result is still returned to the caller — and thereby spoken and
 * recorded by the relay's long-task commentary path — instead of being
 * dropped the moment the wait budget expires.
 *
 * Wrapper change: before this, `run()` answered 「这个任务还在跑，我过一会儿再把
 * 结果告诉你」 at the first wait timeout and never looked at the session again:
 * a second, contradicting promise on top of the relay's long-task one, and the
 * real result was never delivered. Now consecutive wait slices keep covering
 * the session until the reply lands or `maxLateMs` is exhausted; the only
 * promise copy is LONG_TASK_PROMISE (lib/copy.mjs), and it is kept.
 */
export async function waitWithLateRecovery(wait, { sessionId, afterSeq = 0, timeoutMs, maxLateMs = LATE_RESULT_MAX_MS, maxMessages = 80 } = {}) {
  let seq = afterSeq
  let budget = Math.max(0, Number(maxLateMs) || 0)
  const slice = Math.max(1, Number(timeoutMs) || 1)
  for (;;) {
    const waited = await wait({ sessionId, timeoutMs: slice, afterSeq: seq, maxMessages })
    if (!waited || waited.reason !== 'timeout') return waited
    // Skip past records this slice already saw, so the next one only waits for
    // what is new (harmless no-op when the records carry no seq).
    for (const record of waited.output && Array.isArray(waited.output.records) ? waited.output.records : []) {
      const value = Number(record && record.seq)
      if (Number.isFinite(value) && value > seq) seq = value
    }
    budget -= slice
    if (budget <= 0) return waited
  }
}

function readKeyFile(path) {
  if (!path) return ''
  try {
    const target = isAbsolute(path) ? path : join(HERE, path)
    return readFileSync(target, 'utf8').trim()
  } catch {
    return ''
  }
}

/**
 * Stable per-install token so an open call page survives a relay restart.
 *
 * Wrapper change: it used to live in the package directory, which is read-only
 * for a published plugin — the write silently failed, every restart minted a
 * random token, and any reconnecting call page got 403 forever. The token now
 * lives next to the calls directory (user-writable), and an old package-dir
 * token is migrated once so open pages survive the upgrade. If even the user
 * directory is unwritable a random per-start token is returned (logged), which
 * degrades to the old behaviour instead of throwing.
 */
export function resolveRelayToken({ dir, legacyFile = '', debug = () => {} }) {
  const file = join(dir, '.relay-token')
  const valid = value => /^[0-9a-f]{64}$/.test(String(value || '').trim())
  try {
    const existing = readFileSync(file, 'utf8').trim()
    if (valid(existing)) return existing
  } catch { /* create or migrate below */ }
  let token = ''
  if (legacyFile && legacyFile !== file) {
    try {
      const legacy = readFileSync(legacyFile, 'utf8').trim()
      if (valid(legacy)) token = legacy
    } catch { /* no legacy install */ }
  }
  if (!token) token = randomUUID().replace(/-/g, '') + randomUUID().replace(/-/g, '')
  try {
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, token + '\n', { mode: 0o600 })
  } catch (error) {
    debug({ mode: 'relay-token-unwritable', error: String(error && error.message ? error.message : error) })
  }
  return token
}

/**
 * Wrapper change: /speech/calls and /speech/call/sandbox* expose call
 * recordings and can create or archive sessions, so they must not answer
 * arbitrary callers. Rule: loopback only (the harness UI is local) AND either
 * the relay token (x-dsh-speech-token header) or the harness UI's own Origin.
 * Residual risk is accepted and documented: a same-user local process can read
 * the token file itself, so this raises the bar for remote and casual callers
 * rather than being a hard sandbox.
 */
export function localRequestAllowed(req, { token = '', origins = [] } = {}) {
  const remote = String(req.socket?.remoteAddress || '')
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote)) return false
  const given = Buffer.from(String(req.headers?.['x-dsh-speech-token'] || ''))
  const expected = Buffer.from(String(token || ''))
  if (given.length && expected.length && given.length === expected.length && timingSafeEqual(given, expected)) return true
  const origin = String(req.headers?.origin || '')
  // The desktop shell serves the UI from a custom scheme; its exact host can
  // vary, and the relay's WebSocket side already trusts the whole scheme.
  if (origin.startsWith('dsh-app://')) return true
  return Boolean(origin) && origins.includes(origin)
}

/**
 * Pin the surface-message contract this bundle relies on.
 *
 * DSH accepts a `user/message` whose message carries no `id`, but the very same
 * package rejects that event when a reader restores the log ("lacks an
 * identified message") and reports the whole stored session as corrupt. One
 * corrupt log then aborts the session-search index observation, so every
 * `session_search` call in the profile fails with "session history storage is
 * unavailable" (2026-12-02, sessions 1632ed10 / af3c2d35 / 0bb6e5f7). Validate
 * here, at the write site, instead of discovering it on read.
 */
function assertSurfaceMessage(message, subject = 'speech-agent surface message') {
  const fail = reason => { throw new Error(`${subject} ${reason}`) }
  if (typeof message?.id !== 'string' || message.id === '') fail('needs a non-empty string id')
  if (typeof message.role !== 'string' || message.role === '') fail('needs a role')
  if (typeof message.source?.kind !== 'string' || message.source.kind === '') fail('needs a source kind')
  if (!Array.isArray(message.content)) fail('needs a content array')
  return message
}

/** The synthetic user bubble that reports where a finished call was saved. */
export function buildCallRecordMessage(file) {
  return assertSurfaceMessage({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text: `📞 通话记录已保存：${file}` }],
    source: { kind: 'user' },
  })
}

function debugLog(ctx, entry) {
  // Wrapper change: size-rotated (2MB x 3) and redirectable
  // (DSH_MOSS_RUN_DEBUG_LOG: a path, or 'off') so tests never write the tree.
  appendJsonLine(logTargetFromEnv(process.env.DSH_MOSS_RUN_DEBUG_LOG, join(HERE, '.run-debug.jsonl')), { at: new Date().toISOString(), ...entry })
  ctx.logger?.info?.('speech agent: ' + JSON.stringify(entry))
}

/**
 * Wrapper change: the task runner is built by an exported factory so the host
 * contract can be tested without booting the relay — the exact shapes of
 * `ctx.subagents` (getProvider/startActivation), the prompt/wait pair, and the
 * degradation behaviour that a DSH API drift used to break at runtime
 * (ctx.subagents.list is not a function, 2026-11-12: four tasks silently fell
 * back to the main session).
 */
export function createTaskRunner({ ctx, settings, state, debug = () => {} }) {
  const providerCandidates = () => [...new Set([
    ...(Array.isArray(settings.subagentProviders) ? settings.subagentProviders : []),
    ...DEFAULTS.subagentProviders,
  ].filter(Boolean))]

  /** Preferred child provider, or '' when this profile has none registered. */
  function subagentProvider() {
    if (!ctx.subagents) return ''
    if (typeof ctx.subagents.getProvider !== 'function') return ''
    if (typeof ctx.subagents.startActivation !== 'function') return ''
    return pickSubagentProvider(name => ctx.subagents.getProvider(name), providerCandidates())
  }

  function textOf(result) {
    const blocks = result && Array.isArray(result.output) ? result.output : []
    return blocks.filter(block => block && block.type === 'text').map(block => block.text).join('\n').trim()
  }

  /**
   * Every voice task runs in its own subagent under the bound session: the
   * subagent does the work, the main conversation only carries the result.
   */
  async function runInSubagent(task, { signal }) {
    const sessionId = state.boundSessionId
    const provider = subagentProvider()
    if (!provider) return null
    // The bound conversation may be cold (sandbox, or simply not open in the
    // browser); resolve resumes it so it can own a child agent.
    let parent = ctx.agents && ctx.agents.get(sessionId)
    if (!parent) {
      const resolved = await ctx.sessionController.resolveAgent(sessionId)
      parent = resolved && resolved.agent ? resolved.agent : undefined
    }
    if (!parent) return null

    const session = ctx.sessions.get(sessionId)
    // Flat activation spec: `prompt`/`parent` are top-level fields in this DSH.
    // `agentPreset` is omitted on purpose — the child then joins the parent's
    // current generation, which is what a voice task wants.
    const activation = await ctx.subagents.startActivation({
      provider,
      label: 'voice-task',
      delivery: 'caller',
      signal,
      prompt: [{ type: 'text', text: buildPrompt(task, state.boundSessionId) }],
      parent,
      cwd: (session && session.header && session.header.cwd) || undefined,
    })

    const onAbort = () => {
      try { ctx.subagents.interrupt(activation.childId, { kind: 'ancestor', agent: parent }) } catch { /* gone */ }
    }
    signal.addEventListener('abort', onAbort, { once: true })
    try {
      const result = await activation.result
      const text = textOf(result)
      if (!text) return '这个任务在子代理里跑完了，但没有产出可以直接念出来的结论。'
      return text
    } finally {
      signal.removeEventListener('abort', onAbort)
      Promise.resolve(activation.dispose()).catch(() => {})
    }
  }

  /**
   * Primary path: hand the task to the bound conversation's own agent.
   *
   * It knows this section's history, so it can answer simple questions itself
   * and only delegate what needs work — and it chooses the child's reasoning
   * effort instead of the harness forcing the parent's maximum on everything.
   */
  async function runInSession(task, { signal }) {
    const sessionId = state.boundSessionId
    const session = ctx.sessions.get(sessionId)
    if (!session) return null
    const afterSeq = session.seq
    const requestId = 'speech-' + randomUUID()

    // Urgent instruction: stop the turn that is running now, keep the inbox
    // (the queued requests still run, in order), then deliver this one right
    // behind them. `cancel` is documented to retain pending inbox work.
    if (task.urgent) {
      try {
        ctx.sessionController.cancel({ sessionId })
        debug({ mode: 'urgent-cancel', objective: String(task.objective).slice(0, 60) })
      } catch (error) {
        debug({ mode: 'urgent-cancel-failed', error: String(error && error.message ? error.message : error) })
      }
    }

    const onAbort = () => {
      try { ctx.sessionController.cancel({ sessionId }) } catch { /* session already gone */ }
    }
    signal.addEventListener('abort', onAbort, { once: true })
    try {
      signal.throwIfAborted()
      await ctx.sessionController.prompt({
        requestId,
        sessionId,
        mode: 'queue',
        content: [{ type: 'text', text: buildDispatchPrompt(task, sessionId) }],
        clientTimeZone: settings.clientTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      }, signal)

      const waited = await waitWithLateRecovery(
        options => ctx.sessionController.wait(options, signal),
        {
          sessionId,
          afterSeq,
          timeoutMs: task.timeoutMs || settings.sessionTimeoutMs,
          maxLateMs: settings.lateResultMaxMs,
          maxMessages: 80,
        },
      )

      if (waited.reason === 'input-required') {
        return '这个任务在 DSH 里等你确认一下（审批或提问），处理完我马上继续。'
      }
      if (waited.reason === 'timeout') {
        // Late recovery exhausted its budget. Say only what is true: the reply
        // lives in the DSH conversation, but no further spoken delivery is
        // promised. This replaces 「我过一会儿再把结果告诉你」 — a promise the
        // old code never kept.
        return LATE_RESULT_GIVE_UP
      }
      const reply = extractReply(waited)
      return reply || '做完了，但这次没有产出可以直接念出来的结论，详情看对话里的记录。'
    } finally {
      signal.removeEventListener('abort', onAbort)
    }
  }

  async function run(task, { signal }) {
    const sessionId = state.boundSessionId
    if (!sessionId) throw new Error('没有绑定 DSH 会话：请从 DSH 对话里的电话按钮进入语音通话')
    if (!ctx.sessions.get(sessionId)) throw new Error('绑定的 DSH 会话已关闭，请回到对话重新发起通话')
    signal.throwIfAborted()

    try {
      const viaSession = await runInSession(task, { signal })
      if (viaSession !== null) {
        debug({ mode: 'session' })
        return viaSession
      }
      debug({ mode: 'fallback', reason: 'no-session' })
    } catch (error) {
      if (signal.aborted) throw error
      debug({ mode: 'fallback', reason: 'session-error', error: String(error && error.message ? error.message : error) })
    }

    // Only when the conversation itself cannot answer: a subagent that starts
    // fresh (no history) and gets the session id to look it up.
    if (!state.subagentDisabled) {
      try {
        const viaSubagent = await runInSubagent(task, { signal })
        if (viaSubagent !== null) {
          debug({ mode: 'subagent', provider: subagentProvider() })
          return viaSubagent
        }
        state.subagentDisabled = true
        debug({ mode: 'fallback', reason: 'no-provider-or-parent', candidates: providerCandidates() })
      } catch (error) {
        if (signal.aborted) throw error
        debug({ mode: 'fallback', reason: 'subagent-error', error: String(error && error.message ? error.message : error) })
      }
    }

    throw new Error('语音任务没有执行通道：主会话没有响应，也没有可用的子代理。')
  }

  return { run, runInSession, runInSubagent, subagentProvider, providerCandidates }
}

export function apply(ctx, config = {}) {
  const settings = { ...DEFAULTS, ...config }
  const apiKey = settings.apiKey || process.env.MOSS_API_KEY || readKeyFile(settings.keyFile)
  const callsDir = resolveCallsDir(settings)
  const callStore = createCallStore({ dir: callsDir, legacyDir: join(HERE, 'calls') })
  try { callStore.migrateLegacy() } catch { /* history stays empty, nothing else breaks */ }

  const relayTokenValue = resolveRelayToken({
    dir: dirname(callsDir),
    legacyFile: join(HERE, '.relay-token'),
    debug: entry => debugLog(ctx, entry),
  })
  const accessOrigins = [(() => { try { return ctx.webServer.getOrigin() } catch { return '' } })(), 'dsh-app://app'].filter(Boolean)
  /** Auth middleware for the routes that expose recordings or sessions. */
  const requireAuth = (req, res) => {
    if (localRequestAllowed(req, { token: relayTokenValue, origins: accessOrigins })) return true
    // The panel got a 403 with no visible reason; record exactly what the
    // renderer sent so the origin policy can be fixed from evidence.
    debugLog(ctx, {
      mode: 'route-denied',
      path: String(req.url || ''),
      origin: String(req.headers?.origin || ''),
      referer: String(req.headers?.referer || '').slice(0, 120),
      remote: String(req.socket?.remoteAddress || ''),
      expected: accessOrigins,
    })
    json(res, 403, { error: { code: 'FORBIDDEN', message: '需要本地调用凭证：请从 DSH 的语音面板访问，或在请求头 x-dsh-speech-token 带上 .relay-token 的值。' } })
    return false
  }
  const state = { server: null, starting: null, boundSessionId: null, sandboxSessionId: null, subagentDisabled: false }
  const missingDependency = missingRuntimeDependency()
  if (missingDependency) {
    // The panel still opens; clicking the phone button reports the fix instead
    // of the plugin silently failing to import.
    ctx.logger?.warn?.(`speech agent: 缺少运行时依赖 ${missingDependency}。在插件目录 ${HERE} 执行 npm ci；运行 npm run doctor 可检查。`)
  }

  const { run } = createTaskRunner({ ctx, settings, state, debug: entry => debugLog(ctx, entry) })

  /** After each call, write a Markdown record and leave only its path in chat. */
  async function writeCallRecord(entries) {
    try {
      const sessionId = state.boundSessionId
      const saved = callStore.save({ entries, sessionId })
      if (!saved) return
      const session = sessionId ? ctx.sessions.get(sessionId) : undefined
      if (session) {
        session.append('user/message', buildCallRecordMessage(saved.file), { surfaceOp: 'append' })
      }
    } catch (error) {
      debugLog(ctx, { mode: 'call-record-failed', error: String(error && error.message ? error.message : error) })
    }
  }

  function ensureServer() {
    if (state.server) return Promise.resolve(state.server)
    if (state.starting) return state.starting
    state.starting = loadRuntime().then(startLocalClient => startLocalClient({
      listen: settings.listen,
      url: settings.mossUrl,
      apiKey,
      model: settings.model,
      user: settings.user,
      delegation: 'client',
      run,
      token: relayTokenValue,
      historyDir: join(callsDir, '.raw'),
      onCallEnd: writeCallRecord,
      frameAncestors: (() => {
        const origin = (() => { try { return ctx.webServer.getOrigin() } catch { return '' } })()
        // dsh-app://app is the desktop shell's origin for the Web UI.
        return ['dsh-app://app', origin].filter(Boolean).join(' ')
      })(),
      allowedOrigins: (() => { try { return [ctx.webServer.getOrigin()] } catch { return [] } })(),
      instructions: SESSION_POLICY.instructions,
      persona: SESSION_POLICY.persona,
      maxConcurrency: 1,
      maxQueue: 8,
      executionTimeoutMs: settings.sessionTimeoutMs,
      maxProgressBytes: 600,
      maxPendingWrites: 256,
      maxTaskRecords: 4096,
      ackTimeoutMs: 15000,
      cancelGraceMs: 5000,
    })).then(server => {
      state.server = server
      state.starting = null
      ctx.logger?.info?.(`speech agent: MOSS demo listening on ${server.url.split('#')[0]}`)
      return server
    }).catch(error => {
      state.starting = null
      throw error
    })
    return state.starting
  }

  ctx.effect(() => () => {
    const server = state.server
    state.server = null
    if (server) Promise.resolve(server.close()).catch(() => {})
  })

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/speech/call/open',
    handler: async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1')
      const sessionId = url.searchParams.get('session')
      if (!apiKey) {
        json(res, 400, { error: { message: '缺少 MOSS API Key：在插件「语音通话」的配置里填 apiKey，或设置环境变量 MOSS_API_KEY，或在插件目录放一行 .moss-api-key；然后运行 npm run doctor 复检。' } })
        return
      }
      if (!sessionId) {
        json(res, 400, { error: { message: '缺少 session 参数' } })
        return
      }
      if (!ctx.sessions.get(sessionId)) {
        json(res, 404, { error: { message: '找不到这个会话，请先打开一个对话' } })
        return
      }
      state.boundSessionId = sessionId
      try {
        const server = await ensureServer()
        const embed = url.searchParams.get('embed') === '1'
        // Same-origin page: the parent (harness) page owns the microphone and
        // injects its stream, because the shell denies getUserMedia in frames.
        const token = server.url.split('#')[1] || ''
        const relayOrigin = `ws://${settings.listen}`
        // `session` travels with the page so a reconnect can re-bind this
        // conversation after the relay was restarted.
        const target = embed
          ? `/speech/app/product/embed.html?relay=${encodeURIComponent(relayOrigin)}&session=${encodeURIComponent(sessionId)}#${token}`
          : server.url
        json(res, 200, { url: target, sessionId, embed })
      } catch (error) {
        json(res, 500, { error: { code: 'RELAY_START_FAILED', message: describeStartError(error, settings) } })
      }
    },
  }))

  // Test/demo sandbox: a throwaway session in a temp cwd, so automated checks
  // never write tasks into the user's own conversations.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/speech/call/sandbox',
    handler: async (req, res) => {
      if (!requireAuth(req, res)) return
      if (!apiKey) {
        json(res, 400, { error: { message: '缺少 MOSS API Key' } })
        return
      }
      const cwd = join(tmpdir(), 'dsh-voice-sandbox')
      try {
        mkdirSync(cwd, { recursive: true })
        if (state.sandboxSessionId) {
          await ctx.workspaceController.archiveSession({ sessionId: state.sandboxSessionId, stopActivity: true }).catch(() => {})
        }
        const created = await ctx.sessionController.create({ cwd })
        state.sandboxSessionId = created.sessionId
        state.boundSessionId = created.sessionId
        const server = await ensureServer()
        json(res, 200, { url: server.url, sessionId: created.sessionId, sandbox: true })
      } catch (error) {
        json(res, 500, { error: { code: 'RELAY_START_FAILED', message: describeStartError(error, settings) } })
      }
    },
  }))

  // Call history: `?id=` returns one transcript, no `id` returns the list.
  // A single exact route avoids competing with the bundle's other prefix
  // routes. Read-only, and only ids this store wrote are addressable.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/speech/calls',
    handler: async (req, res) => {
      if (!requireAuth(req, res)) return
      if (!['GET', 'POST'].includes(req.method)) {
        json(res, 405, { error: { message: '只支持 GET/POST' } })
        return
      }
      const url = new URL(req.url, 'http://127.0.0.1')
      const id = url.searchParams.get('id')
      if (id) {
        const record = callStore.read(id)
        if (!record) {
          json(res, 404, { error: { message: '找不到这次通话记录（可能已被删除）' } })
          return
        }
        json(res, 200, { ...record.summary, entries: record.entries })
        return
      }
      const requested = Number(url.searchParams.get('limit'))
      const limit = Number.isFinite(requested) && requested > 0 ? Math.min(200, requested) : 50
      json(res, 200, { calls: callStore.list({ limit }), dir: callStore.dir })
    },
  }))

  // Serve the call page from the harness origin so the panel can embed it
  // (cross-origin iframes are blocked by the desktop shell).
  const WEB_DIR = join(HERE, 'vendor', 'web')
  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: '/speech/app',
    handler: async (req, res) => {
      const requestUrl = new URL(req.url, 'http://127.0.0.1')
      let rel = decodeURIComponent(requestUrl.pathname.replace(/^\/speech\/app\/?/, ''))
      if (!rel) rel = 'product/index.html'
      const file = join(WEB_DIR, rel)
      if (!file.startsWith(WEB_DIR)) {
        res.writeHead(403)
        res.end()
        return
      }
      let body
      try {
        body = readFileSync(file)
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain' })
        res.end('not found')
        return
      }
      if (rel.endsWith('.html')) {
        body = Buffer.from(body.toString('utf8')
          .replaceAll('"/product/', '"/speech/app/product/')
          .replaceAll('"/js/', '"/speech/app/js/'))
      }
      res.writeHead(200, {
        'content-type': MIME[extname(file)] || 'application/octet-stream',
        'cache-control': 'no-store',
      })
      res.end(body)
    },
  }))

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/speech/call/sandbox/close',
    handler: async (req, res) => {
      if (!requireAuth(req, res)) return
      const id = state.sandboxSessionId
      state.sandboxSessionId = null
      if (!id) {
        json(res, 200, { closed: null })
        return
      }
      if (state.boundSessionId === id) state.boundSessionId = null
      try {
        await ctx.workspaceController.archiveSession({ sessionId: id, stopActivity: true })
        json(res, 200, { closed: id })
      } catch (error) {
        json(res, 500, { error: { code: 'SANDBOX_CLOSE_FAILED', message: '关闭沙箱会话失败：' + String(error && error.message ? error.message : error) } })
      }
    },
  }))
}

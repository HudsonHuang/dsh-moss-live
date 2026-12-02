/**
 * Behavioural tests for the local relay.
 *
 * They run against `lib/mock-moss.mjs` instead of api.mosi.cn, so the
 * full non-audio path (attach → policy → tool call → executor → spoken answer)
 * is reproducible offline and without spending MOSS quota.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startMockMoss, connectBrowser, freePort } from '../lib/mock-moss.mjs'
import { startLocalClient } from '../vendor/runtime/server.mjs'

// P2-1: test runs must not append debug lines into the source tree.
process.env.DSH_MOSS_RELAY_DEBUG_LOG = join(tmpdir(), `dsh-relay-test-debug-${process.pid}.jsonl`)
process.env.DSH_MOSS_RUN_DEBUG_LOG = join(tmpdir(), `dsh-relay-test-run-${process.pid}.jsonl`)

const TOKEN = 'a'.repeat(64)

async function startRelay(moss, run, extra = {}) {
  const port = await freePort()
  return startLocalClient({
    listen: `127.0.0.1:${port}`,
    url: moss.url,
    apiKey: 'test-key',
    model: 'moss-live-1.0',
    delegation: 'client',
    run,
    instructions: '测试用会话策略',
    persona: { name: 'DSH 语音助手', prompt: '测试用 persona' },
    token: TOKEN,
    maxConcurrency: 4,
    maxQueue: 8,
    executionTimeoutMs: 30000,
    ...extra,
  })
}

/** Wait until the page has been told the session is finally attached. */
async function attached(browser, moss) {
  await browser.waitFor(() => browser.framesOf('session_attached').length > 0, { label: 'session_attached' })
  await moss.waitFor(() => moss.framesOf('session.update').length > 0, { label: 'session.update' })
}

test('relay installs the DSH tools and forwards session_attached', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '不该被调用')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    const update = moss.framesOf('session.update').at(-1)
    const names = update.session.tools.map(tool => tool.name)
    assert.deepEqual(names, ['dsh_task', 'dsh_tasks'], '只应暴露 relay 自己实现的工具')
    assert.equal(moss.framesOf('attach_session')[0].delegation.type, 'client')
    assert.equal(update.session.instructions, '测试用会话策略')
    assert.equal(update.session.persona.name, 'DSH 语音助手')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a browser-supplied tool the relay cannot run is dropped', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => 'ok')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    browser.send({
      action: 'session.update',
      session: {
        tools: [{ type: 'function', name: 'get_local_time', description: 'demo tool', parameters: { type: 'object', properties: {} } }],
      },
    })
    const update = await moss.waitFor(
      () => moss.framesOf('session.update').length > 1 && moss.framesOf('session.update').at(-1),
      { label: 'second session.update' },
    )
    const names = update.session.tools.map(tool => tool.name)
    assert.deepEqual(names, ['dsh_task', 'dsh_tasks'], '前端塞进来的死工具必须被丢掉，否则 MOSS 调用后会永远等不到结果')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('dsh_task runs the executor and returns its text as the tool output', async () => {
  const moss = await startMockMoss()
  const calls = []
  const relay = await startRelay(moss, async task => {
    calls.push(task.objective)
    return '北京今天晴，最高 12 度。'
  })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_weather', objective: '查一下北京今天的天气' })

    const output = await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_weather'),
      { label: 'function_call_output' },
    )
    assert.equal(output.item.output, '北京今天晴，最高 12 度。')
    assert.deepEqual(calls, ['查一下北京今天的天气'])

    const create = await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_weather')),
      { label: 'response.create' },
    )
    assert.deepEqual(create.response.call_ids, ['call_weather'])
    await browser.waitFor(() => browser.framesOf('output.transcript.done').length > 0, { label: 'spoken answer' })
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('identical objectives in flight are executed once', async () => {
  const moss = await startMockMoss()
  const calls = []
  const relay = await startRelay(moss, async task => {
    calls.push(task.objective)
    await new Promise(resolve => setTimeout(resolve, 150))
    return '同一个结果'
  })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_a', objective: '查北京天气' })
    moss.callTool({ callId: 'call_b', objective: '查北京天气' })
    await moss.waitFor(() => moss.framesOf('conversation.item.create').length >= 2, { label: 'two tool results' })
    assert.equal(calls.length, 1, '重复调用应合并成一次执行')
    const outputs = moss.framesOf('conversation.item.create').filter(frame => frame.item?.type === 'function_call_output')
    assert.deepEqual(outputs.map(frame => frame.item.call_id).sort(), ['call_a', 'call_b'])
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a malformed page frame is reported but does not end the call', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '还活着')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    browser.sendRaw('{"action":"definitely.not.allowed","data":{}}')
    const notice = await browser.waitFor(
      () => browser.received.filter(frame => frame.type === 'relay.notice').at(-1),
      { label: 'recoverable notice' },
    )
    assert.match(notice.message || '', /协议|消息|忽略/)
    assert.equal(browser.closed, false, '单个坏帧不能掐断整通电话')

    // The call must still work after the bad frame.
    moss.callTool({ callId: 'call_after_error', objective: '再查一次' })
    await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_after_error'),
      { label: 'tool result after protocol error' },
    )
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('an unknown upstream event is ignored instead of killing the call', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '还活着')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.send({ action: 'some.future.moss.event', data: { hello: 1 } })
    moss.send({ action: 'brain.telemetry', data: {} })
    await new Promise(resolve => setTimeout(resolve, 150))
    assert.equal(browser.closed, false, '未知事件必须被忽略')

    moss.callTool({ callId: 'call_after_unknown', objective: '还能用吗' })
    await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_after_unknown'),
      { label: 'tool result after unknown event' },
    )
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('cancelling one call does not abort the other task', async () => {
  const moss = await startMockMoss()
  const aborted = []
  const finished = []
  const relay = await startRelay(moss, async (task, { signal }) => {
    signal.addEventListener('abort', () => aborted.push(task.delegationId), { once: true })
    await new Promise(resolve => setTimeout(resolve, 400))
    finished.push(task.delegationId)
    return '完成：' + task.delegationId
  })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_keep', objective: '保留的任务' })
    moss.callTool({ callId: 'call_drop', objective: '要取消的任务' })
    await new Promise(resolve => setTimeout(resolve, 100))
    moss.send({ action: 'response.function_call.cancel_requested', data: { call_id: 'call_drop' } })

    await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_keep'),
      { label: 'surviving task result', timeoutMs: 5000 },
    )
    assert.deepEqual(aborted, ['call_drop'], '只有被取消的那个任务应该收到 abort')
    assert.ok(finished.includes('call_keep'))
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a long task answers first and speaks the real result later', async () => {
  // The long-task window is shortened through the environment so the test does
  // not have to wait the production 100 seconds.
  process.env.DSH_MOSS_LONG_TASK_MS = '300'
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => {
    await new Promise(resolve => setTimeout(resolve, 900))
    return '真正跑完的结果'
  })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_slow', objective: '慢任务' })
    const output = await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_slow'),
      { label: 'immediate acknowledgement', timeoutMs: 5000 },
    )
    assert.match(output.item.output, /已经安排/, '长任务应先回一句「已经安排」，把这次调用结掉')

    const commentary = await moss.waitFor(
      () => moss.framesOf('session.commentary.append')[0],
      { label: 'out-of-band result', timeoutMs: 5000 },
    )
    assert.equal(commentary.content, '真正跑完的结果', '跑完后应主动把真实结果播报出来')
  } finally {
    delete process.env.DSH_MOSS_LONG_TASK_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('the page can reconnect right after its socket drops', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '还活着')
  const first = await connectBrowser(relay.url)
  try {
    await attached(first, moss)
    // Abrupt drop: no close frame, exactly what a flaky network looks like.
    first.socket.terminate()
    const second = await connectBrowser(relay.url)
    try {
      await second.waitFor(() => second.framesOf('session_attached').length > 0, { label: 'session_attached after reconnect', timeoutMs: 5000 })
      moss.callTool({ callId: 'call_after_reconnect', objective: '断线后还能用吗' })
      await moss.waitFor(
        () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_after_reconnect'),
        { label: 'tool result after reconnect', timeoutMs: 5000 },
      )
    } finally {
      await second.close()
    }
  } finally {
    await relay.close()
    await moss.close()
  }
})

test('a socket that never closed cleanly does not block a reconnect', async () => {
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '还活着')
  const first = await connectBrowser(relay.url)
  try {
    await attached(first, moss)
    // Simulate a page that is gone but whose TCP connection still looks open
    // (sleep, Wi-Fi drop): it no longer answers pings. Only a liveness probe
    // can tell the relay that this session is dead.
    first.socket.pong = () => {}
    await new Promise(resolve => setTimeout(resolve, 100))
    const second = await connectBrowser(relay.url)
    try {
      await second.waitFor(() => second.framesOf('session_attached').length > 0, { label: 'takeover of a dead session', timeoutMs: 8000 })
    } finally {
      await second.close()
    }
  } finally {
    await relay.close()
    await moss.close()
  }
})

test('the anti-inline nudge is a session.update, never an invalid item', async () => {
  // 2026-12-03: the nudge sent conversation.item.create with a `message` item.
  // MOSS accepts only function_call_output there, so every nudge produced
  // "MOSS 返回错误 invalid_public_request" in the call panel.
  process.env.DSH_MOSS_INLINE_GRACE_MS = '50'
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '不该被调用')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.send({ action: 'input.transcript.done', data: { text: '我们能聊点什么', turn: 't1' } })
    moss.send({
      action: 'output.transcript.done',
      data: {
        text: '我看看咱们之前都弄了些什么。正在翻咱们之前的记录，一会儿把做过的项目和文件给你列出来。',
        run_id: 'r1',
      },
    })

    const nudge = await moss.waitFor(
      () => moss.framesOf('session.update').length > 1 && moss.framesOf('session.update').at(-1),
      { label: 'delegation nudge', timeoutMs: 4000 },
    )
    assert.match(nudge.session.instructions, /dsh_task/, '纠偏提醒必须进入 instructions')
    assert.equal(
      moss.frames.filter(frame => frame.action === 'conversation.item.create' && frame.item?.type === 'message').length,
      0,
      '不得再发 MOSS 不接受的 message item',
    )
  } finally {
    delete process.env.DSH_MOSS_INLINE_GRACE_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a tool result is not spoken while the assistant is still talking', async () => {
  // 2026-12-03: the result lands while the front model is saying "我看看", so
  // response.create restarted playback right after the user interrupted it —
  // which felt exactly like barge-in not working.
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '结果正文')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_speaking', objective: '查点东西' })

    // MOSS echoes the tool output, then keeps talking (the acknowledgement).
    moss.send({ action: 'response.audio.started', data: { run_id: 'run_speak', turn_id: 'turn_speak' } })
    await new Promise(resolve => setTimeout(resolve, 900))
    assert.equal(
      moss.framesOf('response.create').filter(frame => frame.response?.call_ids?.includes('call_speaking')).length,
      0,
      '助手还在说话时不得触发新的朗读',
    )

    // It stops (user interrupted or finished): now the result may be spoken.
    moss.send({ action: 'response.audio.stop', data: { run_id: 'run_speak', turn_id: 'turn_speak', reason: 'barge_in' } })
    const create = await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_speaking')),
      { label: 'deferred response.create', timeoutMs: 5000 },
    )
    assert.deepEqual(create.response.call_ids, ['call_speaking'])
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('an urgent dsh_task is handed to the executor as urgent', async () => {
  const moss = await startMockMoss()
  const tasks = []
  const relay = await startRelay(moss, async task => { tasks.push(task); return '好的' })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_urgent', objective: '立刻发布 0.1.5', extra: { urgent: true } })
    await moss.waitFor(() => tasks.length > 0, { label: 'urgent task dispatch' })
    assert.equal(tasks[0].urgent, true, 'urgent 必须原样传给执行器')
    assert.match(tasks[0].objective, /立刻发布/)

    moss.callTool({ callId: 'call_normal', objective: '查一下天气' })
    await moss.waitFor(() => tasks.length > 1, { label: 'normal task dispatch' })
    assert.equal(tasks[1].urgent, false, '普通请求不能被当成紧急')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

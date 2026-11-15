/**
 * Result-delivery guarantee tests (fault injection against lib/mock-moss.mjs).
 *
 * Regression guard for the 2026-11-11 failure mode: tasks finished in 1.6–25s
 * but roughly half of the results were never spoken, because the ack-then-
 * speak chain (conversation.item.create -> MOSS echo -> response.create) broke
 * silently whenever one upstream frame was lost or delayed. The relay must
 * now time out, retry once, force the speak request as a final fallback, and
 * record every result — and it must never fire response.create before the
 * tool output has actually been submitted (the premature-ack race).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startMockMoss, connectBrowser, freePort } from '../lib/mock-moss.mjs'
import { startLocalClient } from '../vendor/runtime/server.mjs'
import { waitWithLateRecovery } from '../index.js'
import { LONG_TASK_PROMISE, LATE_RESULT_GIVE_UP } from '../lib/copy.mjs'

// P2-1: test runs must not append debug lines into the source tree.
process.env.DSH_MOSS_RELAY_DEBUG_LOG = join(tmpdir(), `dsh-delivery-test-debug-${process.pid}.jsonl`)
process.env.DSH_MOSS_RUN_DEBUG_LOG = join(tmpdir(), `dsh-delivery-test-run-${process.pid}.jsonl`)

const TOKEN = 'b'.repeat(64)

async function startRelay(moss, run, extra = {}) {
  const port = await freePort()
  return startLocalClient({
    listen: `127.0.0.1:${port}`,
    url: moss.url,
    apiKey: 'test-key',
    model: 'moss-live-1.0',
    delegation: 'client',
    run,
    token: TOKEN,
    maxConcurrency: 4,
    maxQueue: 8,
    executionTimeoutMs: 30000,
    ...extra,
  })
}

async function attached(browser, moss) {
  await browser.waitFor(() => browser.framesOf('session_attached').length > 0, { label: 'session_attached' })
  await moss.waitFor(() => moss.framesOf('session.update').length > 0, { label: 'session.update' })
}

/** Everything recordHistory wrote, from the raw daily jsonl files. */
function historyEntries(dir) {
  const entries = []
  for (const name of readdirSync(dir)) {
    for (const line of readFileSync(join(dir, name), 'utf8').split('\n')) {
      if (line.trim()) entries.push(JSON.parse(line))
    }
  }
  return entries
}

const resultEntries = dir => historyEntries(dir).filter(entry => entry.kind === 'result')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

test('a lost conversation.item.created echo still gets the result spoken (timeout fallback)', async () => {
  process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS = '250'
  const moss = await startMockMoss()
  moss.state.dropItemEcho = Infinity // MOSS never acknowledges the item
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delivery-'))
  const relay = await startRelay(moss, async () => '结果：北京今天晴。', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_lost_ack', objective: '查北京天气' })

    // (a) even with zero echoes, response.create must go out: the speak
    // request may not be gated on an event MOSS might never send.
    await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_lost_ack')),
      { label: 'forced response.create', timeoutMs: 5000 },
    )
    await sleep(300)
    const speaks = moss.framesOf('response.create').filter(frame => frame.response?.call_ids?.includes('call_lost_ack'))
    assert.equal(speaks.length, 1, 'forced fallback 之后不应重复发起播报')

    // …and the final fallback still lands on disk (audit trail).
    const results = resultEntries(historyDir)
    assert.ok(
      results.some(entry => entry.text === '结果：北京今天晴。'),
      '最终兜底路径也必须写 recordHistory(\'result\')：' + JSON.stringify(results),
    )
  } finally {
    delete process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('the ack timeout retries by rebuilding the item exactly once, then speaks the result', async () => {
  process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS = '250'
  const moss = await startMockMoss()
  moss.state.dropItemEcho = 1 // first echo is lost, the retry's echo arrives
  const relay = await startRelay(moss, async () => '结果：吐司面包。')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_retry', objective: '查吐司面包做法' })

    const create = await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_retry')),
      { label: 'response.create after retry', timeoutMs: 5000 },
    )
    assert.deepEqual(create.response.call_ids, ['call_retry'])

    // (b) exactly one retry: two identical item creates, one speak request.
    const items = moss.framesOf('conversation.item.create').filter(frame => frame.item?.call_id === 'call_retry')
    assert.equal(items.length, 2, '丢一次回显应触发一次且仅一次重发')
    assert.equal(items[0].item.output, items[1].item.output, '重发必须携带同一个结果文本')
    assert.equal(items[0].item.id, items[1].item.id, '重发应使用幂等 item id')

    await sleep(300)
    const speaks = moss.framesOf('response.create').filter(frame => frame.response?.call_ids?.includes('call_retry'))
    assert.equal(speaks.length, 1, '重试成功后只应播报一次')

    // The spoken text carries the result exactly once (no duplicate from the retry).
    const spoken = await browser.waitFor(
      () => browser.framesOf('output.transcript.done').find(frame => frame.data?.text?.includes('吐司面包')),
      { label: 'spoken result', timeoutMs: 5000 },
    )
    assert.equal(spoken.data.text, '结果：吐司面包。')
  } finally {
    delete process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a delayed echo is honoured but never double-speaks the result', async () => {
  process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS = '250'
  const moss = await startMockMoss()
  moss.state.itemEchoDelayMs = 700 // echoes arrive after the ack timeout
  const relay = await startRelay(moss, async () => '结果：上海多云。')
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_slow_echo', objective: '查上海天气' })

    await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_slow_echo')),
      { label: 'response.create despite delayed echo', timeoutMs: 5000 },
    )
    // Let both delayed echoes (original + retry) land first.
    await sleep(800)
    const speaks = moss.framesOf('response.create').filter(frame => frame.response?.call_ids?.includes('call_slow_echo'))
    assert.equal(speaks.length, 1, '迟到回显不得导致重复播报')
    await browser.waitFor(
      () => browser.framesOf('output.transcript.done').length > 0,
      { label: 'spoken result', timeoutMs: 5000 },
    )
  } finally {
    delete process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a function_call item echo must not open the speak gate early (premature response.create race)', async () => {
  process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS = '250'
  const moss = await startMockMoss()
  moss.state.echoFunctionCallItem = true // MOSS echoes the function_call item too
  const relay = await startRelay(moss, async () => {
    await sleep(700) // the tool output is only submitted after 700ms
    return '结果：北京晴。'
  })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_premature', objective: '查北京天气' })
    await moss.waitFor(
      () =>
        moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_premature')) &&
        moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_premature'),
      { label: 'output item + response.create', timeoutMs: 5000 },
    )

    // The race guard: the function_call echo carries the same call_id but is
    // not the tool-output ack. Assert the speak request comes after the tool
    // output was actually submitted.
    const functionCallEcho = moss.sent.find(
      frame => frame.action === 'conversation.item.created' && frame.data?.item?.type === 'function_call',
    )
    assert.ok(functionCallEcho, 'mock 应模拟 function_call 条目回显')
    const outputIndex = moss.frames.findIndex(
      frame => frame.action === 'conversation.item.create' && frame.item?.call_id === 'call_premature',
    )
    const speakIndex = moss.frames.findIndex(
      frame => frame.action === 'response.create' && frame.response?.call_ids?.includes('call_premature'),
    )
    assert.ok(outputIndex !== -1 && speakIndex !== -1)
    assert.ok(speakIndex > outputIndex, '工具输出提交之前不得出现 response.create')
  } finally {
    delete process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('the fast path writes recordHistory(\'result\') even when delivery succeeds', async () => {
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delivery-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '结果：快路径。', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_fast', objective: '快任务' })
    await moss.waitFor(
      () => moss.framesOf('response.create').find(frame => frame.response?.call_ids?.includes('call_fast')),
      { label: 'response.create', timeoutMs: 5000 },
    )
    const results = resultEntries(historyDir)
    assert.ok(
      results.some(entry => entry.text === '结果：快路径。'),
      '快路径必须写 recordHistory(\'result\')：' + JSON.stringify(results),
    )
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('the slow path writes recordHistory(\'result\') and speaks the late result via commentary', async () => {
  process.env.DSH_MOSS_LONG_TASK_MS = '200'
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delivery-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => {
    await sleep(700)
    return '结果：慢路径。'
  }, { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.callTool({ callId: 'call_slow', objective: '慢任务' })

    // The ack uses the one shared promise copy (lib/copy.mjs).
    const ack = await moss.waitFor(
      () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'call_slow'),
      { label: 'long-task ack', timeoutMs: 5000 },
    )
    assert.equal(ack.item.output, LONG_TASK_PROMISE, '长任务承诺文案必须来自单一常量')

    const commentary = await moss.waitFor(
      () => moss.framesOf('session.commentary.append').find(frame => frame.content === '结果：慢路径。'),
      { label: 'late commentary result', timeoutMs: 5000 },
    )
    assert.equal(commentary.content, '结果：慢路径。')

    const results = resultEntries(historyDir)
    assert.ok(
      results.some(entry => entry.text === '结果：慢路径。'),
      '慢路径必须写 recordHistory(\'result\')：' + JSON.stringify(results),
    )
  } finally {
    delete process.env.DSH_MOSS_LONG_TASK_MS
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('waitWithLateRecovery keeps waiting past the first timeout and returns the late reply', async () => {
  const seen = []
  const lateReply = {
    reason: 'done',
    output: { records: [{ type: 'event', event: { type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '晚到的真结果' }] } } } }] },
  }
  let calls = 0
  const waited = await waitWithLateRecovery(async options => {
    seen.push(options)
    calls += 1
    if (calls === 1) return { reason: 'timeout', output: { records: [{ seq: 5 }] } }
    return lateReply
  }, { sessionId: 's1', afterSeq: 0, timeoutMs: 100, maxLateMs: 1000 })

  assert.equal(waited, lateReply, '晚到的回复必须被返回，而不是在第一次超时后丢弃')
  assert.equal(calls, 2)
  assert.equal(seen[1].afterSeq, 5, '第二个 wait 切片应跳过已读记录')
})

test('waitWithLateRecovery gives up only after the late budget is spent', async () => {
  let calls = 0
  const waited = await waitWithLateRecovery(async () => {
    calls += 1
    return { reason: 'timeout' }
  }, { sessionId: 's1', timeoutMs: 100, maxLateMs: 250 })

  assert.equal(waited.reason, 'timeout', '预算耗尽后返回超时，由调用方播 LATE_RESULT_GIVE_UP')
  assert.equal(calls, 3, '250ms 预算 / 100ms 切片 = 3 次 wait')
  assert.equal(typeof LATE_RESULT_GIVE_UP, 'string')
})

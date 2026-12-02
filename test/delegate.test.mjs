/**
 * Delegation mechanism tests: the front model must delegate task-shaped
 * requests to dsh_task instead of answering them inline.
 *
 * Prompt rules alone could not guarantee this (P1: "前模型自答不委派"), so the
 * relay now tracks each turn: an answer with substance and no tool call within
 * a grace window is flagged `answered_inline` in the audit trail and the model
 * gets one silent system reminder. These tests assert both halves — the
 * behaviour is corrected AND at minimum always recorded.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startMockMoss, connectBrowser, freePort } from '../lib/mock-moss.mjs'
import { startLocalClient } from '../vendor/runtime/server.mjs'

// P2-1: test runs must not append debug lines into the source tree.
process.env.DSH_MOSS_RELAY_DEBUG_LOG = join(tmpdir(), `dsh-delegate-test-debug-${process.pid}.jsonl`)
process.env.DSH_MOSS_RUN_DEBUG_LOG = join(tmpdir(), `dsh-delegate-test-run-${process.pid}.jsonl`)
// Keep the test fast: production grace is 2.5s.
process.env.DSH_MOSS_INLINE_GRACE_MS = '300'

const TOKEN = 'c'.repeat(64)

async function startRelay(moss, run, extra = {}) {
  const port = await freePort()
  return startLocalClient({
    listen: `127.0.0.1:${port}`,
    url: moss.url,
    apiKey: 'test-key',
    model: 'moss-live-1.0',
    delegation: 'client',
    run,
    // The nudge appends to instructions, so the session needs a base policy.
    instructions: '测试会话策略（基线）',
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

function historyEntries(dir) {
  const entries = []
  for (const name of readdirSync(dir)) {
    for (const line of readFileSync(join(dir, name), 'utf8').split('\n')) {
      if (line.trim()) entries.push(JSON.parse(line))
    }
  }
  return entries
}

const auditEntries = dir => historyEntries(dir).filter(entry => entry.kind === 'audit')
// The nudge travels relay -> mock as a session.update that appends to the
// instructions. It used to be a `conversation.item.create` with a message item,
// which MOSS rejects with invalid_public_request (2026-12-03).
const NUDGE_TEXT = '必须调用 dsh_task'
const nudges = moss => moss.frames.filter(
  frame => frame.action === 'session.update' && String(frame.session?.instructions || '').includes(NUDGE_TEXT),
)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const LONG_INLINE_ANSWER = '北京今天是晴天，白天最高十二度左右，现在下午大概十一度，但是早上最低只有一度，所以确实挺冷的，早晚温差有十好几度，出门最好穿厚外套，早上出门记得加件羽绒服。'

test('a substantial inline answer with no tool call is recorded and corrected', async () => {
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delegate-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '不该被调用', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.send({ action: 'input.transcript.done', data: { text: '帮我查一下北京今天的天气' } })
    moss.send({ action: 'output.transcript.done', data: { text: LONG_INLINE_ANSWER } })
    await sleep(800) // grace 300ms + slack

    // (1) recorded: the turn is on the audit trail as answered_inline.
    const audits = auditEntries(historyDir)
    assert.ok(
      audits.some(entry => /answered_inline/.test(entry.text)),
      '抢答必须被记录：' + JSON.stringify(audits),
    )
    // (2) corrected: the model gets a silent system reminder to delegate.
    assert.equal(nudges(moss).length, 1, '抢答应触发一次系统提醒（纠正）')
    assert.match(nudges(moss)[0].session.instructions, /dsh_task/)
    assert.match(nudges(moss)[0].session.instructions, /测试会话策略（基线）/, '纠偏必须保留原来的指令，只追加一条')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('speaking first and delegating right after is not flagged (grace window)', async () => {
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delegate-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '查到的结果', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.send({ action: 'input.transcript.done', data: { text: '帮我查一下北京今天的天气' } })
    moss.send({ action: 'output.transcript.done', data: { text: '好，我查一下北京今天的天气。' } })
    await sleep(100)
    moss.callTool({ callId: 'call_delegate_after_speak', objective: '查北京天气' })
    await sleep(700) // past the 300ms grace

    assert.deepEqual(auditEntries(historyDir), [], '先应答后派活不算抢答')
    assert.equal(nudges(moss).length, 0, '正常委派不应触发提醒')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('a short conversational answer is not flagged', async () => {
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delegate-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '不该被调用', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    moss.send({ action: 'input.transcript.done', data: { text: '你能听到我说话吗' } })
    moss.send({ action: 'output.transcript.done', data: { text: '听得见，你说吧。' } })
    await sleep(800)

    assert.deepEqual(auditEntries(historyDir), [], '闲聊短回答不得误报')
    assert.equal(nudges(moss).length, 0)
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

test('the correction reminder is capped, not a stream', async () => {
  const historyDir = mkdtempSync(join(tmpdir(), 'dsh-delegate-'))
  const moss = await startMockMoss()
  const relay = await startRelay(moss, async () => '不该被调用', { historyDir })
  const browser = await connectBrowser(relay.url)
  try {
    await attached(browser, moss)
    for (let turn = 0; turn < 5; turn++) {
      moss.send({ action: 'input.transcript.done', data: { text: `第 ${turn} 个任务型请求，帮我查点东西` } })
      moss.send({ action: 'output.transcript.done', data: { text: LONG_INLINE_ANSWER } })
      await sleep(450)
    }
    assert.equal(nudges(moss).length, 3, '提醒最多三次，避免刷屏')
  } finally {
    await browser.close()
    await relay.close()
    await moss.close()
  }
})

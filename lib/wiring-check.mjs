/**
 * The offline wiring check behind `npm run selftest` and `npm run doctor`.
 *
 * It starts the real relay (the same `startLocalClient` the plugin uses),
 * points it at `lib/mock-moss.mjs` instead of api.mosi.cn, connects a browser
 * stand-in and walks one task through the whole bridge:
 *
 *   attach → session policy → tool call → executor → tool output → spoken reply
 *
 * No network, no key, no quota. It answers "is the bridge wired correctly",
 * not "is MOSS reachable" — `doctor` answers the second one with a real
 * handshake.
 */
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { connectBrowser, freePort, startMockMoss } from './mock-moss.mjs'
import { startLocalClient } from '../vendor/runtime/server.mjs'

// P2-1: the self-test must not append debug lines into the source tree.
process.env.DSH_MOSS_RELAY_DEBUG_LOG ??= join(tmpdir(), `dsh-moss-selftest-debug-${process.pid}.jsonl`)

const TOKEN = '0'.repeat(64)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/** Run one step and record its outcome instead of throwing. */
async function step(steps, name, run) {
  try {
    const detail = await run()
    steps.push({ name, ok: true, detail: detail || '' })
    return true
  } catch (error) {
    steps.push({ name, ok: false, detail: String(error && error.message ? error.message : error) })
    return false
  }
}

export async function runWiringCheck({ timeoutMs = 8000 } = {}) {
  const steps = []
  const moss = await startMockMoss()
  let relay = null
  let browser = null
  let executorCalls = []

  try {
    const port = await freePort()
    await step(steps, '本地中继启动', async () => {
      relay = await startLocalClient({
        listen: `127.0.0.1:${port}`,
        url: moss.url,
        apiKey: 'selftest-key',
        model: 'moss-live-1.0',
        delegation: 'client',
        run: async task => {
          executorCalls.push(task.objective)
          return '自检结果：北京今天晴。'
        },
        instructions: '自检用会话策略',
        persona: { name: 'DSH 语音助手', prompt: '自检用 persona' },
        token: TOKEN,
        maxConcurrency: 2,
        executionTimeoutMs: 20000,
      })
      return `监听 ${new URL(relay.url).host}`
    })
    if (!relay) return { ok: false, steps }

    const authority = new URL(relay.url).host
    await step(steps, '通话页连接', async () => {
      browser = await connectBrowser(relay.url)
      return `${authority}/connect`
    })
    if (!browser) return { ok: false, steps }

    await step(steps, '会话建立（attach）', async () => {
      await browser.waitFor(() => browser.framesOf('session_attached').length, { timeoutMs, label: 'session_attached' })
      return '收到 session_attached'
    })

    await step(steps, '注入 DSH 工具与会话策略', async () => {
      const update = await moss.waitFor(() => moss.framesOf('session.update').length, { timeoutMs, label: 'session.update' })
      const frame = moss.framesOf('session.update')[0]
      const names = frame.session.tools.map(tool => tool.name)
      if (names.join(',') !== 'dsh_task,dsh_tasks') throw new Error('工具列表不对：' + names.join(','))
      if (!frame.session.instructions) throw new Error('没有下发会话指令')
      return `工具 ${names.join(' / ')}`
    })

    await step(steps, '任务转交（dsh_task → 执行器）', async () => {
      moss.callTool({ callId: 'selftest_call', objective: '自检：查北京天气' })
      const output = await moss.waitFor(
        () => moss.framesOf('conversation.item.create').find(frame => frame.item?.call_id === 'selftest_call'),
        { timeoutMs, label: 'function_call_output' },
      )
      if (!executorCalls.length) throw new Error('执行器没有被调用')
      if (!/北京/.test(output.item.output)) throw new Error('工具结果没有回到 MOSS：' + output.item.output)
      return `执行器收到「${executorCalls[0]}」`
    })

    await step(steps, '结果回话（response.create → 朗读文本）', async () => {
      await moss.waitFor(() => moss.framesOf('response.create').length, { timeoutMs, label: 'response.create' })
      const spoken = await browser.waitFor(() => browser.framesOf('output.transcript.done').length, { timeoutMs, label: 'output.transcript.done' })
      if (!spoken) throw new Error('没有收到可朗读文本')
      return '页面收到朗读文本'
    })

    await step(steps, '坏帧不影响通话', async () => {
      browser.sendRaw('{"action":"selftest.not.allowed"}')
      await browser.waitFor(
        () => browser.received.filter(frame => frame.type === 'relay.notice').length,
        { timeoutMs, label: 'relay.notice' },
      )
      if (browser.closed) throw new Error('一个坏帧把通话掐断了')
      await sleep(50)
      return '坏帧被忽略，连接仍在'
    })
  } finally {
    try { await browser?.close() } catch {}
    try { await relay?.close() } catch {}
    try { await moss.close() } catch {}
  }

  return { ok: steps.every(item => item.ok), steps, executorCalls }
}

/** Render the result the way `doctor` and `selftest` both want to print it. */
export function formatWiringResult({ ok, steps }) {
  const lines = steps.map(item => `[${item.ok ? 'ok' : 'fail'}] ${item.name}${item.detail ? '：' + item.detail : ''}`)
  const failed = steps.filter(item => !item.ok).length
  lines.push(ok ? '结果：通话链路自检通过。' : `结果：通话链路自检失败 ${failed} 项。`)
  return lines.join('\n')
}

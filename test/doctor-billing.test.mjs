/**
 * End-to-end check of what `npm run doctor` says when MOSS refuses the
 * handshake with 402. MOSS documents that status as billing_error /
 * insufficient_credits; the CLI used to print "检查 mossUrl 与网络/代理".
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createServer } from 'node:http'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const DOCTOR = new URL('../bin/doctor.mjs', import.meta.url).pathname
const run = promisify(execFile)

test('doctor turns a 402 into a recharge hint, not a network hint', async () => {
  const server = createServer((_req, res) => { res.writeHead(402); res.end() })
  server.on('upgrade', (_req, socket) => {
    socket.end('HTTP/1.1 402 Payment Required\r\nConnection: close\r\n\r\n')
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const dir = mkdtempSync(join(tmpdir(), 'dsh-doctor-'))
  const keyFile = join(dir, 'key')
  writeFileSync(keyFile, 'test-key\n')

  try {
    // execFile, not spawnSync: the fake registry lives in this process, so a
    // blocked event loop would starve it and turn this into a timeout test.
    const result = await run(process.execPath, [
      DOCTOR, '--url', `ws://127.0.0.1:${port}`, '--key-file', keyFile,
    ], { timeout: 40000 }).catch(error => error)
    const output = String(result.stdout || '') + String(result.stderr || '')
    const line = output.split('\n').find(text => text.includes('MOSS 握手'))
    assert.ok(line, 'doctor 必须输出 MOSS 握手这一行')
    assert.match(line, /402/)
    assert.match(line, /余额|额度/)
    assert.doesNotMatch(line, /检查 mossUrl 与网络/)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import zlib from 'node:zlib'

const SCRIPT = new URL('../bin/repair-sessions.mjs', import.meta.url).pathname

/** Two frames, as DSH appends them: one event missing an id in each. */
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'dsh-sessions-'))
  const dir = join(root, '--Users-x-project--', 'session-abc')
  mkdirSync(dir, { recursive: true })
  const frames = [
    JSON.stringify({
      type: 'user/message',
      seq: 1,
      data: { role: 'user', content: [{ type: 'text', text: '📞 通话记录已保存：/tmp/a.md' }], source: { kind: 'user' } },
    }) + '\n',
    JSON.stringify({
      type: 'assistant/message',
      seq: 2,
      data: { message: { role: 'assistant', content: [{ type: 'text', text: '好的' }] } },
    }) + '\n',
  ]
  const buf = Buffer.concat(frames.map(text => zlib.zstdCompressSync(Buffer.from(text, 'utf8'))))
  const file = join(dir, 'session.v4.jsonl.zstd')
  writeFileSync(file, buf)
  return { root, file, buf }
}

/** Read back every event from the concatenated frames. */
function events(file) {
  const buf = readFileSync(file)
  const magic = Buffer.from([0x28, 0xb5, 0x2f, 0xfd])
  const starts = []
  let at = 0
  for (;;) {
    const idx = buf.indexOf(magic, at)
    if (idx < 0) break
    starts.push(idx)
    at = idx + 4
  }
  const out = []
  starts.forEach((start, i) => {
    const end = i + 1 < starts.length ? starts[i + 1] : buf.length
    for (const line of zlib.zstdDecompressSync(buf.subarray(start, end)).toString('utf8').split('\n')) {
      if (line.trim()) out.push(JSON.parse(line))
    }
  })
  return out
}

test('without --apply the tool only reports and leaves the file untouched', () => {
  const { root, file, buf } = fixture()
  const out = execFileSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8' })
  assert.match(out, /待修复 2 个事件/)
  assert.deepEqual(readFileSync(file), buf, 'dry run 不得写盘')
})

test('--apply adds message ids, keeps a backup and preserves other bytes', () => {
  const { root, file } = fixture()
  const out = execFileSync(process.execPath, [SCRIPT, '--root', root, '--apply'], { encoding: 'utf8' })
  assert.match(out, /已修复 2 个事件/)

  const repaired = events(file)
  assert.equal(repaired.length, 2)
  const userId = repaired[0].data.id
  const messageId = repaired[1].data.message.id
  assert.match(userId, /^[0-9a-f-]{36}$/)
  assert.match(messageId, /^[0-9a-f-]{36}$/)
  assert.equal(repaired[0].data.content[0].text, '📞 通话记录已保存：/tmp/a.md')
  assert.equal(repaired[1].data.message.content[0].text, '好的')
  assert.equal(existsSync(file + '.bak'), true, '改写前必须留一份备份')
})

test('a clean session is reported as nothing to repair and is not rewritten', () => {
  const { root, file } = fixture()
  execFileSync(process.execPath, [SCRIPT, '--root', root, '--apply'], { encoding: 'utf8' })
  const once = readFileSync(file)
  const out = execFileSync(process.execPath, [SCRIPT, '--root', root, '--apply'], { encoding: 'utf8' })
  assert.match(out, /已修复 0 个事件/)
  assert.deepEqual(readFileSync(file), once, '幂等：修好之后不应再改动')
})

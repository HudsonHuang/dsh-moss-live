import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createCallStore, isCallId, parseMarkdown, stampOf, normalizeEntries } from '../lib/call-store.mjs'

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'dsh-calls-'))
}

test('a saved call is listed newest-first and can be read back', () => {
  const dir = tempDir()
  const store = createCallStore({ dir })
  const first = store.save({
    at: new Date(2026, 10, 11, 14, 50, 0),
    sessionId: 'session-a',
    entries: [
      { t: '2026-11-11T06:50:01.000Z', kind: 'user', text: '查一下北京天气' },
      { t: '2026-11-11T06:50:02.000Z', kind: 'assistant', text: '好，我查一下' },
      { t: '2026-11-11T06:50:03.000Z', kind: 'task', text: '查北京天气' },
      { t: '2026-11-11T06:50:09.000Z', kind: 'result', text: '北京晴' },
    ],
  })
  const second = store.save({
    at: new Date(2026, 10, 12, 9, 5, 0),
    sessionId: 'session-b',
    entries: [{ t: '2026-11-12T01:05:01.000Z', kind: 'user', text: '第二个通话' }],
  })

  assert.equal(first.id, '20261111-145000')
  assert.equal(second.id, '20261112-090500')

  const list = store.list()
  assert.deepEqual(list.map(item => item.id), ['20261112-090500', '20261111-145000'])
  assert.equal(list[1].title, '查一下北京天气')
  assert.equal(list[1].tasks, 1)
  assert.equal(list[1].turns, 1)
  assert.equal(list[1].sessionId, 'session-a')

  const detail = store.read('20261111-145000')
  assert.equal(detail.entries.length, 4)
  assert.equal(detail.entries[3].text, '北京晴')
  assert.equal(detail.summary.tasks, 1)
})

test('the markdown transcript is written next to the json', () => {
  const dir = tempDir()
  const store = createCallStore({ dir })
  const saved = store.save({
    at: new Date(2026, 10, 12, 10, 0, 0),
    sessionId: 'session-x',
    entries: [
      { t: '2026-11-12T02:00:01.000Z', kind: 'user', text: '你好' },
      { t: '2026-11-12T02:00:02.000Z', kind: 'assistant', text: '你好，需要什么' },
    ],
  })
  const markdown = readFileSync(join(dir, `${saved.id}.md`), 'utf8')
  assert.match(markdown, /\*\*我\*\*：你好/)
  assert.match(markdown, /\*\*助手\*\*：你好，需要什么/)
  assert.match(markdown, /DSH 会话：session-x/)
})

test('an unknown id or a path traversal is refused', () => {
  const store = createCallStore({ dir: tempDir() })
  assert.equal(store.read('../../etc/passwd'), null)
  assert.equal(store.read('20260101-000000'), null)
  assert.equal(isCallId('20260101-000000'), true)
  assert.equal(isCallId('../20260101-000000'), false)
  assert.equal(isCallId('20260101-000000/../x'), false)
})

test('markdown from an older version still lists and parses', () => {
  const dir = tempDir()
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, '20261111-145626.md'), [
    '# 语音通话记录',
    '',
    '- 时间：2026/11/11 14:56:26',
    '- DSH 会话：session-old',
    '',
    '**我**：查一下天气',
    '',
    '> 转给后台的任务：查北京天气',
    '',
    '**助手**：北京晴',
    '',
  ].join('\n'))

  const store = createCallStore({ dir })
  const list = store.list()
  assert.equal(list.length, 1)
  assert.equal(list[0].legacy, true)
  assert.equal(list[0].title, '查一下天气')
  const detail = store.read('20261111-145626')
  assert.deepEqual(detail.entries.map(entry => entry.kind), ['user', 'task', 'assistant'])
})

test('legacy markdown beside the plugin is migrated once', () => {
  // A fresh install has no calls directory yet: migration must create it
  // rather than silently fail on a missing parent.
  const dir = join(tempDir(), 'not-created-yet', 'calls')
  const legacy = tempDir()
  writeFileSync(join(legacy, '20261110-120000.md'), '**我**：旧通话\n')
  const store = createCallStore({ dir, legacyDir: legacy })
  assert.equal(store.migrateLegacy(), 1)
  assert.equal(existsSync(join(dir, '20261110-120000.md')), true)
  assert.equal(store.migrateLegacy(), 0, '重复迁移不应重复拷贝')
})

test('entries are normalised: unknown kinds dropped, text clipped', () => {
  const entries = normalizeEntries([
    { kind: 'user', text: '  有空格的  ' },
    { kind: 'system', text: '不认识' },
    { kind: 'assistant', text: '' },
    { kind: 'assistant', text: 'x'.repeat(5000) },
    null,
  ])
  assert.equal(entries.length, 2)
  assert.equal(entries[0].text, '有空格的')
  assert.ok(entries[1].text.length < 5000)
  assert.ok(entries[1].text.endsWith('…'))
})

test('stampOf matches the file naming used for calls', () => {
  assert.equal(stampOf(new Date(2026, 0, 2, 3, 4, 5)), '20260102-030405')
  assert.equal(parseMarkdown('> 后台结果：某结果')[0].kind, 'result')
})

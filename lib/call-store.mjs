/**
 * Call records for the DSH speech plugin.
 *
 * Two files per call, both written when the call ends:
 *   <stamp>.md    human-readable transcript (what the conversation links to)
 *   <stamp>.json  the same content as data, for the in-app history list
 *
 * Records are the plugin's own data, not session events: they never enter the
 * DSH session log, and the only thing the conversation carries is the path.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ID_PATTERN = /^\d{8}-\d{6}$/
const MAX_ENTRIES = 2000
const MAX_TEXT = 4000

export const KINDS = ['user', 'assistant', 'task', 'result']

/** Only the ids this store wrote may be read back (no path traversal). */
export function isCallId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value)
}

function clip(value, limit = MAX_TEXT) {
  const text = String(value ?? '')
  return text.length > limit ? text.slice(0, limit) + '…' : text
}

/** `20261112-183005` from a Date, in local time, matching the markdown file. */
export function stampOf(date = new Date()) {
  const pad = value => String(value).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

function firstLine(entries, kind) {
  const entry = entries.find(item => item.kind === kind && String(item.text || '').trim())
  return entry ? clip(String(entry.text).replace(/\s+/g, ' ').trim(), 60) : ''
}

/** Normalise whatever the relay recorded into stored entries. */
export function normalizeEntries(entries) {
  const out = []
  for (const entry of Array.isArray(entries) ? entries : []) {
    const kind = KINDS.includes(entry && entry.kind) ? entry.kind : null
    const text = clip(String((entry && entry.text) ?? '').trim())
    if (!kind || !text) continue
    out.push({ t: entry.t || new Date().toISOString(), kind, text })
    if (out.length >= MAX_ENTRIES) break
  }
  return out
}

/** The markdown that was written for older calls, parsed back into entries. */
export function parseMarkdown(text) {
  const entries = []
  for (const line of String(text || '').split('\n')) {
    const value = line.trim()
    let match
    if ((match = value.match(/^\*\*我\*\*：(.+)$/))) entries.push({ t: '', kind: 'user', text: match[1] })
    else if ((match = value.match(/^\*\*助手\*\*：(.+)$/))) entries.push({ t: '', kind: 'assistant', text: match[1] })
    else if ((match = value.match(/^> 转给后台的任务：(.+)$/))) entries.push({ t: '', kind: 'task', text: match[1] })
    else if ((match = value.match(/^> 后台结果：(.+)$/))) entries.push({ t: '', kind: 'result', text: match[1] })
  }
  return entries
}

export function markdownOf({ id, sessionId, entries }) {
  const started = entries[0]?.t ? new Date(entries[0].t) : new Date()
  const lines = [
    '# 语音通话记录',
    '',
    `- 时间：${Number.isNaN(started.getTime()) ? id : started.toLocaleString('zh-CN')}`,
    `- DSH 会话：${sessionId || '未绑定'}`,
    '',
  ]
  for (const entry of entries) {
    if (entry.kind === 'user') lines.push(`**我**：${entry.text}`, '')
    else if (entry.kind === 'assistant') lines.push(`**助手**：${entry.text}`, '')
    else if (entry.kind === 'task') lines.push(`> 转给后台的任务：${entry.text}`, '')
    else if (entry.kind === 'result') lines.push(`> 后台结果：${entry.text}`, '')
  }
  return lines.join('\n')
}

function summaryOf(id, record) {
  const entries = record.entries || []
  const startedAt = record.startedAt || entries[0]?.t || ''
  const endedAt = record.endedAt || entries.at(-1)?.t || ''
  return {
    id,
    startedAt,
    endedAt,
    sessionId: record.sessionId || '',
    title: record.title || firstLine(entries, 'user') || firstLine(entries, 'assistant') || '语音通话',
    turns: entries.filter(entry => entry.kind === 'user').length,
    tasks: entries.filter(entry => entry.kind === 'task').length,
    messages: entries.length,
    legacy: Boolean(record.legacy),
  }
}

export function createCallStore({ dir, legacyDir = '' } = {}) {
  if (!dir) throw new Error('CALLS_DIR_REQUIRED')

  /**
   * Older installs wrote only markdown next to the plugin. Copy those in once
   * so the history is continuous instead of starting empty after an upgrade.
   */
  function migrateLegacy() {
    if (!legacyDir || legacyDir === dir || !existsSync(legacyDir)) return 0
    ensure()
    let copied = 0
    try {
      for (const name of readdirSync(legacyDir)) {
        if (!name.endsWith('.md')) continue
        const target = join(dir, name)
        if (existsSync(target)) continue
        try {
          writeFileSync(target, readFileSync(join(legacyDir, name)), { mode: 0o600 })
          copied += 1
        } catch { /* one unreadable legacy file must not block the rest */ }
      }
    } catch { /* no legacy directory */ }
    return copied
  }

  function ensure() {
    mkdirSync(dir, { recursive: true, mode: 0o700 })
  }

  /** Persist one finished call; returns the summary used by the history list. */
  function save({ entries, sessionId, at = new Date() }) {
    const normalized = normalizeEntries(entries)
    if (!normalized.length) return null
    ensure()
    const id = stampOf(at)
    const record = { id, sessionId: sessionId || '', startedAt: normalized[0].t, endedAt: normalized.at(-1).t, entries: normalized }
    writeFileSync(join(dir, `${id}.json`), JSON.stringify(record), { mode: 0o600 })
    writeFileSync(join(dir, `${id}.md`), markdownOf({ id, sessionId, entries: normalized }), { mode: 0o600 })
    return { ...summaryOf(id, record), file: join(dir, `${id}.md`) }
  }

  /** Newest first, read from JSON where present and from markdown otherwise. */
  function list({ limit = 50 } = {}) {
    ensure()
    let names = []
    try { names = readdirSync(dir) } catch { return [] }
    const ids = [...new Set(names
      .filter(name => name.endsWith('.json') || name.endsWith('.md'))
      .map(name => name.replace(/\.(json|md)$/, ''))
      .filter(isCallId))].sort().reverse()
    const out = []
    for (const id of ids.slice(0, limit)) {
      const record = read(id)
      if (record) out.push(record.summary)
    }
    return out
  }

  /** One call, with its entries; `null` when the id is invalid or unknown. */
  function read(id) {
    if (!isCallId(id)) return null
    ensure()
    try {
      const record = JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8'))
      return { summary: summaryOf(id, record), entries: record.entries || [], file: join(dir, `${id}.md`) }
    } catch { /* fall back to the markdown written by older versions */ }
    try {
      const text = readFileSync(join(dir, `${id}.md`), 'utf8')
      const entries = parseMarkdown(text)
      if (!entries.length) return null
      const record = { id, entries, legacy: true }
      return { summary: summaryOf(id, record), entries, file: join(dir, `${id}.md`) }
    } catch {
      return null
    }
  }

  return { dir, save, list, read, migrateLegacy, ensure }
}

/**
 * Size-rotated append-only JSON-lines logging for the plugin's debug trails
 * (.run-debug.jsonl and vendor/.relay-debug.jsonl).
 *
 * Wrapper change: both debug logs used to grow without bound and, worse, every
 * test run appended into the source tree. Rotation caps a file at `maxBytes`
 * and keeps `keep` numbered backups (…jsonl.1 … .3), and both call sites now
 * honour an environment override so tests write into a temp directory instead
 * of the package directory.
 */
import { appendFileSync, mkdirSync, renameSync, statSync, unlinkSync } from 'node:fs'
import { dirname } from 'node:path'

/** Shift file -> file.1 -> … -> file.keep, dropping the oldest. */
export function rotateLog(file, keep = 3) {
  try { unlinkSync(`${file}.${keep}`) } catch { /* nothing to drop */ }
  for (let index = keep - 1; index >= 1; index--) {
    try { renameSync(`${file}.${index}`, `${file}.${index + 1}`) } catch { /* gap, fine */ }
  }
  try { renameSync(file, `${file}.1`) } catch { /* nothing to rotate */ }
}

/**
 * Append one JSON line, rotating first when the file reached `maxBytes`.
 * Never throws: debug logging must not break a call.
 */
export function appendJsonLine(file, entry, { maxBytes = 2 * 1024 * 1024, keep = 3 } = {}) {
  if (!file) return
  try {
    mkdirSync(dirname(file), { recursive: true })
    try {
      if (statSync(file).size >= maxBytes) rotateLog(file, keep)
    } catch { /* no file yet -> nothing to rotate */ }
    appendFileSync(file, JSON.stringify(entry) + '\n')
  } catch { /* diagnostics only */ }
}

/**
 * Resolve a log target from an environment override.
 * 'off' / '0' disable logging entirely; a path uses that file; an unset value
 * falls back to the production default (evaluated lazily so tests can move the
 * target before the first write).
 */
export function logTargetFromEnv(value, fallback) {
  const raw = String(value ?? '').trim()
  if (raw === 'off' || raw === '0') return ''
  return raw || fallback
}

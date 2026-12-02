#!/usr/bin/env node
/**
 * Repair stored DSH session logs whose message events carry no message id.
 *
 * dsh-moss-live 0.1.3 and earlier appended the "call record saved" bubble with
 * `session.append('user/message', { role, content, source })` — no `message.id`.
 * Session.append accepts that event, but the same package rejects it on
 * restore ("lacks an identified message") and marks the whole stored session
 * corrupt. One corrupt log then aborts the session-search index observation,
 * so every `session_search` call in the profile fails with
 * "session history storage is unavailable".
 *
 * This tool rewrites only the affected Zstandard frames, preserving frame
 * boundaries and every other byte. It is dry-run by default:
 *
 *   npm run repair-sessions                 # report what would change
 *   npm run repair-sessions -- --apply      # rewrite, keeping a .bak per file
 *   npm run repair-sessions -- --root <dir> # non-default sessions root
 *
 * Close DSH (or at least the affected conversations) before --apply: it holds
 * these files open, and rewriting one underneath a live session is not safe.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { randomUUID } from 'node:crypto'

const MESSAGE_TYPES = new Set([
  'developer/message',
  'system/message',
  'user/message',
  'assistant/message',
  'tool/result',
])
const ZSTD_MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd])
const CHECKSUM = { params: { [zlib.constants.ZSTD_c_checksumFlag]: 1 } }

function parseArgs(argv) {
  const options = { root: '', apply: false, help: false }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--apply') options.apply = true
    else if (arg === '--help' || arg === '-h') options.help = true
    else if (arg === '--root') {
      options.root = argv[++index] || ''
      if (!options.root) throw new Error('--root 需要一个目录')
    } else throw new Error(`未知参数：${arg}（--help 查看用法）`)
  }
  return options
}

function defaultRoot() {
  const home = String(process.env.DSH_HOME || '').trim() || path.join(os.homedir(), '.dsh')
  return path.join(home, 'sessions')
}

/** Split one concatenated-frame artifact into its frames. */
function frameRanges(buf) {
  const starts = []
  let at = 0
  for (;;) {
    const idx = buf.indexOf(ZSTD_MAGIC, at)
    if (idx < 0) break
    starts.push(idx)
    at = idx + 4
  }
  return starts.map((start, i) => ({ start, end: i + 1 < starts.length ? starts[i + 1] : buf.length }))
}

/** The message object a surface event must identify, or undefined. */
function messageOf(event) {
  if (!MESSAGE_TYPES.has(event.type)) return undefined
  if (event.type === 'user/message') return event.data
  return event.data?.message
}

function sessionFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) sessionFiles(full, out)
    else if (/^session(\.v\d+)?\.jsonl\.zstd$/.test(entry.name)) out.push(full)
  }
  return out
}

function printHelp() {
  console.log(`dsh-moss-live repair-sessions — 修好被写成 corrupt 的 DSH 会话日志

用法：
  npm run repair-sessions [-- --root <sessions 目录>] [--apply]

默认只报告，不写盘；--apply 才会改写，并给每个被改的文件留 .bak。
默认 sessions 目录：$DSH_HOME/sessions 或 ~/.dsh/sessions

只修 message 事件缺少 message.id 的情况（dsh-moss-live 0.1.3 及更早版本
在通话结束时注入「通话记录已保存」气泡时漏了 id）。其它坏法会原样报告。`)
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) { printHelp(); return 0 }
  const root = options.root || defaultRoot()
  if (!fs.existsSync(root)) {
    console.error(`找不到会话目录：${root}`)
    return 2
  }

  const files = sessionFiles(root)
  let repairedFiles = 0
  let repairedEvents = 0
  const problems = []

  for (const file of files) {
    let original
    try {
      original = fs.readFileSync(file)
    } catch (error) {
      problems.push(`${file}: 读不出（${error.code || error.message}）`)
      continue
    }
    const pieces = []
    let changed = 0
    let offset = 0
    for (const { start, end } of frameRanges(original)) {
      if (start > offset) pieces.push(original.subarray(offset, start))
      const frame = original.subarray(start, end)
      let plain
      try {
        plain = zlib.zstdDecompressSync(frame)
      } catch (error) {
        problems.push(`${file}: ${start} 处的 frame 无法解压（${error.message}）`)
        pieces.push(frame)
        offset = end
        continue
      }
      const lines = plain.toString('utf8').split('\n')
      let frameChanged = false
      const rewritten = lines.map(line => {
        if (line === '') return line
        let event
        try {
          event = JSON.parse(line)
        } catch (error) {
          problems.push(`${file}: ${start} 处的 frame 有一行不是 JSON（${error.message}）`)
          return line
        }
        const message = messageOf(event)
        if (message === undefined) return line
        if (typeof message.id === 'string' && message.id !== '') return line
        message.id = randomUUID()
        frameChanged = true
        changed += 1
        return JSON.stringify(event)
      })
      pieces.push(frameChanged ? zlib.zstdCompressSync(Buffer.from(rewritten.join('\n'), 'utf8'), CHECKSUM) : frame)
      offset = end
    }
    if (offset < original.length) pieces.push(original.subarray(offset))

    if (changed === 0) continue
    repairedFiles += 1
    repairedEvents += changed
    console.log(`${options.apply ? '修复' : '将修复'} ${changed} 个事件：${path.relative(root, file)}`)
    if (!options.apply) continue

    fs.copyFileSync(file, `${file}.bak`)
    const temp = `${file}.repairing`
    fs.writeFileSync(temp, Buffer.concat(pieces))
    fs.renameSync(temp, file)
  }

  console.log(`${options.apply ? '已修复' : '待修复'} ${repairedEvents} 个事件，涉及 ${repairedFiles} 个文件（共扫 ${files.length} 个）。`)
  if (!options.apply && repairedFiles > 0) {
    console.log('确认无误后加 --apply 改写；建议先退出 DSH，改写后每个文件都会留 .bak。')
  }
  for (const problem of problems.slice(0, 20)) console.log('PROBLEM', problem)
  if (problems.length > 0) return 1
  return 0
}

process.exitCode = main()

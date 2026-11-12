#!/usr/bin/env node
/**
 * dsh-moss-live selftest.
 *
 * Walks the whole non-audio bridge once: the real relay, a stand-in for MOSS
 * (`lib/mock-moss.mjs`), a browser stand-in, one task through the executor, and
 * one deliberately malformed frame. No key, no network, no quota.
 *
 * `doctor` runs this too; this command exists for the case where the bridge is
 * what you want to look at, without the environment checks around it.
 */
import { formatWiringResult, runWiringCheck } from '../lib/wiring-check.mjs'

const started = Date.now()
console.log('dsh-moss-live selftest')
console.log('本地回环：真实中继 + 假 MOSS 上游 + 假通话页，不联网、不消耗 key。')
console.log('')

const result = await runWiringCheck()
console.log(formatWiringResult(result))
console.log('')
console.log(`耗时 ${Date.now() - started}ms。`)
console.log('未覆盖：真实音频收发、麦克风权限、MOSS 是否可达（用 npm run doctor 验证），以及 DSH 真实子代理执行。')

if (!result.ok) {
  console.log('')
  console.log('失败项定位：每个 [fail] 就是链路断在哪一步；先修它，再看后面的步骤是否随之恢复。')
  process.exitCode = 1
}

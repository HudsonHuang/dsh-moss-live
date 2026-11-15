/**
 * Single source for the spoken copy about long-running tasks.
 *
 * The relay (vendor/runtime/server.mjs) and the host (index.js) used to each
 * carry their own wording — "到点我把结果告诉你" vs "我过一会儿再把结果告诉
 * 你" — and both promised a delivery the code did not actually guarantee.
 * One constant, one promise, and the delivery state machine in the relay now
 * keeps it (see deliverToolResult): every result is either spoken late via
 * commentary or recorded in the call history, never dropped silently.
 *
 * Note: locale/zh.json + locale/en.json only carry plugin metadata
 * (meta.title/description) today; the spoken copy lives here until the UI
 * strings are internationalised (tracked as P2-11 in docs/review-2026-11-16.md).
 */

/**
 * Spoken when a task is still running past the long-task window and when the
 * fallback executor keeps waiting past its first wait timeout. It promises
 * exactly one thing: the result will be spoken when it lands ("结果稍后播报").
 */
export const LONG_TASK_PROMISE = '已经安排下去了，跑完了我把结果说给你。'

/**
 * Spoken only when late recovery itself gives up (the reply never arrived
 * within the late-result budget). Honest terminal line: the work is recorded
 * in the DSH conversation, but no further spoken delivery is promised.
 */
export const LATE_RESULT_GIVE_UP = '这个任务的结果久等没到，已经记在对话里了，你可以随时回来看。'

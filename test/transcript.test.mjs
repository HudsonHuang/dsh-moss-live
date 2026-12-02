import test from 'node:test'
import assert from 'node:assert/strict'
import { createTranscriptState, createUserUtterance } from '../vendor/web/js/transcript-state.js'

const FULL = '先说广州天气：今天多云转阴，18到27度，不用带伞。\n\n吐司配方是：高筋面粉300克。'
const PARTIAL = '先说广州天气：今天多云转阴，18到27度，不用带伞。\n\n吐司配方是：高筋面粉300克'

test('a partial followed by the final text renders the full answer', () => {
  const state = createTranscriptState()
  const first = state.accept('output.transcript.updated', { run_id: 'r1', text: PARTIAL })
  assert.equal(first.partial, true)
  assert.equal(first.key, 'run:r1')

  const last = state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  assert.equal(last.partial, false)
  assert.equal(last.text, FULL)
  assert.equal(last.key, first.key, '同一轮必须复用同一个渲染槽')
})

test('a late partial cannot overwrite the final text', () => {
  // This is the 2026-11-12 bug: the finished answer was replaced by a shorter
  // stale update, so the bubble stopped mid-sentence.
  const state = createTranscriptState()
  state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  assert.equal(state.accept('output.transcript.updated', { run_id: 'r1', text: PARTIAL }), null)
})

test('a repeated done still renders (MOSS may resend the final frame)', () => {
  const state = createTranscriptState()
  state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  const again = state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  assert.equal(again.text, FULL)
})

test('different runs and user turns keep separate slots', () => {
  const state = createTranscriptState()
  const a = state.accept('output.transcript.updated', { run_id: 'r1', text: '第一段' })
  const b = state.accept('output.transcript.updated', { run_id: 'r2', text: '第二段' })
  const c = state.accept('input.transcript.updated', { turn: 't1', text: '我说的话' })
  assert.notEqual(a.key, b.key)
  assert.equal(c.role, 'user')
  assert.equal(c.key, 'turn:t1')
})

test('a late partial for an older run does not touch a newer one', () => {
  const state = createTranscriptState()
  state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  const next = state.accept('output.transcript.updated', { run_id: 'r2', text: '新的回答' })
  assert.equal(next.key, 'run:r2')
  assert.equal(state.accept('output.transcript.updated', { run_id: 'r1', text: PARTIAL }), null)
})

test('frames without ids fall back to one slot instead of throwing', () => {
  const state = createTranscriptState()
  const a = state.accept('output.transcript.updated', { text: '半句' })
  const b = state.accept('output.transcript.done', { text: '整句' })
  assert.equal(a.key, 'run:current')
  assert.equal(b.text, '整句')
})

test('unrelated actions and empty finals are ignored', () => {
  const state = createTranscriptState()
  assert.equal(state.accept('session_attached', {}), null)
  assert.equal(state.accept('output.transcript.done', { run_id: 'r1', text: '   ' }), null)
})

test('reset clears the slate for a restarted call', () => {
  const state = createTranscriptState()
  state.accept('output.transcript.done', { run_id: 'r1', text: FULL })
  state.reset()
  const again = state.accept('output.transcript.updated', { run_id: 'r1', text: PARTIAL })
  assert.equal(again.text, PARTIAL)
})

test('one sentence split by VAD pauses stays one message', () => {
  // 2026-12-03: "呃，我们现在应该。 / 帮我查一下。 / 怎么样去？ / 从广州。 /
  // 的珠江新城到那个。" arrived as five segments and was rendered as five
  // bubbles. They are one utterance until the assistant answers.
  const utterance = createUserUtterance()
  const segments = ['呃，我们现在应该。', '帮我查一下。', '怎么样去？', '从广州。', '的珠江新城到那个。']
  const rendered = segments.map(text => utterance.accept({ role: 'user', text, partial: false }).text)
  assert.equal(rendered.at(-1), segments.join('\n'))
  assert.equal(rendered.at(-1).split('\n').length, 5)
})

test('the assistant speaking starts a new user message', () => {
  const utterance = createUserUtterance()
  utterance.accept({ role: 'user', text: '第一句。', partial: false })
  assert.equal(utterance.accept({ role: 'assistant', text: '好的。', partial: false }), null)
  const next = utterance.accept({ role: 'user', text: '第二句。', partial: false })
  assert.equal(next.text, '第二句。', '助手说过话之后，用户的新一句必须另起一条')
})

test('a partial segment previews without being folded twice', () => {
  const utterance = createUserUtterance()
  utterance.accept({ role: 'user', text: '第一段。', partial: false })
  const preview = utterance.accept({ role: 'user', text: '第二段没说完', partial: true })
  assert.equal(preview.text, '第一段。\n第二段没说完')
  assert.equal(preview.partial, true)
  const settled = utterance.accept({ role: 'user', text: '第二段说完了。', partial: false })
  assert.equal(settled.text, '第一段。\n第二段说完了。')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createTranscriptState } from '../vendor/web/js/transcript-state.js'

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


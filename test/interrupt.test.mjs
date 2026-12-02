/**
 * Barge-in plumbing on the page side.
 *
 * The relay trace showed MOSS interrupting correctly (input.speech.started →
 * response.audio.stop → response.interrupted), yet the user still heard the
 * assistant. The page only stopped audio on `response.audio.stop`; an
 * `response.interrupted` without that event left playback running.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { PublicSession } from '../vendor/web/js/public-session.js'

function fakeSpeaker() {
  const stopped = []
  return { stopped, stopScope(runId) { stopped.push(runId) }, reset() {}, schedule() {}, tick() {} }
}

test('response.interrupted stops that run even without response.audio.stop', () => {
  const sent = []
  const session = new PublicSession(message => sent.push(message))
  session.speaker = fakeSpeaker()

  session.text({ action: 'response.audio.started', data: { run_id: 'r1', turn_id: 't1' } })
  session.text({ action: 'response.interrupted', data: { run_id: 'r1', turn_id: 't1', reason: 'barge_in' } })

  assert.deepEqual(session.speaker.stopped, ['r1'], '打断必须停掉这一路的本地播放')
  assert.ok(
    sent.some(message => message.action === 'playback.stopped' && message.run_id === 'r1'),
    '必须向服务端回报实际播放位置：' + JSON.stringify(sent),
  )
})

test('an interrupted run ignores any audio that arrives late', () => {
  const sent = []
  const session = new PublicSession(message => sent.push(message))
  session.speaker = fakeSpeaker()
  session.text({ action: 'response.audio.started', data: { run_id: 'r1', turn_id: 't1' } })
  session.text({ action: 'response.interrupted', data: { run_id: 'r1', turn_id: 't1' } })
  const before = sent.length
  // Late chunk for the interrupted run: no context was queued for it, so it is
  // dropped by the stopped set instead of throwing.
  session.text({ action: 'response.audio.context', data: { run_id: 'r1', turn_id: 't1', chunk_id: 'c1' } })
  session.audio(new ArrayBuffer(8))
  assert.equal(sent.length, before, '被打断的 run 不应再产生播放回执')
})

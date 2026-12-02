/**
 * Local barge-in: when the user speaks over the assistant, the voice stops
 * even before (or without) the server's interruption event.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createBargeInDetector } from '../vendor/web/js/barge-in.js'

test('sustained speech triggers once and re-arms', () => {
  const detector = createBargeInDetector({ threshold: 0.15, frames: 5 })
  for (let i = 0; i < 4; i += 1) assert.equal(detector.push(0.3), false, '不足 5 帧不能打断')
  assert.equal(detector.push(0.3), true, '第 5 帧必须触发')
  assert.equal(detector.push(0.3), false, '触发后重新计数，不能连续触发')
})

test('a single loud click does not cut the answer', () => {
  const detector = createBargeInDetector({ threshold: 0.15, frames: 5 })
  assert.equal(detector.push(0.9), false)
  for (let i = 0; i < 4; i += 1) assert.equal(detector.push(0.01), false)
})

test('background noise below the threshold never triggers', () => {
  const detector = createBargeInDetector({ threshold: 0.15, frames: 5 })
  for (let i = 0; i < 100; i += 1) assert.equal(detector.push(0.08), false)
})

test('reset forgets a partial build-up', () => {
  const detector = createBargeInDetector({ threshold: 0.15, frames: 5 })
  detector.push(0.3)
  detector.push(0.3)
  detector.reset()
  for (let i = 0; i < 4; i += 1) assert.equal(detector.push(0.3), false)
})

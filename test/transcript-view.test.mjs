/**
 * Headless tests for the call panel's transcript rendering.
 *
 * They exist because the interaction-round bug on 2026-12-03 was only found by
 * a human holding a call: "user speaks → assistant replies → user continues"
 * rendered as one growing bubble because the merge reset waited for the
 * assistant's transcript, which can arrive after the user already resumed.
 *
 * A tiny fake DOM is enough — the view only creates divs, appends them, sets
 * text and toggles a class.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createTranscriptView } from '../vendor/web/js/transcript-view.js'

function fakeDocument() {
  const make = () => {
    const el = {
      tagName: 'div',
      className: '',
      textContent: '',
      hidden: false,
      scrollTop: 0,
      scrollHeight: 0,
      children: [],
      parentNode: null,
      classList: { toggle() {}, add() {}, remove() {} },
      appendChild(child) {
        child.parentNode = el
        el.children.push(child)
        return child
      },
      replaceChildren(...kids) {
        el.children = kids
        for (const kid of kids) kid.parentNode = el
      },
      remove() {
        const parent = el.parentNode
        if (parent) parent.children = parent.children.filter(child => child !== el)
      },
    }
    return el
  }
  return { createElement: make }
}

function setup() {
  const document = fakeDocument()
  const logEl = document.createElement('div')
  const emptyEl = document.createElement('div')
  emptyEl.hidden = true
  let clock = 0
  let runs = 0
  const view = createTranscriptView({ document, logEl, emptyEl, now: () => clock })
  return {
    view,
    logEl,
    bubbles: () => logEl.children.map(el => ({ role: el.className.replace('msg ', ''), text: el.textContent })),
    advance: ms => { clock += ms },
    speakUser: (text, turn = 't1') => view.handle('input.transcript.done', { text, turn }),
    // Each response gets its own run id, as MOSS sends it; reusing one would
    // (correctly) render into the same assistant bubble.
    speakAssistant: text => {
      const runId = `r${++runs}`
      view.handle('response.audio.started', { run_id: runId })
      view.handle('output.transcript.done', { text, run_id: runId })
      view.handle('response.ended', { run_id: runId })
    },
  }
}

test('one spoken sentence stays one bubble across VAD pauses', () => {
  const test1 = setup()
  for (const part of ['嗯。', '呃。', '我其实我在想，我们要不要买一个苹果的手机？']) {
    test1.speakUser(part)
    test1.advance(2000)
  }
  const bubbles = test1.bubbles()
  assert.equal(bubbles.length, 1, '同一次开口只能有一个气泡')
  assert.equal(bubbles[0].role, 'user')
  assert.equal(bubbles[0].text, '嗯。\n呃。\n我其实我在想，我们要不要买一个苹果的手机？')
})

test('user → assistant → user is three bubbles, not one', () => {
  // The 2026-12-03 report: the new sentence was appended to the old bubble.
  const scene = setup()
  scene.speakUser('我想买个苹果手机。')
  scene.advance(1000)
  scene.speakAssistant('你得先说说预算。')
  scene.advance(1000)
  scene.speakUser('预算两千左右。')
  scene.advance(1000)
  scene.speakAssistant('两千可以看这几款。')

  const bubbles = scene.bubbles()
  assert.deepEqual(bubbles.map(b => b.role), ['user', 'assistant', 'user', 'assistant'])
  assert.equal(bubbles[2].text, '预算两千左右。', '新一轮不能被拼进上一个气泡')
})

test('a late assistant transcript still starts a new user bubble', () => {
  // Response lifecycle events are timely; transcripts can lag behind the next
  // utterance. The boundary must come from the former.
  const scene = setup()
  scene.speakUser('第一句。')
  scene.advance(500)
  scene.view.handle('response.ended', { run_id: 'r1' })
  scene.advance(200)
  scene.speakUser('第二句。')
  scene.advance(2000)
  scene.view.handle('output.transcript.done', { text: '助手说了一句。', run_id: 'r1' })

  const roles = scene.bubbles().map(b => b.role)
  assert.deepEqual(roles, ['user', 'user', 'assistant'])
  assert.equal(scene.bubbles()[1].text, '第二句。')
})

test('a long gap without a reply also starts a new bubble', () => {
  const scene = setup()
  scene.speakUser('第一句。')
  scene.advance(9000)
  scene.speakUser('很久之后的第二句。')
  const bubbles = scene.bubbles()
  assert.equal(bubbles.length, 2)
  assert.equal(bubbles[1].text, '很久之后的第二句。')
})

test('a partial previews inside the bubble and is not doubled when it settles', () => {
  const scene = setup()
  scene.view.handle('input.transcript.updated', { text: '我想买个', turn: 't1' })
  scene.view.handle('input.transcript.done', { text: '我想买个苹果手机。', turn: 't1' })
  scene.speakUser('预算两千。')
  const bubbles = scene.bubbles()
  assert.equal(bubbles.length, 1)
  assert.equal(bubbles[0].text, '我想买个苹果手机。\n预算两千。')
})

test('a late partial cannot overwrite the assistant final text', () => {
  const scene = setup()
  scene.view.handle('output.transcript.updated', { text: '这个得看你的预算', run_id: 'r1' })
  scene.view.handle('output.transcript.done', { text: '这个得看你的预算和现在的手机情况。', run_id: 'r1' })
  scene.view.handle('output.transcript.updated', { text: '这个得看你的预算', run_id: 'r1' })
  const bubble = scene.bubbles().at(-1)
  assert.equal(bubble.text, '这个得看你的预算和现在的手机情况。')
})

test('clear empties the transcript for a new call', () => {
  const scene = setup()
  scene.speakUser('一句话。')
  scene.speakAssistant('一句回复。')
  scene.view.clear()
  assert.equal(scene.logEl.children.length, 0)
})

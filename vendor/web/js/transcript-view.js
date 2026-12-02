/**
 * Transcript rendering for the call page, kept out of embed-app.js so it can be
 * tested without a browser.
 *
 * Two things it has to get right:
 *
 * 1. One spoken utterance stays one bubble even when MOSS's server-side VAD
 *    splits it into several `input.transcript.*` segments around pauses.
 * 2. A new utterance starts a new bubble. The assistant's response — not its
 *    transcript — marks the boundary: transcripts can arrive after the user has
 *    already started the next sentence, which made "user speaks, assistant
 *    replies, user continues" render as one growing bubble (2026-12-03).
 *
 * The document and clock are injected so tests can drive it headlessly.
 */
import { createTranscriptState } from './transcript-state.js'

const JOIN = '\n'
const join = (a, b) => [a, String(b ?? '').trim()].filter(Boolean).join(JOIN)

/** Messages that mean the assistant has taken the floor. */
const ASSISTANT_TURN_EVENTS = new Set(['response.audio.started', 'response.ended', 'response.interrupted'])

export function createTranscriptView({
  document,
  logEl,
  emptyEl,
  now = () => Date.now(),
  // Fallback only: a real turn boundary is the assistant's response. This keeps
  // two unrelated utterances apart when no response happens in between.
  mergeGapMs = 8000,
  maxBubbles = 200,
}) {
  const transcript = createTranscriptState()
  const bubblesByKey = new Map()
  let userBubble = null

  function makeBubble(role) {
    const el = document.createElement('div')
    el.className = `msg ${role}`
    logEl.appendChild(el)
    return el
  }

  function trim() {
    while (bubblesByKey.size > maxBubbles) {
      const oldest = bubblesByKey.keys().next().value
      bubblesByKey.get(oldest)?.remove?.()
      bubblesByKey.delete(oldest)
    }
  }

  function renderKeyed({ key, role, text, partial }) {
    let el = bubblesByKey.get(key)
    if (!el) {
      el = makeBubble(role)
      bubblesByKey.set(key, el)
      trim()
    }
    el.textContent = text || '…'
    el.classList.toggle('partial', Boolean(partial))
  }

  function renderUser({ text, partial }) {
    if (!userBubble) {
      userBubble = { el: makeBubble('user'), text: '', at: 0 }
    }
    userBubble.at = now()
    if (partial) {
      userBubble.el.textContent = join(userBubble.text, text) || '…'
    } else {
      userBubble.text = join(userBubble.text, text)
      userBubble.el.textContent = userBubble.text || '…'
    }
    userBubble.el.classList.toggle('partial', Boolean(partial))
  }

  /**
   * Feed one MOSS frame. Returns true when the transcript changed.
   */
  function handle(action, data = {}) {
    if (ASSISTANT_TURN_EVENTS.has(action)) userBubble = null

    const frame = transcript.accept(action, data)
    if (!frame) return false

    if (frame.role === 'assistant') {
      userBubble = null
      renderKeyed(frame)
    } else {
      // A long silence is a new utterance even without a response in between.
      if (userBubble && now() - userBubble.at > mergeGapMs) userBubble = null
      renderUser(frame)
    }
    emptyEl.hidden = true
    logEl.scrollTop = logEl.scrollHeight
    return true
  }

  function clear() {
    transcript.reset()
    bubblesByKey.clear()
    userBubble = null
    logEl.replaceChildren()
    if (emptyEl) emptyEl.hidden = false
  }

  return { handle, clear }
}

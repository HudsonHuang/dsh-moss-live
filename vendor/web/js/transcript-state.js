/**
 * Transcript bookkeeping for the call page.
 *
 * The page used to render whatever frame arrived last. When MOSS sends the
 * final `output.transcript.done` and then a late `output.transcript.updated`
 * for the same run, that stale partial replaced the finished text and the
 * bubble stopped mid-sentence (seen in the 2026-11-12 call).
 *
 * This module keeps one entry per run/turn and treats `done` as authoritative:
 * later partials for a finished entry are ignored, and a `done` always replaces
 * whatever partial was rendered before it.
 */

const OPEN = 'open'
const DONE = 'done'

/**
 * One spoken utterance, however many VAD segments MOSS splits it into.
 *
 * MOSS end-points speech on its own side (the client only streams PCM) and can
 * emit several `input.transcript.done` frames for one sentence with a pause
 * between clauses. Rendering each frame as its own message turns one request
 * into five bubbles; this buffer appends segments until the assistant answers.
 */
export function createUserUtterance() {
  let text = ''
  const join = (a, b) => [a, String(b ?? '').trim()].filter(Boolean).join('\n')
  return {
    /** @returns {{text: string, partial: boolean} | null} */
    accept(frame) {
      if (!frame) return null
      if (frame.role !== 'user') { text = ''; return null }
      if (frame.partial) return { text: join(text, frame.text), partial: true }
      text = join(text, frame.text)
      return { text, partial: false }
    },
    reset() { text = '' },
  }
}

export function createTranscriptState() {
  // Key -> { role, phase }. Rendering ownership stays with the page; this only
  // decides what text is allowed to reach it.
  const entries = new Map()

  function keyOf(role, data) {
    if (role === 'assistant') return 'run:' + (data.run_id || data.turn_id || 'current')
    return 'turn:' + (data.turn || data.turn_id || 'current')
  }

  /**
   * Map one MOSS frame to something the page should render.
   * @returns {{key: string, role: string, text: string, partial: boolean} | null}
   */
  function accept(action, data = {}) {
    let role = null
    let partial = false
    if (action === 'output.transcript.updated' || action === 'output.transcript.done') role = 'assistant'
    else if (action === 'input.transcript.updated' || action === 'input.transcript.done') role = 'user'
    else return null

    partial = action.endsWith('.updated')
    const key = keyOf(role, data)
    const entry = entries.get(key)

    // A partial that arrives after the final text is stale: keep the final.
    if (entry && entry.phase === DONE && partial) return null

    entries.set(key, { role, phase: partial ? OPEN : DONE })
    if (entries.size > 512) entries.delete(entries.keys().next().value)

    const text = typeof data.text === 'string' ? data.text : ''
    if (!partial && !text.trim()) return null
    return { key, role, text, partial }
  }

  /** Drop everything; used when the call restarts on the same page. */
  function reset() {
    entries.clear()
  }

  return { accept, reset }
}

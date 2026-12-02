/**
 * Local barge-in detector.
 *
 * The server decides speech turns, but a user talking over the assistant must
 * stop the voice even when that decision is late or missing: the person
 * speaking matters more than the sentence being read. This watches the level
 * the microphone already reports and fires once a voice has been sustained for
 * a few frames, so a single click or a door slam does not cut the answer.
 */

export function createBargeInDetector({ threshold = 0.15, frames = 5, decay = 1 } = {}) {
  let hits = 0
  return {
    reset() { hits = 0 },
    /** @returns {boolean} true exactly once per sustained voice. */
    push(level) {
      if (!Number.isFinite(level)) return false
      if (level > threshold) hits += 1
      else hits = Math.max(0, hits - decay)
      if (hits >= frames) {
        hits = 0
        return true
      }
      return false
    },
  }
}

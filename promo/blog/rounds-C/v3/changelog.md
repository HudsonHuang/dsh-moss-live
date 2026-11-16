# Round 3 changelog — pacing / cut fluff (champion line)

Scope: fluff cuts and paragraph merges only. No new content, no new facts. Body word count **1,668 → 1,610 (−3.5%)**; every cut removed repetition of a claim made elsewhere in the piece, never a claim itself.

## Cuts, one by one

| # | Location | Cut | Why it was fluff |
|---|---|---|---|
| 1 | "Why delivery guarantees matter", closing paragraph | Merged "This is the delivery guarantee that voice forces you to make explicit" into the next sentence ("…voice forces into the open") and dropped "— which is exactly why it mattered" | The section title already says "why delivery guarantees matter"; the meta-sentence narrated the point instead of making it |
| 2 | "Dead tools" paragraph | Folded "An unimplemented tool is the most expensive bug in voice — it manifests as 'nothing happens'" into the preceding silence sentence; dropped the "stuck spinner" half of the comparison | The "text UI spinner vs. phone silence" contrast already appears verbatim in the delivery section; twice is a tic |
| 3 | "What the seams taught me", opening | Deleted the five-item recap list ("tool windows vs. task time, two competing timers, an infinite wait…") | The reader just finished those five sections; the recap re-told the article back to them. Replaced by "two clocks — or two systems' assumptions about state — failing to line up", which is the abstraction, not the summary |
| 4 | "Reconnect is not hangup" | Merged the "honesty rule" paragraph into the fixes paragraph | Two short paragraphs said "here's how we fix it" and "here's what we promise"; one flow reads faster and the promise lands right after the mechanism |
| 5 | Ack-then-commentary paragraph | "To the user this reads as… reports back minutes later — exactly like a human would" → "The user experiences a competent assistant: it says 'got it', keeps chatting, and reports back minutes later" | "exactly like a human would" was the third flourish in two sentences |

## What was deliberately NOT cut

- The ASCII diagram (structural; the whole article's map).
- The 409 / zombie-slot / plugin-reload specifics in "Reconnect" — dense, but each one is a verifiable war story and they carry technical credibility (25% of the rubric).
- The `sessionTimeoutMs` / 100 s timer / 110 s → 2 s details — fact-checked numbers, and the "one promise per system" rule depends on them.
- "That little act of rudeness is the whole point" and "it's a nice place to stand" — voice; cutting them made the ending read like a README.

## Pacing notes for round 4

- The article now has one beat per section with no repeated beats; the remaining density is in "Reconnect", which round 4 should re-check for technical precision rather than length.
- Missing technical piece to restore in round 4: the **transcript state machine** (`transcript-state.js`, `output.transcript.done` authoritative) existed in the base draft but was displaced when the delivery-guarantees section was added. Round 4 should reinstate it compactly — it is the "final state must have an authority" proof point and pairs with the 2,000-char cap.

## Fact check (round 3 deltas)

- No numbers changed or removed: 120 s, 180 s, 100 s, 2,000 chars, 25 s / 600 ms, 35 tests, 110 s → 2 s, 409s, 17861, moss-live-1.0 / platform.mosi.cn all intact. ✅
- 9 tasks / 2 results still past tense ("we hit it in the logs"), fix still "in progress". ✅

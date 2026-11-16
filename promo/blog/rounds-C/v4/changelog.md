# Round 4 changelog — technical precision + CTA + 5 title candidates

Scope: precision fixes on facts/identifiers, reinstatement of the transcript-finality section (displaced in round 1), CTA rework, title candidate slate.

## Technical precision edits

| # | Before | After | Why |
|---|---|---|---|
| 1 | "MOSS's async tool calls have a 120 s **budget**" | "have a 120 s **window**" | The fact checklist's word is "window" ("MOSS 异步工具窗口"); "budget" invites misreading as a cost quota |
| 2 | "the result had to travel back through MOSS's tool-echo (`deliverToolResult` **and friends**)" | "(`deliverToolResult` **and the other echo frames**)" | Names the mechanism precisely instead of waving at it; keeps the user-supplied root-cause attribution intact |
| 3 | "the test suite went from 110 seconds to 2" | "…to 2 seconds" | Unit on both sides of a measurement |
| 4 | *missing* | New section **"Final state must have an authority"** reinstating the transcript state machine (`transcript-state.js`; `output.transcript.updated` partial vs. `output.transcript.done` final; `done` authoritative; tests for reordering, duplication, cross-turn bleed) + the 2,000-char spoken-results cap stated in Known limits | This proof point existed in the base draft (`../../v1/blog-C.md`) but was displaced when the delivery-guarantees section was added in round 1. Without it the piece claims "seam bugs" without its cleanest example of state authority |
| 5 | Node requirement unstated | CTA now says `npm install dsh-moss-live` **(Node ≥ 22.19)** | Install friction is the #1 Show HN comment class; the requirement is a fact-checked number and belonged in the CTA all along |

## CTA rework

Before: a single run-on "If you want to try it…" paragraph, then Known limits.

After: a titled closing section, **"Take the first call"**, with one primary ask and one engagement ask:

1. **Primary**: `npm install dsh-moss-live` (Node ≥ 22.19) → MOSS key (`platform.mosi.cn`, model `moss-live-1.0`) → phone button → "Then interrupt it mid-sentence" (the demo moment doubles as the CTA's emotional hook) → "If something breaks, tell me" + repo link.
2. **Engagement** (the Show HN comment driver): "if you've wired a voice front-end to something long-running, I want to hear where *your* last mile loses sentences" — invites war stories instead of drive-by stars, and re-ties the CTA to the article's thesis.

Known limits paragraph unchanged in content (one call at a time; >120 s tasks get "on it" + later commentary; 2,000-char results; wrapper-retires-when-models-grow-ears closing line).

## 5 title candidates

| # | Title | Angle | Verdict |
|---|---|---|---|
| 1 | **Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue** | Positioning first (scannable, searchable on "DeepSeek Harness"), hook as kicker | **Recommended** — matches the locked positioning line and survives feed truncation after the colon |
| 2 | The glue is the product: giving DeepSeek Harness ears and a mouth | Engineering aphorism first | Strong alternate for personal blog / RSS; slightly more abstract, less searchable |
| 3 | 9 tasks, 2 spoken results: delivery guarantees in a voice front-end | Postmortem-first | **Do not use for the paired release** — it spends the 9→2 device in the title, colliding with the sister post (FINAL-blog-A: 「9 个任务丢了 7 个声音」); keep as a fallback only if that post isn't shipping |
| 4 | I gave my coding agent a phone — and the bugs lived in the glue | Show HN colloquial / first-person | Best for the Show HN field itself (pairs with social-D's title + first comment); too casual for dev.to's long-read slot |
| 5 | Ack now, deliver later: wiring full-duplex voice to an agent harness | Principle-first | Evergreen/SEO candidate ("full-duplex voice", "agent harness"); weakest emotional hook — reserve for a cross-post or series title |

Final title adopted in `../FINAL.md`: **candidate 1**.

## Fact check (round 4 deltas)

- Node ≥ 22.19 added — from the checklist's sanctioned number list. ✅
- Transcript section identifiers (`output.transcript.updated` / `output.transcript.done` / `transcript-state.js`) reused verbatim from the base draft. ✅
- 2,000-char cap, 120 s / 180 s / 100 s, 110 s → 2 seconds, 25 s / 600 ms, 35 tests: unchanged. ✅
- 9 tasks / 2 results: still past tense, fix still "in progress". ✅
- No new numbers introduced anywhere. ✅

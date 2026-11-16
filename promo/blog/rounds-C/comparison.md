# Round 1 — Four-variant comparison (blog-C, English deep-dive)

> Product: **dsh-moss-live** — "an extra pair of ears and a mouth for DeepSeek Harness".
> Target channel: dev.to + Show HN companion long-read.
> Source draft: `../../v1/blog-C.md` (fact-checked base; all numbers reused verbatim, none invented).
> Rubric: hook 20% · pacing/readability 20% · technical credibility 25% · engagement 15% · CTA 10% · factual accuracy 10%.

## Variant design matrix

| | [variant-A.md](v1/variant-A.md) | [variant-B.md](v1/variant-B.md) | [variant-C.md](v1/variant-C.md) | [variant-D.md](v1/variant-D.md) |
|---|---|---|---|---|
| **Opening hook** | Problem-first (Show HN style): the 9→2 delivery ledger before the pitch | Architecture-first: "the entire integration is one async tool call" | Postmortem-first: "9 tasks, 2 spoken results" as the headline itself | Demo-first: interrupting MOSS mid-sentence as the opening image |
| **Tone** | Engineering blog | Engineering blog | Case study (observed / root cause / changed / learned) | Essay / reflective |
| **Depth distribution** | Weighted to async-tool design + delivery guarantees | Even across all three layers | Weighted to delivery guarantees; architecture compressed to background | Weighted to thin-wrapper philosophy + felt experience of voice |
| **Use of 9→2 log material** | Early, as motivation for the whole anatomy | Mid-article as one seam among several | The spine of the piece | Late, as the "silence bug" anecdote |
| **Length (~words)** | ~1,550 | ~1,650 | ~1,500 | ~1,600 |

## Rubric scoring (each dimension 0–10; weighted total)

| Dimension (weight) | A | B | C | D |
|---|---|---|---|---|
| Hook (20%) | 9.0 | 7.5 | 9.0 | 8.5 |
| Pacing / readability (20%) | 8.5 | 7.5 | 8.0 | 8.5 |
| Technical credibility (25%) | 9.0 | 9.5 | 8.5 | 7.5 |
| Engagement (15%) | 8.5 | 7.0 | 8.0 | 9.0 |
| CTA (10%) | 9.0 | 8.5 | 8.5 | 8.0 |
| Factual accuracy (10%) | 9.5 | 9.5 | 9.0 | 9.0 |
| **Weighted total** | **8.88** | **8.23** | **8.48** | **8.33** |

## Score notes

**A — problem-first (8.88, champion).** The hook does the Show HN job in two sentences: magic demo, ugly logs. The 9→2 ledger front-loads the only hard evidence in the whole content system in English, so the piece earns credibility before it explains anything. Depth lands where dev.to readers care (async tool design, delivery guarantees). Strong CTA (repo link twice: mid + closing). Risk: the ledger must stay in past tense ("we hit", "fix in progress") or it overclaims.

**B — architecture-first (8.23).** Highest technical credibility (clearest layer-by-layer walk, one-sentence agent-ear boundary note), but the hook is an abstraction ("one async tool call") that only pays off after the diagram. Reads like reference documentation in the middle third; weakest engagement. Keep its layer-by-layer precision as a donor in later rounds.

**C — postmortem-first (8.48).** Genuinely strong hook and the best "why delivery guarantees matter" treatment (explicit "observed / root cause / changed / learned" skeleton, log-as-first-class-feature insight). But two penalties: (1) it makes the 9→2 ledger the headline, which **collides with the sister post's spine** (FINAL-blog-A: "9 个任务丢了 7 个声音" — content system rule is 互认不重复: facts may be mutually acknowledged, not re-spent as the same narrative device); (2) compressing the architecture to background weakens the "deep-dive" contract of blog-C. Its delivery-guarantee paragraphs are the best single donor material.

**D — demo-first (8.33).** Most engaging opener ("the rude thing: I interrupted it mid-sentence") and the best pacing; "voice front-ends live in hundreds of milliseconds; agents live in minutes" lands beautifully. But essay tone dilutes technical credibility — the architecture gets a shortened diagram and the seam bugs become anecdotes; the dev.to/Show HN audience wants mechanisms, and D withholds some. Its "silence is the failure mode" framing is a donor.

## Factual-accuracy audit (all four variants)

Checked against `../../v1/index.md` fact checklist; **no invented numbers**:

- 120 s = MOSS async tool window; 180 s = `sessionTimeoutMs` report policy; 100 s = historical per-task timer (fixed) — never conflated. ✅
- 2,000-char result cap; 25 s ping / 600 ms pong takeover; 35 tests; `127.0.0.1:17861`; `moss-live-1.0` / `platform.mosi.cn`; test suite 110 s → 2 s; 409 on immediate retry — all reused verbatim from the base draft. ✅
- Node ≥ 22.19 not used in body copy (kept out rather than forced in). ✅
- 9 tasks / 2 spoken results attributed to real call logs, past tense ("we hit"), fix "in progress". ✅
- `get_local_time` framed as the page's dead tool (relay never implemented), not an MOSS bug. ✅
- Reconnect = new MOSS session, DSH tasks survive; never "seamless resume". ✅
- Voice attribution: "MOSS's voice, not DeepSeek's"; no "rewrote the audio stack". ✅
- agent-ear boundary: at most one sentence (present only in B explicitly; A/C/D leave it out to protect pacing — acceptable per checklist "至多一句"). ✅

## Verdict

**Champion: variant-A** (weighted 8.88). It is the only variant that simultaneously (a) hooks like a Show HN post, (b) keeps the deep-dive contract (architecture + async tool design + seam bugs), and (c) spends the fresh 9→2 evidence once, early, without stealing the sister post's postmortem frame.

**Runner-up donors for iteration rounds:**
- From **C**: the "observed / root cause / changed" delivery-guarantee prose and "silence is the most expensive failure mode in voice".
- From **B**: layer-by-layer precision and the one-sentence scope boundary.
- From **D**: the interrupted-mid-sentence image and the "two clocks" line.

Iteration plan (rounds 2–4 on A): round 2 reworks the title + first 200 words; round 3 tightens pacing and cuts fluff; round 4 sharpens technical precision, the CTA, and produces 5 title candidates.

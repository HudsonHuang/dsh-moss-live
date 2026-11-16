# Round 2 changelog — title + first 200 words (champion: variant-A)

Scope: only the title and the opening (~200 words) changed; body from "## Three layers, one function call" onward is byte-identical to `../v1/variant-A.md`.

## Title

| | Title |
|---|---|
| Before | *Almost every bug lived in the glue: giving DeepSeek Harness ears and a mouth* |
| After | *Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue* |

Why: the product positioning ("ears and a mouth for DeepSeek Harness") now leads, so the title is scannable in a dev.to feed and searchable for the harness name; the hook clause ("almost every bug lived in the glue") survives as the kicker. The reversed order also stops the title from reading as a generic "lessons learned" post.

## First 200 words

Before: 2 paragraphs (~150 words) ending on "…including the one where half the results vanished."

After: 3 paragraphs (~180 words) with three changes:

1. **The ledger is now the hook's payload, not a flourish.** "The demo felt like magic. The logs did not" stays; the 9→2 sentence keeps its bold-free, factual cadence (the numbers carry themselves; bold was noise).
2. **The dangling clause is gone.** "including the one where half the results vanished" pre-announced the payoff of the delivery section and duplicated the hook; the new "Work done, voice silent — that gap is this post" replaces it as the through-line.
3. **Added a one-sentence tour** ("Here's the tour: three layers… ack-then-commentary… delivery gap… seam rules"). dev.to readers decide in ~10 seconds whether the piece has a shape; the tour converts a hook into a contract. It ends on "the seam rules that survived", which pays off in the closing section.

## Fact check (round 2 deltas)

- 9 tasks / 2 results: unchanged, past tense, attributed to early logs. ✅
- 120-second async-tool window named in the tour paragraph — correctly attributed to MOSS's tool call budget. ✅
- No new numbers introduced. ✅

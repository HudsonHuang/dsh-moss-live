# FINAL.md — 定稿 (blog-C, English deep-dive)

> **Title (recommended)**: Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue
> **Alternate titles**: 5 candidates + channel fit in [FINAL-notes.md](FINAL-notes.md)
> **Target channel**: dev.to (long-read) + Show HN companion — post together in the Beijing Mon 08:00 window with social-D's Show HN title + first comment
> **Body ~1,760 words | read ~8 minutes**
> **Human touch**: proofread aloud once before publishing; if cross-posting to a personal blog, swap the "Take the first call" engagement line for one personal sentence. Facts are fixed — do not add numbers not in the README/CHANGELOG checklist.

---

# Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue

I put a phone button next to DeepSeek Harness's composer. You talk, MOSS-Live answers out loud, and you can interrupt it mid-sentence. The demo felt like magic. The logs did not: in one early stretch, 9 tasks finished and only 2 results were ever spoken back. The subagents did the work; the phone never said a word about the results.

Work done, voice silent — that gap is this post. It's the anatomy of [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) (npm: `dsh-moss-live`), a DeepSeek Harness plugin that wires MOSS-Live's full-duplex voice in front of an agent harness. The pitch is one line: **give the harness ears and a mouth.** The mouth is MOSS-Live's, the brain is DSH's, and between them sits exactly one async tool call. The wrapper is pure glue between two systems — and almost every bug I hit lived in that glue.

Here's the tour: three layers and why the wrapper is deliberately thin; the 120-second async-tool problem and the ack-then-commentary fix; the delivery gap that swallowed half our spoken results and the guarantee it forced us to write; and the seam rules that survived.

## Three layers, one function call

```
        you speak
            │  (audio, full duplex)
            ▼
┌───────────────────────────────┐
│  MOSS-Live (front)            │  listening, speaking, barge-in,
│  vendored browser demo        │  playback acks — all upstream
└──────────────┬────────────────┘
               │  dsh_task(objective)        ← async tool call, text only
               │  dsh_tasks()                ← "what's running?"
               ▼
┌───────────────────────────────┐
│  Relay (this plugin)          │  holds the API key, translates the
│  127.0.0.1:17861              │  protocol, injects session policy,
│                               │  keeps the call log
└──────────────┬────────────────┘
               │  sessionController.prompt
               ▼
┌───────────────────────────────┐
│  DSH main agent               │  decides: answer now, clarify,
│                               │  delegate, or schedule
└──────────────┬────────────────┘
               │  spawn / fork
               ▼
┌───────────────────────────────┐
│  Subagents                    │  full tool belt: files, shell, web
└──────────────┬────────────────┘
               │  final text (capped at 2,000 chars)
               ▼
        MOSS speaks the result
```

The division of labour is strict: **MOSS owns hearing, speaking and interrupting; DSH owns thinking and doing.** The relay exists because a browser cannot set an `Authorization` header on a WebSocket, so the key lives in a local relay (`127.0.0.1:17861`) instead of in the page. Protocol translation, session policy injection, and the call log come along for the ride.

## Why a thin wrapper on purpose

Capture, VAD, barge-in and playback acknowledgements are exactly MOSS's official demo/SDK (vendored, MIT). They work, they're tested at a scale I can't match, and barge-in alone — stopping speech the instant the user talks — is a latency-sensitive feedback loop that took the upstream team real engineering. Rewriting the audio stack "for control" would have produced a worse demo in more months.

The opposite trap is growing the glue into a framework. Anything that isn't strictly "bridge voice to a harness" — history UI, prompt templating, multi-call orchestration — is scope that will rot. So the plugin adds precisely three things: **a relay that holds the key, one async tool, and the subagent runner.** Everything else is upstream. The honest boundary goes in the README, verbatim: *MOSS's voice, not DeepSeek's — the mouth is MOSS-Live, the brain is DSH.*

A thin wrapper also fails in thin, legible ways. Every bug below is a seam bug — two systems disagreeing about time, tools, or state — and every fix is something you can read in one sitting.

## Async tool design: the 120-second problem

MOSS's async tool calls have a 120 s window. A voice turn is designed for conversation, not job control: "scan this week's PRs and tell me which one to fix first" can easily outlive the window, and then the voice layer is left waiting on a tool result that will never legally arrive.

The fix is **ack-then-commentary**. The tool returns immediately with a short acknowledgement ("on it") so MOSS finishes its sentence and keeps the conversation alive; the real result arrives later as commentary, spoken when the subagent finishes. The user experiences a competent assistant: it says "got it", keeps chatting, and reports back minutes later.

Two hard-won rules fell out of this:

1. **A tool window is not a task window.** Never let the transport's timeout define the product's promises. 120 s is how long MOSS will wait for a tool; how long a task may run before the agent reports back is a separate 180 s policy (`sessionTimeoutMs`).
2. **One promise per system.** We briefly had both a per-task 100 s timer and the 180 s policy racing each other — two components each convinced they owned "when do we report back". Consolidating the promise to a single source; separately, clearing the timer when a task settles fixed a leak that kept the test suite alive — 110 seconds to 2 seconds.

The same reasoning produced `dsh_tasks()`: a cheap "what's running / what finished" summary, because in a voice conversation the user's next question is almost always about the previous task.

## Why delivery guarantees matter

Which brings us back to the ledger that started this: half our results never reached the user's ears. The work itself was fine — subagents completed, results existed. What failed was the last mile: the result had to travel back through MOSS's tool-echo (`deliverToolResult` and the other echo frames), and **that echo path had no timeout fallback.** When a result frame didn't arrive or wasn't consumed, nothing retried, nothing timed out, nothing complained. The voice layer simply never heard the answer — and in a phone call, silence doesn't read as "please retry", it reads as "the call is broken".

We hit it in the logs, not in the demo — the delivery guarantee voice forces into the open: a text UI can leave a stale spinner; a voice UI owes the user a sentence. The fix is done and ships with 0.1.4, and it matches the rest of the design: every hand-off is a promise with a deadline — wait 4 s for the echo, rebuild the item once with an idempotent id, then fall back to a forced playback request so the result is spoken either way, with every result written to the call log. Silence becomes an event that triggers a fallback, not a state that persists.

## The front model still decides — give it a tool, not a lecture

Early demos had a humiliating failure mode: ask "what's the weather in Shanghai tomorrow, and remind me to bring an umbrella", and the front model would answer from memory — confidently, wrongly, and without dispatching anything. The voice experience collapsed from "an employee" to "a chatbot with opinions". The front model's job is to listen and speak; it has no innate notion that work should be forwarded.

So we exposed `dsh_task(objective)` as an explicit async tool — the existence of a single-purpose tool *is* the delegation policy — and injected a session policy on top: forward everything except pleasantries; clarify before forwarding an under-specified request. The README says it plainly: that policy is a prompt, not a guarantee.

A related trap: **dead tools**. The demo page's `session.update` declared a `get_local_time` function that the relay never implemented. MOSS dutifully called it — and waited forever. On a phone call, silence is the most expensive bug in voice: it manifests as "nothing happens". Fix: tools the relay cannot run are dropped at the boundary. **Every registered tool must be runnable or absent.**

## Reconnect is not hangup

Browsers drop sockets. The first version treated any anomaly as terminal: one malformed frame, one unknown MOSS event — `stop()`, call dead. Reconnecting also had a three-body problem: the relay frees its connection slot only after the old bridge/executor finishes closing (so immediate retries hit 409s), half-open zombie connections held slots forever, and after a plugin reload the relay wasn't running while the page only retried the socket.

The fixes are unglamorous: classify incidents instead of equating them with death (a bad frame is a `relay.notice`, the call continues); keepalive ping every 25 s with takeover after 600 ms without a pong; before reconnecting, the page calls `/speech/call/open` to restart a dead relay and rebind the session; the panel auto-retries with the microphone and `AudioContext` intact. And one honesty rule for the product copy: **a reconnect is a new MOSS session.** DSH tasks keep running in the background — the work survives — but the front model's context for that call is gone. We promise "reconnects automatically, tasks keep running", never "seamless resume".

## Final state must have an authority

Streaming transcripts come from two event paths — `output.transcript.updated` (partial) and `output.transcript.done` (final) — and a late, stale `updated` after `done` used to overwrite the full text with a shorter partial: results visibly cut off mid-sentence. The fix is a small transcript state machine (`transcript-state.js`): text is slotted per run/turn, `done` is authoritative, late or duplicate partials are ignored, with tests for reordering, duplication and cross-turn bleed. The same instinct governs spoken results: they're capped at 2,000 characters, and the cap is stated in Known limits, not hidden. Half the output goes straight into someone's ears; a sentence cut mid-way is worse than no sentence.

## What the seams taught me

Voice front-ends live in hundreds of milliseconds; agents live in minutes. Every bug above was two clocks — or two systems' assumptions about state — failing to line up. Three rules survived:

1. **Ack now, deliver later** — never block the conversation on work.
2. **Tools are policy** — a single-purpose tool delegates better than a paragraph of instructions.
3. **Every promise has a deadline** — including the ones you didn't know you made. Silence is a bug, not a state.

The plugin ships with 59 tests (59/59 passing as of 2026-11-16) and `npm run doctor` / `npm run selftest`, the latter walking the whole non-audio bridge against a mock upstream: attach → policy and tools → `dsh_task` → executor → spoken answer, plus one malformed frame to prove the call survives. Doctor is honest about what it does *not* cover (real audio, microphone permission, mic injection in the desktop shell, real subagent runs, billing) — an "all checks passed" banner is its own kind of lie.

## Take the first call

`npm install dsh-moss-live` (Node ≥ 22.19), point it at a MOSS key (`platform.mosi.cn`, model `moss-live-1.0`), click the phone button. Then interrupt it mid-sentence — that little act of rudeness is the whole point. If something breaks, tell me: [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live). And if you've wired a voice front-end to something long-running, I want to hear where *your* last mile loses sentences — that's the bug class this whole post is about.

Known limits, stated up front: one call at a time; tasks longer than the 120 s tool window get an "on it" ack and a later commentary; results capped at 2,000 characters. And when the text models grow their own ears and mouth, this wrapper should retire — until then, it's a nice place to stand.

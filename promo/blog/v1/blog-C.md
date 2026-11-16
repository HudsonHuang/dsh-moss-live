# Giving DeepSeek Harness ears and a mouth: anatomy of a thin voice wrapper

> - **Target channel**: dev.to / Show HN companion long-read
> - **Estimated read time**: ~7–9 minutes (body ~1,700 words)
> - **Hook (first two sentences)**: I put a phone button next to DeepSeek Harness's composer: you talk, MOSS-Live answers out loud, and you can interrupt it mid-sentence. The wrapper is pure glue between two systems — and almost every bug I hit lived in that glue.
> - **CTA**: `npm install dsh-moss-live`, click the phone button, and tell me what breaks — repo at [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live).
> - **Fact discipline**: numbers below (120 s tool window, 180 s report timeout, 2,000-char result cap, 25 s keepalive) are from the repo's README/CHANGELOG. Do not add measured figures that don't exist.

---

I put a phone button next to DeepSeek Harness's composer: you talk, MOSS-Live answers out loud, and you can interrupt it mid-sentence. The wrapper is pure glue between two systems — and almost every bug I hit lived in that glue.

This post is the architecture and the war stories behind [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) (npm: `dsh-moss-live`), a DeepSeek Harness plugin that wires MOSS-Live's full-duplex voice in front of an agent harness. The pitch is one line: **give the harness ears and a mouth**. The mouth is MOSS-Live's, the brain is DSH's, and between them sits exactly one async tool call.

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

The division of labour is strict: **MOSS owns hearing, speaking and interrupting; DSH owns thinking and doing.** The relay in the middle is deliberately boring — it exists because a browser cannot set an `Authorization` header on a WebSocket, so the key lives in a local relay (`127.0.0.1:17861`) instead of the page. Protocol translation, session policy injection, and the call log come along for the ride.

## Why a thin wrapper on purpose

Two temptations when you put voice in front of an agent: rewrite the audio stack "for control", or grow the glue into a framework. Both are traps.

Capture, VAD, barge-in and playback acknowledgements are exactly MOSS's official demo/SDK (vendored, MIT). They work, they're tested at a scale I can't match, and barge-in alone — stopping speech the instant the user talks — is a latency-sensitive feedback loop that took the upstream team real engineering. Rewriting it would have produced a worse demo in more months.

The glue framework is the same trap from the other side. Anything that isn't strictly "bridge voice to a harness" — history UI, prompt templating, multi-call orchestration — is scope that will rot. So the plugin adds precisely three things: **a relay that holds the key, one async tool, and the subagent runner.** Everything else is upstream. The honest boundary goes in the README, verbatim: *MOSS's voice, not DeepSeek's — the mouth is MOSS-Live, the brain is DSH.*

A thin wrapper also fails in thin, legible ways. Every bug below is a seam bug — two systems disagreeing about time, tools, or state — and every fix is something you can read in one sitting.

## Async tool design: the 120-second problem

MOSS's async tool calls have a 120 s budget. A voice turn is designed for conversation, not job control: asking the harness to "scan this week's PRs and tell me which one to fix first" can easily outlive the window, and then the voice layer is left waiting on a tool result that will never legally arrive.

The fix is **ack-then-commentary**. The tool returns immediately with a short acknowledgement ("on it") so MOSS finishes its sentence and keeps the conversation alive; the real result arrives later as commentary and gets spoken when the subagent finishes. To the user this reads as a competent assistant: it says "got it", keeps chatting, and reports back minutes later — exactly like a human would.

Two hard-won rules fell out of this:

1. **A tool window is not a task window.** Never let the transport's timeout define the product's promises. 120 s is how long MOSS will wait for a tool; how long a task may run before the agent reports back is a separate 180 s policy (`sessionTimeoutMs`).
2. **One promise per system.** We briefly had both a per-task 100 s timer and the 180 s policy racing each other — two components each convinced they owned "when do we report back". Consolidating to a single source (and clearing the timer when a task settles) also fixed a leak: the test suite went from 110 seconds to 2.

The same reasoning produced `dsh_tasks()`: a cheap "what's running / what finished" summary, because in a voice conversation the user's next question is almost always about the previous task.

## The front model still decides — give it a tool, not a lecture

Early demos had a humiliating failure mode: ask "what's the weather in Shanghai tomorrow, and remind me to bring an umbrella", and the front model would answer from memory — confidently, wrongly, and without dispatching anything. The voice experience collapsed from "an employee" to "a chatbot with opinions".

The front model's job is to listen and speak; it has no innate notion that work should be forwarded. Prompting helps, but tool signatures are harder than prose. So we exposed `dsh_task(objective)` as an explicit async tool — the existence of a single-purpose tool *is* the delegation policy — and injected a session policy on top: forward everything except pleasantries; clarify before forwarding an under-specified request. The README says it plainly: that policy is a prompt, not a guarantee.

A related trap: **dead tools**. The demo page's `session.update` declared a `get_local_time` function that the relay never implemented. MOSS dutifully called it — and waited forever. On a text UI this is a stuck spinner; on a phone call it is silence, which reads as "the call is broken". Fix: tools the relay cannot run are dropped at the boundary, and the client ignores function calls it doesn't own. The rule: **every registered tool must be runnable or absent.** An unimplemented tool is the most expensive bug in voice — it manifests as "nothing happens".

## Reconnect is not hangup

Browsers drop sockets. The first version treated any anomaly as a terminal event: one malformed frame, one unknown MOSS event, one illegal client message — `stop()`, call dead. Worse, reconnecting had a three-body problem: the relay only frees its connection slot after the old bridge/executor finishes closing (so immediate retries got 409s), half-open zombie connections held slots forever, and after a plugin reload the relay wasn't running at all while the page only retried the socket. One null dereference on the takeover path made handshakes hang silently — the classic "connected but nothing happens".

The fixes are unglamorous:

- classify incidents, don't equate them with death — a bad frame is a `relay.notice`, the call continues;
- keepalive ping to the upstream every 25 s; a peer that misses a pong for 600 ms gets its socket taken over;
- before reconnecting, the page calls `/speech/call/open` to restart a dead relay and rebind the session;
- the panel auto-retries the drop, keeping the microphone and `AudioContext` intact.

And one honesty rule for the product copy: **a reconnect is a new MOSS session.** DSH tasks keep running in the background — the work survives — but the front model's context for that call is gone. So we promise "reconnects automatically, tasks keep running", never "seamless resume".

## Final state must have an authority

Streaming transcripts are written by two event paths: `output.transcript.updated` (partial) and `output.transcript.done` (final). A late, stale `updated` after `done` used to overwrite the full text with a shorter partial — results visibly cut off mid-sentence. We added a small transcript state machine (`transcript-state.js`): text is slotted per run/turn, `done` is authoritative, late or duplicate partials are ignored, with tests for reordering, duplication and cross-turn bleed.

The same instinct applies to results flowing back to the voice layer: they're capped at 2,000 characters. That cap is not hidden — it's in Known limits. In a voice product half the output goes straight into someone's ears; a sentence cut mid-way is worse than no sentence.

## What the seams taught me

Voice front-ends live in hundreds of milliseconds; agents live in minutes. Every bug above was the two clocks failing to line up: tool windows vs. task time, two competing timers, an infinite wait on a dead tool, reconnect semantics, streaming finality. Three rules survived:

1. **Ack now, deliver later** — never block the conversation on work.
2. **Tools are policy** — a single-purpose tool delegates better than a paragraph of instructions.
3. **Classify incidents** — a bad frame is not a hangup; a reconnect is not a resume.

The plugin ships with 35 tests and `npm run doctor` / `npm run selftest`, the latter walking the whole non-audio bridge against a mock upstream: attach → policy and tools → `dsh_task` → executor → spoken answer, plus one malformed frame to prove the call survives. Doctor is honest about what it does *not* cover (real audio, microphone permission, real subagent runs, billing) — an "all checks passed" banner is its own kind of lie.

If you want to try it: `npm install dsh-moss-live`, point it at a MOSS key (`platform.mosi.cn`, model `moss-live-1.0`), click the phone button. Then interrupt it mid-sentence. That little act of rudeness is the whole point.

Known limits, stated up front: one call at a time; tasks longer than the 120 s tool window get an "on it" ack and a later commentary; results capped at 2,000 characters. And when the text models grow their own ears and mouth, this wrapper should retire — until then, it's a nice place to stand.

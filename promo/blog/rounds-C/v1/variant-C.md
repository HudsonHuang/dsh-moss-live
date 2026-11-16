# Variant C — postmortem-first hook, case-study tone

> Variant dimension: **opening hook = postmortem-first** (the 9→2 delivery ledger); spine = delivery guarantees; tone: case study ("observed / root cause / changed / learned"); architecture compressed into background.

---

**9 tasks, 2 spoken results: what a lost voice taught us about delivery guarantees**

A one-line summary of our early logs: **9 tasks finished, and only 2 results were ever spoken back.** The subagents did the work — files edited, PRs scanned, answers composed. The phone said nothing. This is the postmortem of that gap, and the anatomy of the system it happened in: [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) (npm: `dsh-moss-live`), a DeepSeek Harness plugin that gives the harness **ears and a mouth** — MOSS-Live for hearing, speaking and barge-in; DSH for thinking and doing; exactly one async tool call, `dsh_task(objective)`, in between.

The wrapper is pure glue between two systems — and almost every bug we hit lived in that glue. The lost-results bug is the most instructive, so let's use it as the spine and let the architecture hang off it.

## The system under the microscope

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
│  DSH main agent               │  spawns/forks subagents; results
│  + Subagents                  │  return as text, capped at 2,000 chars
└───────────────────────────────┘
               │
               ▼  result → tool echo → MOSS speaks
```

**MOSS owns hearing, speaking and interrupting; DSH owns thinking and doing.** The relay exists because a browser cannot set an `Authorization` header on a WebSocket, so the key lives locally (`127.0.0.1:17861`). Capture, VAD, barge-in and playback acks are MOSS's official demo/SDK (vendored, MIT) — we add a relay, one tool, and the subagent runner, and nothing else. Thin on purpose: glue that grows into a framework rots.

## Observed: work done, voice silent

The failure never showed in a live demo. It showed in the call log: task dispatched, subagent finished, result written — and no spoken reply. Roughly half the results in that stretch went missing. On a text UI a stale spinner is annoying; on a phone call, silence reads as "the call is broken". That asymmetry is the whole case study: **a voice UI owes the user a sentence, so a missing result is a product failure, not a log line.**

## Root cause: an echo path without a deadline

The result's last mile runs through MOSS's tool-echo path (`deliverToolResult` and friends) — the mechanism that hands a tool result back to the front model so it can speak it. That path had **no timeout fallback**. If a result frame didn't arrive, or arrived and wasn't consumed, nothing retried, nothing timed out, nothing complained. The voice layer simply never heard the answer.

Silence, it turns out, is the most expensive failure mode in voice: it leaves no error to read aloud, nothing for the user to retry, nothing in the UI. We only caught it because the call log kept the receipts — the log is a first-class feature for exactly this reason.

## Changed: treat every hand-off as a promise with a deadline

The fix (in progress) is not a patch on `deliverToolResult`; it's a policy: **every hand-off between the layers is a promise with a deadline, and silence itself becomes an event that triggers a fallback.** If the echo doesn't land in time, the system says something — a retry, a partial report, an honest "I finished but couldn't read it back" — instead of nothing. The same instinct already governs the rest of the design:

- **Ack-then-commentary.** MOSS's async tool calls have a 120 s budget, far shorter than "scan this week's PRs". So the tool returns immediately with "on it", and the real result arrives later as commentary. The conversation never blocks on work.
- **One promise per system.** We briefly had a per-task 100 s timer racing the 180 s report policy (`sessionTimeoutMs`) — two components each convinced they owned "when do we report back". Consolidating to one source fixed the race and a leak: the test suite went from 110 seconds to 2.
- **`dsh_tasks()`** — a cheap "what's running / what finished" summary, because the next voice question is almost always about the previous task.

**Rule: a tool window is not a task window** (120 s vs. 180 s — separate promises), and **one promise per system**. Half of the delivery bug was a missing deadline; the other half of the class of bug is two deadlines fighting.

## The same shape, three more times

Once you look for "a promise without an authority", the other bugs line up:

**The front model answering instead of dispatching.** Ask "what's the weather in Shanghai tomorrow, and remind me to bring an umbrella", and MOSS answered from memory — confidently, wrongly, no work dispatched. The front model has no innate notion of delegation. Fix: a single-purpose tool `dsh_task(objective)` *is* the delegation policy, plus an injected session policy (forward everything except pleasantries; clarify first) — documented as a prompt, not a guarantee.

**Dead tools.** The demo page's `session.update` declared `get_local_time`; the relay never implemented it. MOSS called it and waited forever — silence again. Fix: unimplemented tools are dropped at the boundary. **Every registered tool must be runnable or absent.**

**Reconnect is not hangup.** The first version treated any anomaly as terminal — one malformed frame and the call died; reconnects hit 409s because the relay frees its slot only after the old bridge closes, and one null dereference on the takeover path made handshakes hang silently. Fixes: classify incidents (a bad frame is a `relay.notice`), keepalive ping every 25 s with takeover after 600 ms without a pong, `/speech/call/open` to restart a dead relay before reconnecting, auto-retry with the microphone intact. And the honesty rule for the copy: **a reconnect is a new MOSS session** — DSH tasks keep running, but the front model's context is gone. "Reconnects automatically, tasks keep running", never "seamless resume".

**Streaming finality.** A late `output.transcript.updated` could overwrite a finished `output.transcript.done` — results cut off mid-sentence. Fix: a transcript state machine (`transcript-state.js`) where `done` is authoritative, late partials ignored, tested for reordering and cross-turn bleed.

## Learned: voice makes delivery guarantees visible

Text products can hide behind spinners. Voice products put every failure in someone's ears, which forces the delivery question into the open: did the work finish, did the result travel, did the sentence land? Our answers now are explicit — ack-then-commentary, one promise per system, deadlines on hand-offs (the last one in progress), a 2,000-char cap on spoken results stated in Known limits, and a call log that keeps receipts.

The plugin ships with 35 tests and `npm run doctor` / `npm run selftest` — the latter walks the whole non-audio bridge against a mock upstream: attach → policy and tools → `dsh_task` → executor → spoken answer, plus one malformed frame to prove the call survives. Doctor is honest about what it does *not* cover: real audio, microphone permission, real subagent runs, billing.

## Try it (and break it)

`npm install dsh-moss-live`, point it at a MOSS key (`platform.mosi.cn`, model `moss-live-1.0`), click the phone button, and tell me what breaks — repo at [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live). Known limits up front: one call at a time; tasks longer than the 120 s tool window get an "on it" ack and a later commentary; results capped at 2,000 characters. If you've ever shipped a voice UI, I'd especially like to hear how you handle the last mile — that's where our sentences went to die.

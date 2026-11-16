# Variant B — architecture-first hook, engineering-blog tone

> Variant dimension: **opening hook = architecture-first** ("one tool call is the entire integration"); depth distributed evenly across the three layers; tone: engineering blog.

---

**One async tool call: giving DeepSeek Harness ears and a mouth**

The entire integration between a full-duplex voice model and an agent harness is one async tool call: `dsh_task(objective)`. No shared memory, no custom RPC layer, no audio pipeline of my own. That constraint is the design, and this post is about what it bought us — and where it bit us.

The product is [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) (npm: `dsh-moss-live`), a DeepSeek Harness plugin. The pitch is one line: **give the harness ears and a mouth.** MOSS-Live listens, speaks and handles barge-in; DSH thinks and does the work; one tool call hands the work over and brings the answer back as speech. Phone button, call panel, done.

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

The division of labour is strict: **MOSS owns hearing, speaking and interrupting; DSH owns thinking and doing.** Let's walk each layer and the seams between them.

## Layer 1: the mouth and ears are not ours

Capture, VAD, barge-in and playback acknowledgements are exactly MOSS's official demo/SDK (vendored, MIT). They work, they're tested at a scale I can't match, and barge-in alone — stopping speech the instant the user talks — is a latency-sensitive feedback loop that took the upstream team real engineering. There is a temptation to rewrite the audio stack "for control"; resist it. You would produce a worse demo in more months.

The honest boundary goes in the README, verbatim: *MOSS's voice, not DeepSeek's — the mouth is MOSS-Live, the brain is DSH.* And a note on product scope: live conversation is this plugin's job; offline files and precision editing belong to a different tool entirely (at most one sentence, elsewhere).

## Layer 2: the relay exists because browsers can't keep secrets

A browser cannot set an `Authorization` header on a WebSocket. That single platform fact is why there is a plugin at all: the API key lives in a local relay (`127.0.0.1:17861`), not in the page. The relay translates the protocol, injects session policy, and keeps the call log. It is deliberately boring.

Boring, but not optional — and the seam is where the bugs live. The plugin adds precisely three things: **a relay that holds the key, one async tool, and the subagent runner.** Anything beyond "bridge voice to a harness" — history UI, prompt templating, multi-call orchestration — is scope that will rot. A thin wrapper fails in thin, legible ways: every bug below is a seam bug, and every fix is readable in one sitting.

## Layer 3: one tool call, and the policy it carries

MOSS's async tool calls have a 120 s budget. A voice turn is designed for conversation, not job control: "scan this week's PRs and tell me which one to fix first" can easily outlive the window, and then the voice layer is left waiting on a tool result that will never legally arrive.

The fix is **ack-then-commentary**. The tool returns immediately with a short acknowledgement ("on it") so MOSS finishes its sentence and keeps the conversation alive; the real result arrives later as commentary and gets spoken when the subagent finishes. To the user this reads as a competent assistant: it says "got it", keeps chatting, and reports back minutes later.

Two hard-won rules fell out of this:

1. **A tool window is not a task window.** 120 s is how long MOSS will wait for a tool; how long a task may run before the agent reports back is a separate 180 s policy (`sessionTimeoutMs`). Never let the transport's timeout define the product's promises.
2. **One promise per system.** We briefly had both a per-task 100 s timer and the 180 s policy racing each other — two components each convinced they owned "when do we report back". Consolidating to a single source (and clearing the timer when a task settles) also fixed a leak: the test suite went from 110 seconds to 2.

The same reasoning produced `dsh_tasks()`: a cheap "what's running / what finished" summary, because in a voice conversation the user's next question is almost always about the previous task.

## The front model still decides — give it a tool, not a lecture

Early demos had a humiliating failure mode: ask "what's the weather in Shanghai tomorrow, and remind me to bring an umbrella", and the front model would answer from memory — confidently, wrongly, and without dispatching anything. The voice experience collapsed from "an employee" to "a chatbot with opinions".

The front model's job is to listen and speak; it has no innate notion that work should be forwarded. Prompting helps, but tool signatures are harder than prose. So we exposed `dsh_task(objective)` as an explicit async tool — the existence of a single-purpose tool *is* the delegation policy — and injected a session policy on top: forward everything except pleasantries; clarify before forwarding an under-specified request. The README says it plainly: that policy is a prompt, not a guarantee.

A related trap: **dead tools**. The demo page's `session.update` declared a `get_local_time` function that the relay never implemented. MOSS dutifully called it — and waited forever. On a text UI this is a stuck spinner; on a phone call it is silence, which reads as "the call is broken". Fix: tools the relay cannot run are dropped at the boundary, and the client ignores function calls it doesn't own. **Every registered tool must be runnable or absent.**

## When the seam loses your sentence

Tool calls return through MOSS's echo path (`deliverToolResult` and friends), and early on that path had no timeout fallback. Real logs: **9 tasks, 2 spoken results.** The subagents did the work; the voice layer never heard the answer. When a result frame didn't arrive or wasn't consumed, nothing retried, nothing timed out, nothing complained — and on a phone call, silence reads as "the call is broken".

We hit this in the logs, not in the demo, which is exactly why delivery guarantees matter: a text UI can leave a stale spinner; a voice UI owes the user a sentence. The fix (in progress) is the same shape as the rest of the design — every hand-off is a promise with a deadline, and silence itself becomes an event that triggers a fallback.

## Reconnect is not hangup

Browsers drop sockets. The first version treated any anomaly as terminal: one malformed frame, one unknown MOSS event — `stop()`, call dead. Worse, reconnecting had a three-body problem: the relay frees its connection slot only after the old bridge/executor finishes closing (so immediate retries hit 409s), half-open zombie connections held slots forever, and after a plugin reload the relay wasn't running at all while the page only retried the socket.

The fixes are unglamorous: classify incidents instead of equating them with death (a bad frame is a `relay.notice`, the call continues); keepalive ping every 25 s with takeover after 600 ms without a pong; before reconnecting, the page calls `/speech/call/open` to restart a dead relay and rebind the session; the panel auto-retries with the microphone and `AudioContext` intact.

And one honesty rule: **a reconnect is a new MOSS session.** DSH tasks keep running in the background — the work survives — but the front model's context for that call is gone. We promise "reconnects automatically, tasks keep running", never "seamless resume".

## Final state must have an authority

Streaming transcripts are written by two event paths: `output.transcript.updated` (partial) and `output.transcript.done` (final). A late, stale `updated` after `done` used to overwrite the full text with a shorter partial — results visibly cut off mid-sentence. We added a small transcript state machine (`transcript-state.js`): `done` is authoritative, late or duplicate partials are ignored, with tests for reordering, duplication and cross-turn bleed. The same instinct applies to results flowing back to the voice layer: they're capped at 2,000 characters, and the cap is stated in Known limits. Half the output goes straight into someone's ears; a sentence cut mid-way is worse than no sentence.

## What the seams taught me

Voice front-ends live in hundreds of milliseconds; agents live in minutes. Every bug above was two clocks — or two systems' assumptions about state — failing to line up. Three rules survived:

1. **Ack now, deliver later** — never block the conversation on work.
2. **Tools are policy** — a single-purpose tool delegates better than a paragraph of instructions.
3. **Classify incidents** — a bad frame is not a hangup; a reconnect is not a resume; a silence is not a state.

The plugin ships with 35 tests and `npm run doctor` / `npm run selftest`, the latter walking the whole non-audio bridge against a mock upstream: attach → policy and tools → `dsh_task` → executor → spoken answer, plus one malformed frame to prove the call survives. Doctor is honest about what it does *not* cover (real audio, microphone permission, real subagent runs, billing).

If you want to try it: `npm install dsh-moss-live`, point it at a MOSS key (`platform.mosi.cn`, model `moss-live-1.0`), click the phone button, and tell me what breaks — repo at [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live). Then interrupt it mid-sentence. That little act of rudeness is the whole point.

Known limits, stated up front: one call at a time; tasks longer than the 120 s tool window get an "on it" ack and a later commentary; results capped at 2,000 characters. And when the text models grow their own ears and mouth, this wrapper should retire — until then, it's a nice place to stand.

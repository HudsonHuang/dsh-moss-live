# Variant D — demo-first hook, essay tone

> Variant dimension: **opening hook = demo-first** (the experience of interrupting the machine mid-sentence); depth weighted toward the thin-wrapper philosophy and the felt experience of voice; tone: essay / reflective.

---

**You can interrupt it mid-sentence — and that changed everything about the design**

The first time I talked to my coding harness and it talked back, I did the rude thing: I interrupted it mid-sentence. It stopped, listened, and pivoted. No push-to-talk, no "sorry, I didn't catch that" — just a conversation, with a machine that had been quietly reading my repository all along.

That's [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) (npm: `dsh-moss-live`), a DeepSeek Harness plugin. The pitch is one line: **give the harness ears and a mouth.** The mouth is MOSS-Live's, the brain is DSH's — *MOSS's voice, not DeepSeek's*, as the README says plainly. Between them sits exactly one async tool call, `dsh_task(objective)`. This post is about why that boundary is so thin, and what a voice front-end teaches you about agents that a text window never will.

## A phone button, and two clocks

You click a phone button next to the composer, a call panel opens, and you speak. MOSS-Live handles listening, speaking and barge-in (full duplex — it hears you while it talks); when there's real work to do, one tool call hands it to the DSH main agent, which spawns subagents with the full tool belt — files, shell, web — and the result comes back as a spoken sentence.

```
   you speak ──▶ MOSS-Live (listening, speaking, barge-in)
                    │  dsh_task(objective)     ← one async tool call
                    ▼
                Relay (127.0.0.1:17861)       ← holds the API key
                    │  sessionController.prompt
                    ▼
                DSH main agent ──▶ Subagents
                    │
                    ▼  final text (capped at 2,000 chars)
                MOSS speaks the result
```

Why a relay at all? Because a browser cannot set an `Authorization` header on a WebSocket — so the key lives in a local relay instead of the page. A whole layer of architecture, born from one platform quirk. Protocol translation and the call log came along for the ride.

The deeper lesson arrived on day one: **voice front-ends live in hundreds of milliseconds; agents live in minutes.** Everything hard about this project is those two clocks failing to line up.

## The virtue of a thin wrapper

When you put voice in front of an agent, two temptations appear: rewrite the audio stack "for control", or grow the glue into a framework. Both are traps.

Capture, VAD, barge-in and playback acknowledgements are exactly MOSS's official demo/SDK (vendored, MIT). They work, they're tested at a scale I can't match, and barge-in alone — that magic trick of stopping speech the instant you talk — is a latency-sensitive feedback loop that took the upstream team real engineering. Rewriting it would have produced a worse demo in more months.

And glue that grows into a framework rots. History UI, prompt templating, multi-call orchestration — none of it is "bridge voice to a harness". So the plugin adds precisely three things: **a relay that holds the key, one async tool, and the subagent runner.** Everything else is upstream.

A thin wrapper also fails in thin, legible ways. Every bug I hit is a seam bug — two systems disagreeing about time, tools, or state — and every fix fits in one sitting. That's the real argument for thinness: not purity, but debuggability.

## When the two clocks collide

MOSS's async tool calls have a 120 s budget. Ask it to "scan this week's PRs and tell me which one to fix first" and the task will outlive the window — the voice layer is left waiting for a result that will never legally arrive. The fix is **ack-then-commentary**: the tool immediately says "on it", MOSS finishes its sentence, and the real result arrives later as commentary, spoken when the subagent is done. It reads exactly like a competent human assistant: *got it — I'll report back.*

Two rules fell out of this. **A tool window is not a task window**: 120 s is how long MOSS waits for a tool; how long a task may run before we report back is a separate 180 s policy (`sessionTimeoutMs`). And **one promise per system**: we briefly had a per-task 100 s timer racing the 180 s policy, two components each convinced they owned "when do we report back". One source of truth (and clearing the timer when a task settles) also fixed a leak — the test suite went from 110 seconds to 2.

The same instinct produced `dsh_tasks()` — "what's running / what finished" — because in a voice conversation your next question is almost always about the previous task.

## The silence bugs

Voice has one failure mode that text never has: silence. Not an error message, not a spinner — nothing. And silence reads as "the call is broken".

We hit it three ways. **The front model answering from memory** — ask about Shanghai's weather and a reminder, and MOSS confidently says "sunny to cloudy" from its own imagination, dispatching nothing. It has no innate notion that work should be forwarded. The fix is a single-purpose tool: `dsh_task(objective)` *is* the delegation policy, plus a session policy (forward everything but pleasantries; clarify first) — a prompt, not a guarantee, as the README admits.

**A dead tool.** The demo page declared a `get_local_time` function that the relay never implemented. MOSS called it — and waited forever. On a text UI that's a stuck spinner; on a call, it's silence. Now unimplemented tools are dropped at the boundary: **every registered tool must be runnable or absent.**

**And the one I'm least proud of.** In one early stretch of real use, 9 tasks finished and only 2 results were ever spoken back. The work was fine; the last mile wasn't — the result travels back through MOSS's tool-echo (`deliverToolResult`), and that path had no timeout fallback. A result that didn't arrive was simply never missed by the software — only by me, sitting in silence. The fix is in progress, and its shape is the project's whole philosophy: every hand-off is a promise with a deadline, and silence becomes an event, not a state.

## Disconnecting is not hanging up

Browsers drop sockets. The first version treated any anomaly as death — one malformed frame and the call was gone; reconnects hit 409s and half-open zombies; after a plugin reload the relay wasn't even running while the page retried the socket. The fixes are unglamorous: classify incidents (a bad frame is a `relay.notice`, the call continues), ping every 25 s and take over a peer that misses a pong for 600 ms, call `/speech/call/open` to restart a dead relay, auto-retry with the microphone intact.

And one honest sentence for the product copy: **a reconnect is a new MOSS session.** Your tasks keep running in the background — the work survives — but that call's context is gone. "Reconnects automatically, tasks keep running", never "seamless resume". A voice product that lies about this will be caught in the first dropped call.

## What talking to it taught me

Text lets you be sloppy about promises. Voice puts every promise in someone's ears: the acknowledgement, the report-back, the interrupted sentence. Three rules survived: **ack now, deliver later; tools are policy; classify incidents** — a bad frame is not a hangup, a reconnect is not a resume, and silence is never an acceptable state.

The plugin ships with 35 tests and `npm run doctor` / `npm run selftest` (which walks the whole non-audio bridge against a mock upstream). Doctor is honest about what it doesn't cover — real audio, microphone permission, real subagent runs, billing — because an "all checks passed" banner is its own kind of lie.

Come try it: `npm install dsh-moss-live`, point it at a MOSS key (`platform.mosi.cn`, model `moss-live-1.0`), and click the phone button. Known limits up front: one call at a time; tasks longer than the 120 s tool window get an "on it" and a later report; spoken results are capped at 2,000 characters. Then interrupt it mid-sentence. If it stops and listens, you'll feel it too — the strange, ordinary magic of a machine with ears and a mouth, and a whole harness of work behind its voice. Tell me what breaks: [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live).

And one day the text models will grow their own ears and mouth, and this wrapper should retire. Until then, it's a nice place to stand.

# dsh-moss-live

[中文](README.md) | **English**

**Full-duplex voice for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).**

**In any conversation, click the phone button and use the harness without touching
the keyboard.** A request is routed by what it needs: the front voice agent listens,
speaks and yields to interruptions; the conversation's own bot — which has that
section's history — answers simple things itself and decides how the rest should run;
anything that needs real work goes to a subagent. You talk, it works, the answer comes
back as speech.

## Requirements

**A MOSS API key is required** — this plugin is a thin front end; listening, speech and
interruptions are MOSS-Live's. Without a key nothing can connect.

1. Register / sign in at **<https://platform.moss.cn>** (the MOSS console), then create an
   API key there. The API reference lives at
   <https://platform.moss.cn/docs/reference/moss-live>.
2. Billing is pay-as-you-go: the console sells credit packs (积分), and a call is charged
   per usage. When the balance runs out the handshake returns **HTTP 402**
   (`billing_error` / `insufficient_credits`) — recharge or switch to a key with credits.
3. Put the key in `.moss-api-key` (one line, mode 600), in the plugin's `apiKey` config,
   or in `MOSS_API_KEY`.

## Which one do you need?

- **Live conversation — speak, interrupt, get an answer out loud** → this plugin.
- **Already-recorded audio/video — precise timestamps, beat-synced cuts, event
  boundaries, word-level timing** → [agent-ear](https://github.com/HudsonHuang/agent-ear),
  an offline audio/video skill.

The difference is what you get: real-time gives you something that can answer back;
offline gives you something that cuts precisely. They are complementary — this
plugin does not transcribe files, and agent-ear does not run a live call.

![Call panel](docs/panel.png)

```
you speak ──► front voice agent (MOSS-Live: listen / speak / barge-in)
                 │  dsh_task(objective, urgent?)   ← text only
                 ▼
           this conversation's own bot (has the section history;
           answers, clarifies, or delegates)
                 │  subagent(s), with the effort the task needs
                 ▼
           the answer, spoken back
```

The wrapper is thin on purpose. Capture, playback, barge-in and playback
acknowledgements are MOSS's own browser demo; the harness only adds a local relay that
holds the API key, the tools, the routing to the conversation's own agent, and the call
records.

## How it works

| Layer | Owns | Talks to the next layer with |
|---|---|---|
| MOSS-Live (front) | listening, speaking, interruptions | one async tool call |
| Relay (this plugin) | API key, protocol translation, call log | `sessionController.prompt` + subagents |
| DSH main agent | clarification, planning, scheduling | child agents |
| Subagents | the actual work | final text |

Two tools are registered on each call session:

- `dsh_task(objective)` — forward one request; the agent decides how to execute it.
- `dsh_tasks()` — summarize what is running and what finished.

While a task runs the user keeps talking; results are spoken as they land. A task
that outlives MOSS's 120 s tool window gets an immediate "on it" and its result is
delivered later as commentary.

## Install

Requirements: DeepSeek Harness with a MOSS API key (from the MOSS console at
`platform.mosi.cn`, model `moss-live-1.0`), Node.js ≥ 22.19.

### From npm

The package is on npm as **`dsh-moss-live`**:

```bash
npm install dsh-moss-live
```

Then install it as a bundle in your DSH profile, using the absolute path:

```text
plugin_manager action=install_bundle target=/absolute/path/to/node_modules/dsh-moss-live
```

### From the plugin market

```bash
dsh plugin --profile web add dshmarket
```

Then install `dsh-moss-live` from the market.

### From a git clone

```bash
git clone https://github.com/HudsonHuang/dsh-moss-live.git
cd dsh-moss-live
npm ci            # required — see the note below
```

Then register that directory as a bundle:

```text
plugin_manager action=install_bundle target=/absolute/path/to/dsh-moss-live
```

`install_bundle` **links** a local directory into the profile (`pnpm link:`); it
does not install that directory's dependencies. The plugin's runtime imports
`ws` and `@mossai/mosslive` at load, so a clone without `npm ci` is recorded as
installed and then fails on first use; the panel names the missing package, and
`npm run doctor` prints the exact command.

Finally reload the plugin row if needed, refresh the DSH page, and click the phone
button next to the composer.

Put your MOSS key in one of these places:

1. `.moss-api-key` in the plugin directory (one line, mode 600), or
2. the `apiKey` field of the plugin config, or
3. the `MOSS_API_KEY` environment variable.

## Verify before the first call

Run it from the plugin directory (the clone, or `node_modules/dsh-moss-live` after
`npm install`):

```bash
npm run doctor
```

It checks the Node version, required files, `ws`/`@mossai/mosslive` resolution,
the vendored relay's module load, the relay port (default `127.0.0.1:17861`) and
the key. It then **walks the bridge once**: the real relay is started against a
local stand-in for MOSS (`lib/mock-moss.mjs`), and the run asserts attach, the
session policy and tools, a `dsh_task` round trip through the executor, the
spoken answer coming back, and that a malformed frame does not end the call.
Finally, unless `--offline`, it opens one real MOSS WebSocket handshake plus
`attach_session` (an empty session, no audio).

The bridge walk needs no key, network or quota, so it also runs on its own:

```bash
npm run selftest
```

`doctor` exits non-zero on failure and prints the fix. A pass covers only the
checks printed as `[ok]`: it does **not** test real audio, microphone
permission, the real subagent run, the desktop shell's iframe microphone
injection, or billing/quotas. Those are printed as not covered, and `--offline`
explicitly says the key and reachability were not verified. There is no blanket
"all checks passed" line.

If the key exists only in the plugin's `apiKey` config, the CLI cannot read it;
pass `--key-file <path>` or set `MOSS_API_KEY` for the handshake check.

## Configuration

| Field | Default | Meaning |
|---|---|---|
| `apiKey` | — | MOSS API key (overrides the file/env) |
| `keyFile` | `.moss-api-key` | Key file, relative to the plugin directory |
| `listen` | `127.0.0.1:17861` | Local relay address |
| `mossUrl` | `wss://api.mosi.cn/v1/realtime` | Upstream endpoint |
| `model` | `moss-live-1.0` | Realtime model |
| `sessionTimeoutMs` | `180000` | How long a task may take before the agent reports back |
| `callsDir` | `~/.dsh/moss-live/calls` | Where call records are written (absolute, or relative to the plugin) |
| `subagentProviders` | `['spawn', 'fork']` | Provider names probed in order for voice tasks; the first registered one is used |

## Calls are recorded

Every call writes two files into `callsDir` (default `~/.dsh/moss-live/calls`):
`YYYYMMDD-HHMMSS.md` for reading and `YYYYMMDD-HHMMSS.json` for the history view.
An append-only `.raw/YYYY-MM-DD.jsonl` keeps the raw stream. Nothing leaves the
machine.

The conversation receives one line with the markdown path. The panel shows the
same records: the small clock next to the phone button opens **通话记录**, and
the clock in the panel header switches between a live call and the list. A
record shows the two sides of the conversation plus the tasks that were
dispatched and their results. Browsing history during a call keeps the call
alive (the call page is hidden, not unloaded) and shows a "通话进行中" banner
back to it. Markdown written by older versions is migrated once, so upgrading
does not empty the list.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `ERR_MODULE_NOT_FOUND: Cannot find package 'ws'` | You installed from a clone without `npm ci`. Run it in the plugin directory and reload the plugin. `npm run doctor` reports this as well. |
| Panel says MOSS rejected the key (HTTP 401/403) | Set the key in plugin config `apiKey`, `MOSS_API_KEY`, or `.moss-api-key` (one line), then start the call again. |
| Panel says it cannot reach MOSS | Check network/proxy and `mossUrl` (default `wss://api.mosi.cn/v1/realtime`); run `npm run doctor`. |
| `EADDRINUSE` / port 17861 is busy | Change the plugin's `listen` to `127.0.0.1:17862`; or find the owner with `lsof -nP -iTCP:17861 -sTCP:LISTEN` (macOS/Linux) or `netstat -ano | findstr :17861` (Windows) and stop it. |
| `PUBLIC_WSS_URL_REQUIRED` | `mossUrl` must be `wss://` (loopback `ws://` only for development), with no credentials, query or hash. |
| `API_KEY_REQUIRED` | The key is empty or contains a newline; write exactly one line. |
| 0.1.3 及更早版本升级后 `session_search` 报「session history storage is unavailable」 | 旧版本写坏过会话日志（消息缺 id）。运行 `npm run repair-sessions` 先看报告，确认后加 `--apply` 修复（会留 `.bak`）。详见下方。 |
| 通话记录是空的 | Records are written when a call ends. Check `callsDir` in the plugin config; the panel's list and `POST /speech/calls` read the same directory. |

## Repairing logs corrupted by 0.1.3

0.1.3 and earlier appended the "call record saved" bubble without a `message.id`.
DSH accepts that write but rejects the event on restore, so that session is
reported as corrupt — and one corrupt log makes the profile's session-search
index fail with "session history storage is unavailable". Upgrading stops new
damage; this command repairs what is already written:

```bash
npm run repair-sessions              # report only
npm run repair-sessions -- --apply   # rewrite, one .bak per changed file
```

Close DSH before `--apply`. The command only touches message events that lack an
id; anything else it cannot decode is reported and left alone.

## Interrupting and urgent instructions

Speaking over the assistant stops the voice, with three layers: the local level
detector stops playback as soon as you talk (~120 ms of sustained speech), the
page also honours `response.interrupted` on its own, and a task result is never
requested while the assistant is still talking. The person speaking wins over
the sentence being read.

When you explicitly ask for something *now* ("立刻发布", "马上停"), the front
model marks the forwarded task urgent. The main agent's current turn is
cancelled (queued requests are kept, by contract), so the already-queued work
runs in order and this instruction is delivered right behind it, verbatim — not
as a special stop command.

## Known limits

- **Doctor is not an audio test.** It walks the whole non-audio bridge and one real
  handshake, but it does not send audio, exercise the microphone, run a real
  subagent or check billing.
- **One call at a time** — the demo relay is single-session by design.
- **Reconnect is a new MOSS session.** If the socket drops mid-call, the page
  calls `/speech/call/open` again (which restarts a relay that was reloaded or
  crashed) and retries the socket up to three times; the relay's keepalive
  notices a dead upstream, and a reconnecting page takes over a socket whose
  peer no longer answers pings. DSH tasks keep running, but the front model's
  own context for that call is gone.
- **Microphone permission lives in the parent page.** The desktop shell's
  `dsh-app://` origin is not a secure context, so the harness page captures audio and
  hands the stream to the call page. In a plain browser the call page can capture on
  its own.
- **The front model still decides.** It is instructed to forward everything except
  pleasantries, and to clarify before forwarding an under-specified request, but that
  is a prompt, not a guarantee.
- **Results are capped at 2000 characters** on the way back to the voice layer.
- **MOSS's voice, not DeepSeek's** — the mouth is MOSS-Live, the brain is DSH.

## Layout

```
index.js              Host half: relay lifecycle, session policy, delegation → subagents,
                      call records and the /speech/calls endpoint
client.js             Client half: the phone button, the call panel and the history view
lib/call-store.mjs    Call records: markdown + json, legacy migration, id validation
lib/mock-moss.mjs     Stand-in for api.mosi.cn, used by the tests and the selftest
lib/wiring-check.mjs  The offline bridge walk shared by doctor and selftest
bin/doctor.mjs        Environment checks + bridge walk + optional real handshake
bin/selftest.mjs      Just the bridge walk
vendor/runtime/       MOSS browser demo relay (MIT), with the wrapper changes below
vendor/web/           MOSS demo front end + a purpose-built compact call page
test/                 Relay behaviour, call store, error messages
```

Wrapper changes inside `vendor/` (everything else is upstream):

1. `runtime/server.mjs` — session policy + tools injected after `session_attached`,
   `dsh_task`/`dsh_tasks` handling, delegation to `run()`, per-call log, pinned token,
   harness origin allowed; failed MOSS handshakes are classified (auth vs network)
   and sent to the page as `relay.error` before the socket is closed. A frame-level
   problem is reported as a recoverable `relay.notice` instead of ending the call;
   cancel is scoped to the cancelled call; page-supplied tools the relay cannot run
   are dropped; a keepalive ping notices a dead upstream; the long-task timer is
   cleared when the task settles.
2. `web/js/mic.js` — prefer a stream injected by the parent page.
3. `web/js/client-demo.js` — keep the query string, report real errors, relay override.
   `web/js/public-session.js` ignores function calls it does not own instead of
   throwing on them.
4. `web/product/embed.html`, `web/js/embed-app.js`, `web/product/embed.css` — the
   compact panel UI (new, not upstream); `embed-app.js` shows the relay's actionable
   error and the microphone guidance instead of a generic disconnect message, shows
   recoverable notices, and reconnects twice on its own when the socket drops.

## Credits

Built on [`@mossai/mosslive`](https://www.npmjs.com/package/@mossai/mosslive) 0.1.0 and
its `examples/browser-demo` (MIT — see `vendor/LICENSE`). MOSS-Live is a product of
MOSS / OpenMOSS. DeepSeek Harness is a DeepSeek project. This repository is an
independent integration, not affiliated with either.

## License

MIT — see [LICENSE](LICENSE).

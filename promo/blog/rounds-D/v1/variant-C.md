# v1 变体 C —— 「反差梗钩」（我给 DeepSeek 打了个电话）

> **钩子策略**：用一句自带画面感和荒诞感的梗开场——「我给 DeepSeek 打了个电话」。反差在于：那个只会打字的 DeepSeek Harness，居然能"打电话"了；再马上拆穿（声音是 MOSS 的、活是 DSH 干的），梗不白玩、产品落地。
> **口径纪律**：嘴是 MOSS-Live（听 + 说 + 打断），脑子是 DSH（想 + 做），中间一次 `dsh_task(objective)`；不写「DeepSeek 的声音」、不写「重写了音频栈」。
> **数字红线**：只用 120s 工具窗口、100s 任务定时器（已修）、180s 回报时限、2000 字回传上限、25s keepalive、600ms pong、35 项测试、端口 17861、Node ≥ 22.19、9 任务丢 7 声音。
> **CTA（全渠道统一）**：github.com/HudsonHuang/dsh-moss-live + `npm install dsh-moss-live`（小红书除外——禁外链，走评论区口播）。

**7 个渠道位**：S1 X×3 ｜ S2 即刻 ｜ S3 V2EX 开头段 ｜ S4 小红书 ｜ S5 r/LocalLLaMA ｜ S6 Show HN 标题×5 ｜ S7 Show HN 首评。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符）

**配图**：条 1 配 90s 视频或打断 GIF；条 2/3 配面板截图。

### 1/3 — Thread 开头（反差梗）

> I called DeepSeek. Not a metaphor — DeepSeek Harness now has a phone button. Full-duplex voice by MOSS-Live: you talk, it talks, you cut it off mid-sentence, and subagents keep working in the background. 5 traps from building it 🧵

- **钩子**：`I called DeepSeek. Not a metaphor` 反差 + 悬念；注意口径——声音归属在 thread 里讲清。

### 2/3 — 拆梗单推（口径钉死）

> The funny part of giving DeepSeek a phone: the voice is MOSS-Live's, the brain is DSH's, and every bug that mattered lived in the seam between them. One tool bridges the mouth and the brain: dsh_task(objective).

- **钩子**：梗的底牌是架构分工——反差收束到产品事实。

### 3/3 — 踩坑单推

> Calling DeepSeek sounded like a gimmick until the plumbing fought back: a dead tool that waited forever, 120s windows shorter than tasks, results that vanished. 5 traps in the writeup: <link>

- **钩子**：梗 → 踩坑体，转化技术读者。

---

## S2. 即刻 ×1（≤300 字）

**渠道**：即刻（产品安利社 / 工程师的日常）｜ **配图**：面板截图 ×1 ｜ **CTA**：评论区置顶 GitHub 链接，求拍砖。

> 我给 DeepSeek 打了个电话。不是比喻，是真打：给那个只能打字的 DeepSeek Harness 装了个插件，输入框旁多了个电话按钮，点开就能说话——MOSS 语音回答，说到一半我插话它就停。
>
> 挂了电话活还在跑：丢一句给它，子代理后台干，干完念给我听。做饭一手面粉的时候最香。
>
> 最反差的是：声音不是 DeepSeek 的（是 MOSS-Live 的），活是 DSH 干的，中间就一次函数调用。做它踩了五个坑，最狠的一个让整通电话永远沉默。
>
> `npm install dsh-moss-live` 就能试，哪里糙求拍砖。

- **备注**：梗开场 + 括号里补口径，避免「DeepSeek 的声音」误读。

---

## S3. V2EX「分享创造」开头段

> 我给 DeepSeek 打了个电话。——写这句话的时候自己都笑了，但这事是真的：给 DeepSeek Harness 写了个语音插件（dsh-moss-live），对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，说到一半你插话它就停；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。先自嘲一句：声音是 MOSS 的，脑子是 DSH 的，别真以为 DeepSeek 开口了。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继 + 一个转交工具。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句），最想让大家测的是「随时打断」和「派活后继续聊」这两件事。

- **⚠️ 发布纪律**：V2EX 全站禁 AI 生成文字（2025-07-27 规则）。此段仅作素材骨架，**必须真人改写**再发；正文用中文踩坑长文改写，配 2–3 张真实截图。
- **钩子**：梗 + 自嘲拆梗，V2EX 口味（自嘲比自夸安全）。

---

## S4. 小红书 ×1（口语、emoji 克制、禁外链）

**配图**：3:4 封面（大字「我给 DeepSeek 打了个电话」）+ 内页 2–3 图 ｜ **CTA**：评论区见（不放外链）。

> 我给 DeepSeek 打了个电话。说出这句话的时候自己都想笑。
>
> 就是打字的那个 DeepSeek Harness，装个插件之后能说话了：点输入框旁边的小电话，开口就行。它说话说到一半你想插嘴，直接说「等等」，它马上停。最爽的是做饭的时候——手上全是面，嘴上把活一派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干了，我继续揉面，干完它自己念结果。
>
> 说实话声音不是 DeepSeek 的，是 MOSS 的。但活是 DSH 干的。中间就一次函数调用。
>
> 做的过程踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。展开讲在评论区。

- **备注**：emoji 0 个；「电话」梗当封面大字。

---

## S5. Reddit r/LocalLLaMA ×1（英文，踩坑/评测体）

**标题**：`I gave an agent harness a phone – anatomy of a thin full-duplex voice wrapper (and the 5 traps inside)`

> "I called DeepSeek" is a joke with an architecture behind it. I built a thin wrapper that puts a full-duplex speech model (MOSS-Live) in front of DeepSeek Harness (an agent harness with subagents). The speech model owns listening/speaking/barge-in; the harness owns thinking/doing. One async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner. The voice is the speech model's; the work is the harness's; the phone is a button.
>
> What actually broke while making the joke real, briefly:
>
> 1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
> 2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
> 3. **Dead tools are silent killers.** The page declared `get_local_time`; nobody implemented it; the model called it and waited forever. Unimplemented tools are now dropped at the boundary.
> 4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
> 5. **Streaming output needs an authoritative final state.** Late partials used to overwrite `done` transcripts mid-sentence.
>
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live
>
> Curious where the "phone" metaphor breaks for people here — what would you need from a voice front end before trusting it with real delegated work?

- **发布纪律**：作者真人首小时在线回评；勿拉票。

---

## S6. Show HN 标题 ×5（格式 `Show HN: … – …`）

1. `Show HN: I gave DeepSeek Harness a phone – full-duplex voice front end with one async tool call`
2. `Show HN: dsh-moss-live – talk to an agent harness, interrupt it, delegate via one dsh_task call`
3. `Show HN: A phone button for DeepSeek Harness – the voice is MOSS-Live's, the work is the harness's`
4. `Show HN: Calling DeepSeek – a thin full-duplex voice wrapper for an agent harness, 5 traps documented`
5. `Show HN: Give DeepSeek Harness ears and a mouth – speak, interrupt, and let subagents keep working`

---

## S7. Show HN 首评模板（发帖后立刻自贴）

> Author here — and yes, the "phone" is a button, not a metaphor. Thin wrapper on purpose: MOSS-Live owns capture/playback/barge-in (we vendor their browser demo); the harness adds a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and the subagent runner. The voice is the speech model's; the thinking and the work are the harness's. Two things we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary. Try it: `npm install dsh-moss-live`, then the phone button next to the composer (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. What would you delegate to a phone-first agent?

**附件**：90s 视频链接 + README 架构 ASCII + asciinema cast（HN 评论区可嵌播放器）。

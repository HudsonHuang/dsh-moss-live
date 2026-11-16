# v1 变体 D —— 「极简产品钩」（一副耳朵和一张嘴 / 电话按钮）

> **钩子策略**：一句话说清产品，不玩梗不煽情——「给 DeepSeek Harness 多了一副耳朵和一张嘴：输入框旁一个电话按钮」。极简 = 信息密度前置，适合 Show HN / 工程师渠道的「是什么 → 怎么用 → 边界」三段式。
> **口径纪律**：嘴是 MOSS-Live（听 + 说 + 打断），脑子是 DSH（想 + 做），中间一次 `dsh_task(objective)`；不写「DeepSeek 的声音」、不写「重写了音频栈」。
> **数字红线**：只用 120s 工具窗口、100s 任务定时器（已修）、180s 回报时限、2000 字回传上限、25s keepalive、600ms pong、35 项测试、端口 17861、Node ≥ 22.19、9 任务丢 7 声音。
> **CTA（全渠道统一）**：github.com/HudsonHuang/dsh-moss-live + `npm install dsh-moss-live`（小红书除外——禁外链，走评论区口播）。

**7 个渠道位**：S1 X×3 ｜ S2 即刻 ｜ S3 V2EX 开头段 ｜ S4 小红书 ｜ S5 r/LocalLLaMA ｜ S6 Show HN 标题×5 ｜ S7 Show HN 首评。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符）

**配图**：条 1 配面板截图；条 2 配 ASCII 架构图；条 3 配 README 截图。

### 1/3 — Thread 开头（产品即钩子）

> DeepSeek Harness, now with ears and a mouth. Click the phone button next to the composer, talk; MOSS-Live answers out loud and you can interrupt it mid-sentence. Hand off real work with one dsh_task call — subagents run, results get spoken back. 5 traps 🧵

- **钩子**：定位一句话 + 三个动作（说 / 打断 / 派活）。

### 2/3 — 架构单推

> Ears, mouth, barge-in: MOSS-Live. Thinking, doing: DeepSeek Harness. Between them: one async tool call, dsh_task(objective). No audio stack was rewritten — the wrapper is glue, and almost every bug lived in the glue.

- **钩子**：三行分工 + 「bug 都活在胶水里」的技术判断。

### 3/3 — 边界单推

> Honest limits of the phone button: one call at a time, results capped at 2,000 chars, long tasks get an "on it" ack first (async tool window is 120 s). What broke building it — 5 traps, incl. a dead tool that waited forever: <link>

- **钩子**：先说边界再给链接——工程师渠道的信任钩。

---

## S2. 即刻 ×1（≤300 字）

**渠道**：即刻（产品安利社 / 工程师的日常）｜ **配图**：面板截图 ×1 ｜ **CTA**：评论区置顶 GitHub 链接，求拍砖。

> 给 DeepSeek Harness 多了一副耳朵和一张嘴。就一个改动：输入框旁多了个电话按钮。
>
> 点开说话，MOSS-Live 全双工回答，随时插话它就停；要干活的说一句，`dsh_task` 转给子代理，后台跑完语音回报。做饭、开车的时候派活，手和眼睛都腾出来了。
>
> 分工很朴素：听说打断是 MOSS-Live 的，想和做是 DSH 的，我没重写音频栈，只加了本地中继和一个转交工具。35 项测试，踩过的五个坑都写在文里了。
>
> `npm install dsh-moss-live` 就能试（Node ≥ 22.19）。哪里糙，求拍砖。

- **备注**：极简体适合「工程师的日常」——先是什么、再怎么用、最后边界。

---

## S3. V2EX「分享创造」开头段

> 给 DeepSeek Harness 多了一副耳朵和一张嘴（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话——MOSS 全双工语音回答，说到一半你插话它就停；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继 + 一个转交工具。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句），最想让大家测的是「随时打断」和「派活后继续聊」这两件事。

- **⚠️ 发布纪律**：V2EX 全站禁 AI 生成文字（2025-07-27 规则）。此段仅作素材骨架，**必须真人改写**再发；正文用中文踩坑长文改写，配 2–3 张真实截图。
- **钩子**：定位一句话开场，产品名括号里交代。

---

## S4. 小红书 ×1（口语、emoji 克制、禁外链）

**配图**：3:4 封面（面板特写 + 大字「给 DeepSeek 打电话」）+ 内页 2–3 图 ｜ **CTA**：评论区见（不放外链）。

> 给 DeepSeek 装了副耳朵和一张嘴，我只做了一件事：加了个电话按钮。
>
> 就是打字的那个 DeepSeek Harness，现在点输入框旁边的小电话就能跟它说话。它说话我随时插嘴，说「等等」它就停。手上的活也能派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干，干完自己念给我听。
>
> 声音是 MOSS 的，活是 DSH 干的，中间就一次函数调用。听着简单，做的过程踩了五个坑，最狠的一个能让整通电话永远沉默。
>
> 展开讲在评论区，也想听听你们最想语音派出去的活。

- **备注**：emoji 0 个；「我只做了一件事」是极简钩的口语版。

---

## S5. Reddit r/LocalLLaMA ×1（英文，踩坑/评测体）

**标题**：`One phone button for an agent harness – a thin full-duplex voice wrapper (MOSS-Live + DeepSeek Harness), 5 traps inside`

> What it is: one button next to the composer of DeepSeek Harness (an agent harness with subagents). Press it and you're in a full-duplex call — you talk, it answers out loud, you can cut it off mid-sentence. Delegate real work with one async tool call (`dsh_task(objective)`); subagents run in the background and results are spoken back.
>
> How it's built: the speech model (MOSS-Live) owns listening/speaking/barge-in; the harness owns thinking/doing. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.
>
> What actually broke, briefly:
>
> 1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
> 2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
> 3. **Dead tools are silent killers.** The page declared `get_local_time`; nobody implemented it; the model called it and waited forever. Unimplemented tools are now dropped at the boundary.
> 4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
> 5. **Streaming output needs an authoritative final state.** Late partials used to overwrite `done` transcripts mid-sentence.
>
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live
>
> Known limits: one call at a time, results capped at 2,000 chars. If you've put speech in front of tools — what would you want this to do next?

- **发布纪律**：作者真人首小时在线回评；勿拉票。

---

## S6. Show HN 标题 ×5（格式 `Show HN: … – …`）

1. `Show HN: dsh-moss-live – a phone button for DeepSeek Harness: speak, interrupt, delegate`
2. `Show HN: Give DeepSeek Harness ears and a mouth – one thin wrapper, one async tool call`
3. `Show HN: MOSS-Live × DeepSeek Harness – full-duplex voice in front of an agent harness`
4. `Show HN: A phone button for an agent harness – barge-in included, 5 traps documented`
5. `Show HN: dsh-moss-live – full-duplex voice front end for DeepSeek Harness, no audio stack rewritten`

---

## S7. Show HN 首评模板（发帖后立刻自贴）

> Author here. What it is, in one line: a phone button next to the composer of DeepSeek Harness. Press it and MOSS-Live handles capture/playback/barge-in (we vendor their browser demo); the harness handles thinking/doing; one async tool `dsh_task(objective)` delegates real work to subagents and speaks the results back. The wrapper is glue: a local relay that holds the API key (the browser can't set `Authorization`), the one tool, and the subagent runner. No audio stack was rewritten. Two things we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary. Try it: `npm install dsh-moss-live` (Node ≥ 22.19), then the phone button (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. Happy to answer anything about the bridge.

**附件**：90s 视频链接 + README 架构 ASCII + asciinema cast（HN 评论区可嵌播放器）。

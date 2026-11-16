# v1 变体 A —— 「打断体验钩」（barge-in 冷开场）

> **钩子策略**：把读者直接扔进打断现场——MOSS 话音被一句「等等，先说缓存那个 bug」当场掐断。barge-in 是语音 demo 唯一硬钩子：**能被掐断的才是电话，掐不断的是带扬声器的聊天机器人**。全渠道统一冷开场，产品跟在打断动作后面出场。
> **口径纪律**：嘴是 MOSS-Live（听 + 说 + 打断），脑子是 DSH（想 + 做），中间一次 `dsh_task(objective)`；不写「DeepSeek 的声音」、不写「重写了音频栈」。
> **数字红线**：只用 120s 工具窗口、100s 任务定时器（已修）、180s 回报时限、2000 字回传上限、25s keepalive、600ms pong、35 项测试、端口 17861、Node ≥ 22.19、9 任务丢 7 声音。
> **CTA（全渠道统一）**：github.com/HudsonHuang/dsh-moss-live + `npm install dsh-moss-live`（小红书除外——禁外链，走评论区口播）。

**7 个渠道位**：S1 X×3 ｜ S2 即刻 ｜ S3 V2EX 开头段 ｜ S4 小红书 ｜ S5 r/LocalLLaMA ｜ S6 Show HN 标题×5 ｜ S7 Show HN 首评。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符）

**配图**：条 1 配 90s 视频或打断 GIF；条 2/3 配面板截图。

### 1/3 — Thread 开头（冷开场对话）

> "Wait — first, the caching bug." MOSS-Live stops mid-word, instantly. That's the demo: DeepSeek Harness with a phone button — talk, interrupt it, delegate work to subagents, hear results spoken back. 5 traps I hit building this thin wrapper 🧵

- **钩子**：把「等等，先说缓存那个 bug」译成英文第一句，动词 `stops mid-word` 交代 barge-in。
- **Thread 后续顺序**：① 120s 工具窗口 → ack-then-commentary ② 前模型抢答 → 工具即政策 ③ 死工具 `get_local_time` = 永远沉默 ④ 重连≠挂断 ⑤ 回传断链 + repo + honest limits。

### 2/3 — 架构单推（打断优先）

> Barge-in is the only hard hook in a voice demo: if you can't stop it mid-word, it's a chatbot with speakers. MOSS-Live owns ears/mouth/interrupts; DSH owns thinking/doing. One async tool bridges them: dsh_task(objective).

- **钩子**：第一句立「打断即产品」判断，天然引战好转发。

### 3/3 — 踩坑单推

> The interrupt demo almost died of silence — get_local_time, a tool the page registered but nobody implemented, made the call wait forever. No error, no timeout. In voice, "nothing happens" is the most expensive bug. 5 traps: <link>

- **钩子**：打断 demo 差点被死工具杀死，引出「语音里最贵的 bug 是沉默」。

---

## S2. 即刻 ×1（≤300 字）

**渠道**：即刻（产品安利社 / 工程师的日常）｜ **配图**：打断 GIF 或面板截图 ×1 ｜ **CTA**：评论区置顶 GitHub 链接，求拍砖。

> 「等等，先说缓存那个 bug。」我话音刚落，它说到一半的那句当场闭嘴。就这一下，我觉得这事成了。
>
> 给 DeepSeek Harness 装了副耳朵和嘴：点输入框旁的电话按钮直接说话，MOSS 语音回答，随时插话、它就停；要干活的丢一句给它，子代理后台跑，跑完念给我听。
>
> 没重写音频栈——听说打断是 MOSS-Live 的，想和做是 DSH 的，中间一次 dsh_task。踩了五个坑，最狠的一个：一个没人实现的工具，让整通电话永远沉默。
>
> `npm install dsh-moss-live` 就能试。哪里做得糙，求拍砖。

- **备注**：前 12–18 字定生死——本条前 12 字就是打断现场；总长约 230 字。

---

## S3. V2EX「分享创造」开头段

> 「等等，先说缓存那个 bug。」——就这一句，把它说到一半的话当场掐断了。给 DeepSeek Harness 写了个语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，**随时插话、它就停**；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继 + 一个转交工具。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句），最想让大家测的是「随时打断」和「派活后继续聊」这两件事。

- **⚠️ 发布纪律**：V2EX 全站禁 AI 生成文字（2025-07-27 规则）。此段仅作素材骨架，**必须真人改写**（换成自己的口头语、补真实细节）再发；正文用中文踩坑长文（《9 个任务丢了 7 个声音》）改写，配 2–3 张真实截图。
- **钩子**：冷开场对话 → 产品一句话。

---

## S4. 小红书 ×1（口语、emoji 克制、禁外链）

**配图**：3:4 封面（面板特写 + 大字「给 DeepSeek 打电话」）+ 内页 2–3 图 ｜ **CTA**：评论区见（不放外链）。

> 电话打到一半，我说了句「等等，先说缓存那个 bug」，它说到一半的话当场停了。
>
> 就这一下，成了。给 DeepSeek 打电话这件事我真做出来了：点输入框旁边的小电话就能说话，它说它的，我想插嘴随时插，插了它就闭嘴听。手上的活也能派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干，我继续揉面，干完自己念给我听。
>
> 说实话声音不是 DeepSeek 的，是 MOSS 的。活是 DSH 干的，中间就一次函数调用。
>
> 做这个踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。展开讲在评论区。

- **备注**：emoji 全篇 0 个（标题可加 1 个 ☎️）；「展开讲在评论区」骗互动 + 承载安装信息（小红书禁站外链接）。

---

## S5. Reddit r/LocalLLaMA ×1（英文，踩坑/评测体）

**标题**：`Full-duplex speech in front of an agent harness — you can cut it off mid-sentence, but 5 traps almost killed the demo`

> I built a thin wrapper that puts a full-duplex speech model (MOSS-Live) in front of DeepSeek Harness (an agent harness with subagents). Division of labour: the speech model owns listening/speaking/barge-in; the harness owns thinking/doing. One async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.
>
> The demo moment that sells it is barge-in: you say "wait — the caching bug first" and it stops mid-word. That's also where the interesting bugs were. Briefly:
>
> 1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
> 2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
> 3. **Dead tools are silent killers.** The page declared `get_local_time`; nobody implemented it; the model called it and waited forever. On voice, "nothing happens" reads as "it's broken". Unimplemented tools are now dropped at the boundary.
> 4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
> 5. **Streaming output needs an authoritative final state.** Late partials used to overwrite `done` transcripts mid-sentence.
>
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live
>
> For anyone who's wired realtime speech to a tool-using agent: what broke first — the audio, or the plumbing between the mouth and the brain?

- **发布纪律**：作者真人首小时在线回评；勿拉票。

---

## S6. Show HN 标题 ×5（格式 `Show HN: … – …`）

1. `Show HN: dsh-moss-live – interrupt it mid-sentence: full-duplex voice front end for DeepSeek Harness`
2. `Show HN: A phone button for DeepSeek Harness – talk, barge in, delegate via one dsh_task call`
3. `Show HN: MOSS-Live × DeepSeek Harness – ears, mouth and barge-in in front of an agent harness`
4. `Show HN: “Wait — the caching bug first” – a voice front end for an agent harness that actually shuts up`
5. `Show HN: Give DeepSeek Harness ears and a mouth – thin voice wrapper, 5 traps documented`

---

## S7. Show HN 首评模板（发帖后立刻自贴）

> Author here. The demo moment is barge-in — say "wait, the caching bug first" and MOSS-Live stops mid-word. Thin wrapper on purpose: MOSS-Live owns capture/playback/barge-in (we vendor their browser demo); the harness adds a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and the subagent runner. Two things we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary. Try it: `npm install dsh-moss-live`, then the phone button next to the composer (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. Curious what it would take for this to be useful in your workflow.

**附件**：90s 视频链接 + README 架构 ASCII + asciinema cast（HN 评论区可嵌播放器）。

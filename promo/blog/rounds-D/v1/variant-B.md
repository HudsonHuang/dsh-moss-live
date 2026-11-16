# v1 变体 B —— 「数据悬念钩」（9 个任务丢了 7 个声音）

> **钩子策略**：用一笔对不上的账开场——9 个派出去的活只有 2 个被念回来，7 个声音丢了。数据先砸脸，产品和解法后置；悬念「为什么丢了」牵着读者走完全渠道。
> **口径纪律**：嘴是 MOSS-Live（听 + 说 + 打断），脑子是 DSH（想 + 做），中间一次 `dsh_task(objective)`；不写「DeepSeek 的声音」、不写「重写了音频栈」。
> **数字红线**：只用 120s 工具窗口、100s 任务定时器（已修）、180s 回报时限、2000 字回传上限、25s keepalive、600ms pong、35 项测试、端口 17861、Node ≥ 22.19、9 任务丢 7 声音。
> **CTA（全渠道统一）**：github.com/HudsonHuang/dsh-moss-live + `npm install dsh-moss-live`（小红书除外——禁外链，走评论区口播）。

**7 个渠道位**：S1 X×3 ｜ S2 即刻 ｜ S3 V2EX 开头段 ｜ S4 小红书 ｜ S5 r/LocalLLaMA ｜ S6 Show HN 标题×5 ｜ S7 Show HN 首评。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符）

**配图**：条 1 配账单截图或面板截图；条 2/3 配架构图 / transcript 对比图。

### 1/3 — Thread 开头（数据砸脸）

> 9 tasks went through the voice demo. Only 2 results were ever spoken back. Not slow — lost. That ledger is how we found 5 traps wiring MOSS-Live to DeepSeek Harness. Postmortem 🧵

- **钩子**：`9 → 2 → not slow, lost` 三连，悬念拉满；Thread 末条挂中文长文《9 个任务丢了 7 个声音》链接。

### 2/3 — 根因单推

> User feedback was three words: "it feels clunky." The logs said 9 tasks, 7 silent. The gap was plumbing — a result handoff with no timeout, no retry, no authoritative final state. Anatomy of a voice-agent seam: <link>

- **钩子**：三个字的用户反馈 vs 一笔记账，反差出根因。

### 3/3 — 沉默单推

> In voice, the most expensive bug is silence: the work is done, nothing is said. 9 tasks, 7 lost voices, 5 traps, 1 postmortem — incl. a dead tool that made calls wait forever: <link>

- **钩子**：「沉默是最贵的 bug」判断句收束。

---

## S2. 即刻 ×1（≤300 字）

**渠道**：即刻（产品安利社 / 工程师的日常）｜ **配图**：账单截图 + 面板截图 ×1 ｜ **CTA**：评论区置顶 GitHub 链接，求对账。

> 做了个小账本，一笔账把我钉在椅子上：9 个派出去的活，只有 2 个被念回来。剩下 7 个干完了却一声没吭——不是慢，是没送到。
>
> 于是我把回传这条最窄的路重修了一遍，现在它是个能用的插件了：给 DeepSeek Harness 装副耳朵和嘴，点电话按钮说话，MOSS 语音回答，随时插话它就停；活丢给子代理后台跑，跑完念给我听。
>
> 嘴是 MOSS-Live，脑子是 DSH，中间一次 dsh_task。踩的五个坑都写在文里了，包括一个没人实现的工具让整通电话永远沉默。
>
> `npm install dsh-moss-live` 能试。你那边有没有「干完了但没被播报」的账？评论区对一下。

- **备注**：前 12–18 字是账本悬念；「求对账」承接长文征集案例的 CTA。

---

## S3. V2EX「分享创造」开头段

> 先报一笔账：**9 个派出去的活，只有 2 个被念回来，7 个声音丢了。**这是做联调时真实日志里的数字，也是我写这个帖子的原因。给 DeepSeek Harness 写了个语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，说到一半你插话它就停；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继 + 一个转交工具。这帖子是那 7 个声音的验尸报告：五个坑按排查顺序讲（前模型抢答、120s 异步工具窗口、死工具、断线重连、回传断链），最想收集的也是你们「干完了但没被播报」的案例。

- **⚠️ 发布纪律**：V2EX 全站禁 AI 生成文字（2025-07-27 规则）。此段仅作素材骨架，**必须真人改写**再发；正文直接用中文踩坑长文《9 个任务丢了 7 个声音：给 DeepSeek 打电话踩的五个坑》真人改写版，配真实日志截图。
- **钩子**：数据悬念 + 验尸报告定位，和长文标题形成闭环。

---

## S4. 小红书 ×1（口语、emoji 克制、禁外链）

**配图**：3:4 封面（大字「9 个活，丢了 7 个声音」）+ 内页 2–3 图 ｜ **CTA**：评论区见（不放外链）。

> 9 个活，只有 2 个被念回来。剩下 7 个干完了却一声不吭——这件事差点让我把整个 demo 毙掉。
>
> 不是慢，是没送到。查日志查到怀疑人生，最后发现是个特别土的原因：结果交出去之后，链路撒手不管了。语音这东西，报错还能念出来，沉默只剩沉默。
>
> 修完之后它终于像个东西了：给 DeepSeek 打电话，点输入框旁的小电话就能说话，它说话我随时插嘴；活派给它，后台干完自己念给我听。声音是 MOSS 的，活是 DSH 干的，中间就一次函数调用。
>
> 五个坑都整理出来了，最狠的能让整通电话永远沉默。展开讲在评论区，也想听听你们「干完了但没人吭声」的故事。

- **备注**：emoji 0 个；「9 个活丢了 7 个声音」当封面大字，数据钩子视觉化。

---

## S5. Reddit r/LocalLLaMA ×1（英文，踩坑/评测体）

**标题**：`9 tasks, 2 spoken results — postmortem of the return path in a voice + agent stack (MOSS-Live in front of DeepSeek Harness)`

> We put a full-duplex speech model (MOSS-Live) in front of an agent harness (DeepSeek Harness, which has subagents). Division of labour: speech owns listening/speaking/barge-in; the harness owns thinking/doing; one async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.
>
> The number that started this writeup: we ran 9 delegated tasks during integration and only 2 results were ever spoken back. The feedback that surfaced it was three words: "it feels clunky." Seven silent results later, the return path turned out to be the narrowest, least-defended part of the whole chain. What we found:
>
> 1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
> 2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
> 3. **Dead tools are silent killers.** The page declared `get_local_time`; nobody implemented it; the model called it and waited forever. Unimplemented tools are now dropped at the boundary.
> 4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
> 5. **The return path needs retries and an authoritative final state.** A handoff that waits for an echo with no timeout loses results silently; late partials used to overwrite `done` transcripts. In voice, silence is the most expensive failure mode.
>
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live
>
> Question for this sub: if you've wired realtime speech to tool-using agents, where did your first silent failure live — upstream echo, transcript merge, or the tool window?

- **发布纪律**：作者真人首小时在线回评；勿拉票。

---

## S6. Show HN 标题 ×5（格式 `Show HN: … – …`）

1. `Show HN: 9 tasks, 2 spoken results – what broke wiring a speech model to an agent harness`
2. `Show HN: dsh-moss-live – full-duplex voice for DeepSeek Harness, and the return path that lost 7 of 9 results`
3. `Show HN: MOSS-Live × DeepSeek Harness – a thin voice wrapper and its 5-trap postmortem`
4. `Show HN: A phone button for DeepSeek Harness – speak, interrupt, delegate; we lost 7 of 9 results getting here`
5. `Show HN: Give DeepSeek Harness ears and a mouth – 5 traps of voice + agents, incl. a dead tool that waited forever`

---

## S7. Show HN 首评模板（发帖后立刻自贴）

> Author here. Honest framing: this started as a postmortem. During integration, 9 delegated tasks produced 2 spoken results — the other 7 completed but were never heard. The fix shaped the product: an "on it" ack immediately, the real result later as commentary (async tools have a 120 s budget), plus a return path with an authoritative final state. Thin wrapper on purpose: MOSS-Live owns capture/playback/barge-in (we vendor their browser demo); the harness adds a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and the subagent runner. Try it: `npm install dsh-moss-live`, then the phone button next to the composer (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. Curious where silent failures show up in your stacks.

**附件**：90s 视频链接 + README 架构 ASCII + asciinema cast（HN 评论区可嵌播放器）+ 日志截图。

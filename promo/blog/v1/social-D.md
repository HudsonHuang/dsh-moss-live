# dsh-moss-live 全渠道短文案包（D）

> - **目标渠道**：X/Twitter、即刻、V2EX、小红书、Reddit r/LocalLLaMA、Show HN
> - **预计阅读时长**：每条 20–60 秒（Show HN 首评 1–2 分钟）
> - **总原则**：发踩坑，不发广告。所有数字只用 README/CHANGELOG 里出现过的（120s 工具窗口、180s 回报时限、2000 字上限、25s keepalive）；不写「DeepSeek 的声音」；口径固定为「嘴是 MOSS-Live，脑子是 DSH，中间一次 `dsh_task`」。
> - **CTA（全渠道统一）**：仓库 github.com/HudsonHuang/dsh-moss-live + `npm install dsh-moss-live`。

---

## D1. X/Twitter 英文 ×3（各 ≤280 字符）

**渠道**：X/Twitter ｜ **阅读时长**：15–30 秒/条 ｜ **配图**：条 1 配 90s 视频或打断 GIF；条 2/3 配面板截图

### 1/3 — Thread 开头

> I gave DeepSeek Harness a phone button. You talk, MOSS-Live answers out loud — and you can interrupt it mid-sentence. Work goes to DSH subagents via ONE async tool call, results get spoken back. 5 traps I hit building this thin wrapper 🧵

- **钩子（前两句）**：I gave DeepSeek Harness a phone button. You talk, MOSS-Live answers out loud — and you can interrupt it mid-sentence.
- **CTA**：thread 末条放仓库链接 + `npm install dsh-moss-live`
- **Thread 后续建议顺序**：① trap 1（120s window → ack-then-commentary）→ ② trap 2（front model self-answers → tool-as-policy）→ ③ trap 3（dead tool `get_local_time` = eternal silence）→ ④ trap 4/5（reconnect ≠ hangup；streaming final state）→ ⑤ ASCII 架构一行 + repo + honest limits。

### 2/3 — 架构单推

> Voice + agents, the honest version: MOSS-Live owns ears/mouth/barge-in, DSH owns thinking/doing. Between them sits ONE tool: dsh_task(objective). No audio stack was rewritten — the glue is a local relay + a subagent runner.

- **钩子**：Voice + agents, the honest version.
- **CTA**：引到 Show HN 帖或仓库（短链）。

### 3/3 — 踩坑单推

> A dead tool — get_local_time, registered but never implemented — made a phone call wait forever. No error, no timeout, just silence. In voice, "nothing happens" is the most expensive bug. Writeup of 5 traps wiring MOSS-Live to an agent harness: <link>

- **钩子**：A dead tool — get_local_time, registered but never implemented — made a phone call wait forever.
- **CTA**：文末链接（博客 A 或 dev.to C）。

---

## D2. 即刻 ×1（300 字内）

**渠道**：即刻（产品安利社 / 工程师的日常）｜ **阅读时长**：40–60 秒 ｜ **配图**：打断 GIF 或面板截图 ×1 ｜ **CTA**：评论区置顶 GitHub 链接，求拍砖

> 做饭一手面粉，想让 AI 查个东西，打字是不可能打字的。于是我给 DeepSeek Harness 装了副耳朵和嘴：点输入框旁的电话按钮直接说话，MOSS 语音回答，它说话你随时插话、它就停。要干活的丢一句给它，子代理后台跑，跑完念给我听。
>
> 没重写音频栈——听、说、打断都是 MOSS-Live 官方的，我只加了本地中继（浏览器带不了 API key）+ 一个 dsh_task 转交工具。踩了五个坑：120 秒工具窗口先应声后交付、前模型爱抢答不派活、一个没人实现的工具让电话永远沉默……都写在文里了。
>
> `npm install dsh-moss-live` 就能试。哪里做得糙，求拍砖。

- **钩子（前两句）**：做饭一手面粉，想让 AI 查个东西，打字是不可能打字的。于是我给 DeepSeek Harness 装了副耳朵和嘴。
- **备注**：即刻前 12–18 字定生死，开头勿改；总长约 290 字。

---

## D3. V2EX「分享创造」开头段

**渠道**：V2EX 分享创造（本人作品节点）｜ **阅读时长**：开头段 30–45 秒，全文见博客 A ｜ **CTA**：结尾「最想让大家测的是打断和派活，反馈砸我」+ 仓库链接

> 给 DeepSeek Harness 写了个语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话——MOSS 全双工语音回答，说到一半你插话它就停；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继 + 一个转交工具。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句），最想让大家测的是「随时打断」和「派活后继续聊」这两件事。

- **钩子（前两句）**：给 DeepSeek Harness 写了个语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话。MOSS 全双工语音回答，说到一半你插话它就停。
- **⚠️ 发布纪律**：V2EX 全站禁 AI 生成文字（2025-07-27 规则）。此段仅作素材骨架，**必须真人改写**（换你自己的口头语、加真实细节）再发；正文用博客 A 改写，配 2–3 张真实截图。

---

## D4. 小红书 ×1（口语、emoji 克制）

**渠道**：小红书（图文，「过程/反差」体）｜ **阅读时长**：30–45 秒 ｜ **配图**：3:4 封面（面板特写 + 大字「给 DeepSeek 打电话」）+ 内页 2–3 图 ｜ **CTA**：评论区见（不放外链——2025-03 起小红书禁站外链接）

> 给 DeepSeek 打电话这件事，我居然真的做出来了。
>
> 就是打字的那个 DeepSeek Harness，装个插件之后能直接说话了：点输入框旁边的小电话，开口就行。它说话说到一半你想插嘴，直接说「等等」，它马上停。最爽的是做饭的时候——手上全是面，嘴上把活一派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干了，我继续揉面，干完它自己念结果。
>
> 说实话声音不是 DeepSeek 的，是 MOSS 的。但活是 DSH 干的。中间就一次函数调用。
>
> 做的过程踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。展开讲在评论区。

- **钩子（前两句）**：给 DeepSeek 打电话这件事，我居然真的做出来了。就是打字的那个 DeepSeek Harness，装个插件之后能直接说话了。
- **备注**：emoji 克制（全篇 0 个也成立，最多标题 1 个 ☎️）；「展开讲在评论区」用于骗互动 + 补链接之外的信息。

---

## D5. Reddit r/LocalLLaMA ×1（英文，踩坑/评测体）

**渠道**：r/LocalLLaMA ｜ **阅读时长**：1.5–2 分钟 ｜ **格式**：纯文本 post，标题见下 ｜ **CTA**：repo 链接 + 征评

**标题**：`Wiring a full-duplex speech model (MOSS-Live) in front of an agent harness — 5 traps, incl. a dead tool that made calls wait forever`

> I built a thin wrapper that puts a full-duplex speech model in front of DeepSeek Harness (an agent harness with subagents). The division of labour: the speech model owns listening/speaking/barge-in; the harness owns thinking/doing. One async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.
>
> What I actually learned, briefly:
>
> 1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
> 2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
> 3. **Dead tools are silent killers.** The demo page declared `get_local_time`; nobody implemented it; the model called it and waited forever. On voice, "nothing happens" reads as "it's broken". Now unimplemented tools are dropped at the boundary.
> 4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
> 5. **Streaming output needs an authoritative final state.** Late partials used to overwrite `done` transcripts mid-sentence.
>
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live
>
> Curious whether anyone here has wired realtime speech to a tool-using agent — what broke first for you?

- **钩子（前两句）**：I built a thin wrapper that puts a full-duplex speech model in front of DeepSeek Harness. The division of labour: the speech model owns listening/speaking/barge-in; the harness owns thinking/doing.
- **发布纪律**：作者真人首小时在线回评；勿拉票。

---

## D6. Show HN 标题候选 ×5 + 首评自述模板

**渠道**：Hacker News（Show HN）｜ **阅读时长**：标题 3 秒；首评 1–2 分钟 ｜ **发布时间窗口**：周一 00:00 UTC（北京周一 08:00）｜ **CTA**：直链 GitHub 仓库；作者在线 3–4 小时逐条回评

**标题候选**（格式 `Show HN: X – what it does`，无形容词）：

1. `Show HN: MOSS-Live × DeepSeek Harness – full-duplex voice in front of an agent harness`（结构最正）
2. `Show HN: dsh-moss-live – talk to your coding agent, interrupt it, and it keeps working while you chat`（barge-in + 后台干活进标题）
3. `Show HN: Give DeepSeek Harness ears and a mouth`（最短钩）
4. `Show HN: A phone button for DeepSeek Harness – speak, interrupt, delegate via one dsh_task call`（产品动作具象）
5. `Show HN: MOSS-Live as the voice front end for an agent harness – thin wrapper, 5 traps inside`（踩坑预告）

**首评自述模板**（发帖后立刻自己贴，事实边界 + 试用路径 + 征评）：

> Author here. Thin wrapper on purpose: MOSS-Live owns capture/playback/barge-in (we vendor their browser demo); the harness adds a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and the subagent runner. Two things we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary. Try it: `npm install dsh-moss-live`, then the phone button next to the composer (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. Curious what it would take for this to be useful in your workflow.

**附件**：90s 视频链接 + README 架构 ASCII + asciinema cast（HN 评论区可嵌播放器）。

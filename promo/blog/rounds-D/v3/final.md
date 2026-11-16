# v3/final.md — 冠军包（打断体验钩）Round 3：逐平台调性与长度精修

> **本轮任务**：按平台调性与长度精修——开头沿用 v2（Round 2 已定），只动中后段的语感、密度与长度。每条后附本轮调整要点；完整改动对照见 [changelog.md](changelog.md)。
> **口径与数字红线**：不变（嘴是 MOSS-Live，脑子是 DSH，中间一次 `dsh_task(objective)`；数字只用既有清单）。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符；目标 ≤260，留引用转发余量）

### 1/3 — Thread 开头

> "Hold up — the caching bug first." And it actually shuts up, mid-word. That's the demo: DeepSeek Harness now has a phone button — talk, interrupt, delegate work to subagents, hear results spoken back. 5 traps building this thin wrapper 🧵

- **精修**：删 `I hit`，收进 260 内；🧵 保留（thread 信号）。

### 2/3 — 架构单推

> A voice demo lives or dies on one thing: can you cut it off mid-word? If not, it's a chatbot with speakers. MOSS-Live owns ears/mouth/interrupts; DSH owns thinking/doing. One tool bridges them: dsh_task(objective).

- **精修**：`One async tool` → `One tool`（async 属正文细节，标题位不要）；末句保持工具签名收尾。

### 3/3 — 踩坑单推

> Silence almost killed the interrupt demo: one dead tool — get_local_time, declared on the page, never implemented — made the call wait forever. No error, no timeout. In voice, "nothing happens" is the most expensive bug. 5 traps: <link>

- **精修**：保留三短句节奏（No error, no timeout.）；链接位统一留 `<link>`。

---

## S2. 即刻 ×1（≤300 字；目标 230–260，短句、口语、去掉代码标记）

> 「等等，先说缓存那个 bug。」我一开口，它后半句直接咽了回去。就这一下，我觉得这事成了。
>
> 给 DeepSeek Harness 装了副耳朵和嘴：点输入框旁的电话按钮直接说话，MOSS 语音回答，随时插话、它就停；要干活的丢一句给它，子代理后台跑，跑完念给我听。
>
> 没重写音频栈。听说打断是 MOSS-Live 的，想和做是 DSH 的，中间就一次函数调用。踩了五个坑，最狠的一个：一个没人实现的工具，让整通电话永远沉默。
>
> npm install dsh-moss-live 就能试。哪里做得糙，求拍砖。

- **精修**：反引号代码块全部去掉（即刻正文不吃 markdown）；「没重写音频栈」独立成短句；总长压到约 240 字。

---

## S3. V2EX「分享创造」开头段（⚠️ 需真人改写后发布）

> 电话那头正说着，我一句「等等」，它当场闭了嘴。这就是我给 DeepSeek Harness 写的语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，**随时插话、它就停**；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继（代持 API key，浏览器加不了 `Authorization` 头）+ 一个转交工具。装起来不麻烦：Node ≥ 22.19，本地中继默认端口 17861，仓库里 35 项测试加一个 mock 假上游的 selftest。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句），最想让大家测的是「随时打断」和「派活后继续聊」这两件事。

- **精修**：补「本地中继为什么存在」一句（V2EX 读者必问）+ 三个可复现数字（Node ≥ 22.19 / 17861 / 35 项测试）；口吻保持第一人称工程师自述。

---

## S4. 小红书 ×1（口语、emoji 克制、禁外链；段落更碎）

> 我说了句「等等」，它说到一半的话直接没了。
>
> 就这一下，成了。给 DeepSeek 打电话这件事我真做出来了：点输入框旁边的小电话就能说话，它说它的，我想插嘴随时插，插了它就闭嘴听。
>
> 手上的活也能派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干，我继续揉面，干完自己念给我听。
>
> 说实话声音不是 DeepSeek 的，是 MOSS 的。活是 DSH 干的，中间就一次函数调用。
>
> 做这个踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。展开讲在评论区。

- **精修**：拆成 5 个碎段（小红书拇指流）；「揉面」场景句独立；封面大字建议「给 DeepSeek 打电话☎️」（全篇唯一 emoji 放封面）。

---

## S5. Reddit r/LocalLLaMA ×1（英文；标题 ≤300 字符，正文控在 1.5–2 分钟 ≈ 350 词内）

**标题**：`Say "wait" and it shuts up mid-word — full-duplex speech in front of an agent harness, and the 5 traps that almost killed the demo`

> Say "wait — the caching bug first" and it stops mid-word. That's the demo I built: a thin wrapper that puts a full-duplex speech model (MOSS-Live) in front of DeepSeek Harness (an agent harness with subagents). Division of labour: the speech model owns listening/speaking/barge-in; the harness owns thinking/doing. One async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.
>
> The barge-in moment is also where the interesting bugs were. Briefly:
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

- **精修**：五条压成每条一论点 + 一解法（删冗余从句）；结尾征评句保留（r/LocalLLaMA 口味：问同行经历，不拉票）。

---

## S6. Show HN 标题 ×5（格式 `Show HN: … – …`；每条 ≤90 字符优先）

1. `Show HN: dsh-moss-live – cut the voice mid-sentence: full-duplex front end for DeepSeek Harness`
2. `Show HN: One phone button for DeepSeek Harness – talk, barge in, delegate via a single dsh_task call`
3. `Show HN: MOSS-Live in front of DeepSeek Harness – ears, mouth, barge-in; the harness keeps thinking`
4. `Show HN: “Wait — the caching bug first” – a voice front end for an agent harness that stops talking`
5. `Show HN: Ears and a mouth for DeepSeek Harness – a thin voice wrapper and its 5 traps`

- **精修**：五条各保留一种入口（产品名 / 产品动作 / 分工 / 引语 / 能力），全部 ≤100 字符；本轮只做长度与去重，终选在 Round 4。

---

## S7. Show HN 首评模板（1–2 分钟阅读，目标 ≤220 词）

> Author here. The moment that sells it: say "wait — the caching bug first" and MOSS-Live stops mid-word. Thin wrapper on purpose: MOSS-Live owns capture/playback/barge-in (we vendor their browser demo); the harness adds a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and the subagent runner. Two things we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary. Try it: `npm install dsh-moss-live`, then the phone button next to the composer (needs a MOSS key). Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars. Curious what it would take for this to be useful in your workflow.

- **精修**：全篇 ≤220 词；「Author here.」段落顺序 = 现场 → 分工 → 教训 → 试用 → 边界 → 提问，Round 4 在此骨架上做 CTA 一致性 + 完善。

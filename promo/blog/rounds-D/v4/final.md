# v4/final.md — 冠军包（打断体验钩）Round 4：CTA 一致性 + Show HN 标题终选 + 首评完善

> **本轮任务**：① 全渠道 CTA 收束成一套（转化动作统一、互动问题统一）；② Show HN 五标题终选排序；③ 首评模板补完（吸收 variant-B 的数据佐证线，数据只做证据不做钩子）。正文其余沿用 v3。
> **统一 CTA 体系**：
> **转化（全渠道一致）**：`npm install dsh-moss-live` → 仓库 github.com/HudsonHuang/dsh-moss-live
> **体验动作（全渠道一致）**：「先试打断，再派一个活」——装完先掐它一次，再丢一个真任务。
> **互动问题（中文渠道统一）**：「你最想语音派出去的活是什么？」
> **互动问题（英文技术渠道统一）**：`what would you delegate to a phone-first agent?`
> **例外**：小红书禁外链——转化动作降级为「评论区口播安装方式」，互动问题照常。

---

## S1. X/Twitter 英文 ×3（各 ≤280 字符）

### 1/3 — Thread 开头（CTA 放 thread 末条，本条只留 🧵）

> "Hold up — the caching bug first." And it actually shuts up, mid-word. That's the demo: DeepSeek Harness now has a phone button — talk, interrupt, delegate work to subagents, hear results spoken back. 5 traps building this thin wrapper 🧵

### 2/3 — 架构单推（CTA：仓库短链收尾）

> A voice demo lives or dies on one thing: can you cut it off mid-word? If not, it's a chatbot with speakers. MOSS-Live owns ears/mouth/interrupts; DSH owns thinking/doing. One tool bridges them: dsh_task(objective). github.com/HudsonHuang/dsh-moss-live

### 3/3 — 踩坑单推（CTA：长文 + 仓库双落点）

> Silence almost killed the interrupt demo: one dead tool — get_local_time, declared on the page, never implemented — made the call wait forever. No error, no timeout. In voice, "nothing happens" is the most expensive bug. 5 traps: <link> · github.com/HudsonHuang/dsh-moss-live

- **Thread 末条（配套，CTA 主落点）**：`Try it: npm install dsh-moss-live — then press the phone button, cut it off mid-word, and delegate one real task. What would you delegate to a phone-first agent? github.com/HudsonHuang/dsh-moss-live`

---

## S2. 即刻 ×1（≤300 字；CTA：npm install + 评论区置顶仓库 + 统一互动问题）

> 「等等，先说缓存那个 bug。」我一开口，它后半句直接咽了回去。就这一下，我觉得这事成了。
>
> 给 DeepSeek Harness 装了副耳朵和嘴：点输入框旁的电话按钮直接说话，MOSS 语音回答，随时插话、它就停；要干活的丢一句给它，子代理后台跑，跑完念给我听。
>
> 没重写音频栈。听说打断是 MOSS-Live 的，想和做是 DSH 的，中间就一次函数调用。踩了五个坑，最狠的一个：一个没人实现的工具，让整通电话永远沉默。
>
> npm install dsh-moss-live 就能试。先试打断，再派一个活。你最想语音派出去的活是什么？评论区聊，哪里做得糙也求拍砖。

---

## S3. V2EX「分享创造」开头段（⚠️ 需真人改写后发布；CTA：结尾仓库 + 统一互动问题）

> 电话那头正说着，我一句「等等」，它当场闭了嘴。这就是我给 DeepSeek Harness 写的语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，**随时插话、它就停**；要干活的通过一次 `dsh_task` 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继（代持 API key，浏览器加不了 `Authorization` 头）+ 一个转交工具。装起来不麻烦：Node ≥ 22.19，本地中继默认端口 17861，仓库里 35 项测试加一个 mock 假上游的 selftest。这帖子想讲的是接的过程中踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句）。最想让大家测的就两件事：**随时打断**、**派活后继续聊**——先试打断，再派一个活。你最想语音派出去的活是什么？仓库在这：github.com/HudsonHuang/dsh-moss-live，反馈砸我。

---

## S4. 小红书 ×1（禁外链；CTA：评论区口播安装 + 统一互动问题）

> 我说了句「等等」，它说到一半的话直接没了。
>
> 就这一下，成了。给 DeepSeek 打电话这件事我真做出来了：点输入框旁边的小电话就能说话，它说它的，我想插嘴随时插，插了它就闭嘴听。
>
> 手上的活也能派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干，我继续揉面，干完自己念给我听。
>
> 说实话声音不是 DeepSeek 的，是 MOSS 的。活是 DSH 干的，中间就一次函数调用。
>
> 做这个踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。怎么装、五个坑都展开在评论区。你最想语音派出去的活是什么？

---

## S5. Reddit r/LocalLLaMA ×1（CTA：repo + 统一技术问句）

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
> Repo (MIT, 35 tests + a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live — install with `npm install dsh-moss-live`, press the phone button, and try cutting it off mid-word first.
>
> For anyone who's wired realtime speech to a tool-using agent: what broke first — the audio, or the plumbing between the mouth and the brain? And what would you delegate to a phone-first agent?

---

## S6. Show HN 标题 ×5 — 终选排序

> **🏆 终选（发布用）**：
> **1.** `Show HN: dsh-moss-live – give DeepSeek Harness a voice you can interrupt mid-sentence`
> **备选（按序备用，被拒或需要换角度时顺延）**：
> **2.** `Show HN: One phone button for DeepSeek Harness – talk, barge in, delegate via a single dsh_task call`
> **3.** `Show HN: MOSS-Live in front of DeepSeek Harness – ears, mouth, barge-in; the harness keeps thinking`
> **4.** `Show HN: Ears and a mouth for DeepSeek Harness – a thin voice wrapper and its 5 traps`
> **5.** `Show HN: “Wait — the caching bug first” – a voice front end for an agent harness that stops talking`

**终选理由**：1 号同时满足 Show HN 三要素——产品名（dsh-moss-live）、what it does（give DeepSeek Harness a voice）、硬钩（you can interrupt mid-sentence = barge-in，冠军钩子）；无形容词、85 字符、搜索友好。2 号产品动作最具象但产品名缺席；3 号双品牌名对 HN 新人门槛高；4 号踩坑预告适合流量起来后当 follow-up；5 号引语钩最抓眼但没有产品名、搜索性差，只作备用。

---

## S7. Show HN 首评模板（完善版，≤230 词）

> Author here. The moment that sells it: say "wait — the caching bug first" and MOSS-Live stops mid-word. Try that first — it's the one thing a voice demo can't fake.
>
> What it is: a thin wrapper putting MOSS-Live (capture/playback/barge-in, we vendor their browser demo) in front of DeepSeek Harness (thinking/doing, with subagents). The glue: a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and a subagent runner. No audio stack was rewritten.
>
> What we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool — a tool signature beats a paragraph of system prompt; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary; (3) the return path is the fragile part — during integration only 2 of 9 delegated tasks were ever spoken back, and that shaped the retry/final-state design.
>
> Try it: `npm install dsh-moss-live` (Node ≥ 22.19), press the phone button next to the composer (needs a MOSS key), cut it off mid-word, then delegate one real task. Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars, and the doctor doesn't test real audio.
>
> What would you delegate to a phone-first agent?

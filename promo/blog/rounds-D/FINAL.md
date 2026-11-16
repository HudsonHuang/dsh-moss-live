# FINAL.md — dsh-moss-live 全渠道短文案包（终版，可直接复制发布）

> **冠军钩子**：打断体验钩（barge-in 冷开场）——「等等，先说缓存那个 bug」当场掐断 MOSS 话音。四轮历程：[v1/comparison.md](v1/comparison.md) → [v2/changelog.md](v2/changelog.md) → [v3/changelog.md](v3/changelog.md) → [v4/changelog.md](v4/changelog.md)。
> **口径（发布时不许漂移）**：嘴是 MOSS-Live（听 + 说 + 打断），脑子是 DSH（想 + 做），中间一次 `dsh_task(objective)`；不写「DeepSeek 的声音」。
> **统一 CTA**：`npm install dsh-moss-live` + github.com/HudsonHuang/dsh-moss-live；体验动作「先试打断，再派一个活」；互动问题「你最想语音派出去的活是什么？」（英文渠道：what would you delegate to a phone-first agent?）。
> **全局发布纪律**：① 视频/GIF 前置（90s demo 视频 + 打断 GIF）；② V2EX 必须真人改写后发布（全站禁 AI 稿）；③ 小红书禁外链；④ 作者首小时在线回评（Reddit / Show HN 3–4 小时）；⑤ `<link>` 处发布前替换为真实链接（长文《9 个任务丢了 7 个声音》/ 英文深挖文 rounds-C / demo 视频）。

---

## S1. X/Twitter — Thread 开头（X 条目 1/3，thread 头）

**平台**：X/Twitter（英文 thread 信号条）｜ **字数**：237 字符（≤280 ✅）｜ **发布时间建议**：Show HN 发出后 15 分钟内同窗（北京周一 08:00 档）｜ **配图**：90s 视频或打断 GIF

```
"Hold up — the caching bug first." And it actually shuts up, mid-word. That's the demo: DeepSeek Harness now has a phone button — talk, interrupt, delegate work to subagents, hear results spoken back. 5 traps building this thin wrapper 🧵
```

**Thread 末条（CTA 主落点，随 thread 发）**：198 字符（≤280 ✅）

```
Try it: npm install dsh-moss-live — then press the phone button, cut it off mid-word, and delegate one real task. What would you delegate to a phone-first agent? github.com/HudsonHuang/dsh-moss-live
```

**Thread 中间条顺序**：① 120s 工具窗口 → ack-then-commentary ② 前模型抢答 → 工具即政策 ③ 死工具 `get_local_time` = 永远沉默 ④ 重连≠挂断 ⑤ 回传断链（可引 "9 delegated tasks, only 2 results ever spoken" 做证据；周一发 thread 时 A 尚未发布，只作证据不作钩子）→ 末条。

## S2. X/Twitter — 架构单推（条 2/3）

**平台**：X/Twitter（英文单推）｜ **字数**：251 字符（≤280 ✅）｜ **发布时间建议**：北京周一 21:00（美东周二早间档）｜ **配图**：ASCII 架构图

```
A voice demo lives or dies on one thing: can you cut it off mid-word? If not, it's a chatbot with speakers. MOSS-Live owns ears/mouth/interrupts; DSH owns thinking/doing. One tool bridges them: dsh_task(objective). github.com/HudsonHuang/dsh-moss-live
```

## S3. X/Twitter — 踩坑单推（条 3/3）

**平台**：X/Twitter（英文单推）｜ **字数**：换真链接后 253 字符（X 按 t.co 计 URL=23，≤280 ✅，留 27 字符余量；被引用转发时优先用 S1 末条）｜ **发布时间建议**：北京周三 20:00，与中文踩坑长文（V2EX/掘金）二爆同窗 ｜ **配图**：日志/面板截图

```
Silence almost killed the interrupt demo: one dead tool — get_local_time, declared on the page, never implemented — made the call wait forever. No error, no timeout. In voice, "nothing happens" is the most expensive bug. 5 traps: <link>
```

## S4. 即刻

**平台**：即刻（产品安利社 / 工程师的日常）｜ **字数**：约 280 字（≤300 ✅）｜ **发布时间建议**：北京周二 12:00–13:00（承接 Show HN 首日热度）｜ **配图**：打断 GIF 或面板截图 ×1 ｜ **CTA 落点**：评论区置顶仓库链接

```
「等等，先说缓存那个 bug。」我一开口，它后半句直接咽了回去。就这一下，我觉得这事成了。

给 DeepSeek Harness 装了副耳朵和嘴：点输入框旁的电话按钮直接说话，MOSS 语音回答，随时插话、它就停；要干活的丢一句给它，子代理后台跑，跑完念给我听。

没重写音频栈。听说打断是 MOSS-Live 的，想和做是 DSH 的，中间就一次函数调用。踩了五个坑，最狠的一个：一个没人实现的工具，让整通电话永远沉默。

npm install dsh-moss-live 就能试。先试打断，再派一个活。你最想语音派出去的活是什么？评论区聊，哪里做得糙也求拍砖。
```

## S5. V2EX「分享创造」开头段

**平台**：V2EX 分享创造 ｜ **字数**：开头段约 550 字（约 50 秒读完）｜ **发布时间建议**：北京周三 09:00–10:00（真人改写完成后；正文接中文踩坑长文改写版）｜ **配图**：2–3 张真实截图

> ⚠️ **发布纪律：此段仅素材骨架，必须真人改写**（V2EX 全站禁 AI 生成文字，2025-07-27 规则）——换成自己的口头语、补真实细节；保留打断钩子、分工口径、五个坑清单、CTA 三件套（体验动作 + 统一问题 + 仓库链接）。

```
电话那头正说着，我一句「等等」，它当场闭了嘴。这就是我给 DeepSeek Harness 写的语音插件（dsh-moss-live）：对话输入框旁多一个电话按钮，点开直接跟它说话，MOSS 全双工语音回答，随时插话、它就停；要干活的通过一次 dsh_task 转给主 bot，子代理在后台跑，结果 MOSS 念回来。起因很简单：我做饭、开车的时候想派活，手和眼睛都没空。现有的语音助手只会聊天不会干活，会干活的 agent 又只能打字。我的设计只有一个不同：不重写音频栈，听/说/打断全用 MOSS-Live 官方 demo，我只加了本地中继（代持 API key，浏览器加不了 Authorization 头）+ 一个转交工具。装起来不麻烦：Node ≥ 22.19，本地中继默认端口 17861，仓库里 59 项测试（2026-11-16 实测 59/59）加一个 mock 假上游的 selftest。这帖子想讲的是接的过程中踩的五个坑（前模型抢答、120s 异步工具窗口、死工具、断线重连、回传断链）。最想让大家测的就两件事：随时打断、派活后继续聊——先试打断，再派一个活。你最想语音派出去的活是什么？仓库在这：github.com/HudsonHuang/dsh-moss-live，反馈砸我。
```

## S6. 小红书

**平台**：小红书（图文，「过程/反差」体）｜ **字数**：约 260 字 ｜ **发布时间建议**：北京周六 11:00–13:00（周末长尾）｜ **配图**：3:4 封面（面板特写 + 大字「给 DeepSeek 打电话☎️」）+ 内页 2–3 图 ｜ **CTA 落点**：评论区口播安装（禁外链）

```
我说了句「等等」，它说到一半的话直接没了。

就这一下，成了。给 DeepSeek 打电话这件事我真做出来了：点输入框旁边的小电话就能说话，它说它的，我想插嘴随时插，插了它就闭嘴听。

手上的活也能派：「帮我扫下这周的 PR 哪个最该修」，它应一声就去后台干，我继续揉面，干完自己念给我听。

说实话声音不是 DeepSeek 的，是 MOSS 的。活是 DSH 干的，中间就一次函数调用。

做这个踩了五个坑，最狠的一个：一个没人实现的小工具，能让整通电话永远沉默。怎么装、五个坑都展开在评论区。你最想语音派出去的活是什么？
```

**发布纪律**：正文 0 emoji（唯一 ☎️ 放封面大字）；不放任何站外链接；「怎么装」写在评论区第一条（`npm install dsh-moss-live`、Node ≥ 22.19、需要 MOSS key）。

## S7. Reddit r/LocalLLaMA

**平台**：r/LocalLLaMA（英文纯文本 post；若触离题删帖，备选 r/AI_Agents / r/ChatGPTCoding）｜ **字数**：标题 130 字符 + 正文 319 词 ≈ 1.5 分钟 ｜ **发布时间建议**：美东周二–周四 09:00–11:00（UTC 13:00–15:00）｜ **发布纪律**：作者真人首小时在线回评；勿拉票

**标题**：

```
Say "wait" and it shuts up mid-word — full-duplex speech in front of an agent harness, and the 5 traps that almost killed the demo
```

**正文**：

```
Say "wait — the caching bug first" and it stops mid-word. That's the demo I built: a thin wrapper that puts a full-duplex speech model (MOSS-Live) in front of DeepSeek Harness (an agent harness with subagents). Division of labour: the speech model owns listening/speaking/barge-in; the harness owns thinking/doing. One async tool call (`dsh_task(objective)`) bridges them. No audio stack was rewritten — capture/VAD/barge-in are the upstream's own browser demo; the glue is a local relay (browsers can't set `Authorization` on the WS), one tool, and a subagent runner.

The barge-in moment is also where the interesting bugs were. Briefly:

1. **Async tool windows are not task windows.** The speech side caps async tools at 120 s. Long tasks need an "on it" ack immediately and the real result later as commentary. We also had two competing report timers (100 s per-task vs a 180 s policy) — one promise per system.
2. **The front model answers instead of delegating** unless you give it a concrete tool. A single-purpose tool signature beats a paragraph of system prompt.
3. **Dead tools are silent killers.** The page declared `get_local_time`; nobody implemented it; the model called it and waited forever. On voice, "nothing happens" reads as "it's broken". Unimplemented tools are now dropped at the boundary.
4. **Reconnect ≠ hangup ≠ resume.** A reconnect is a new session for the front model, but background tasks survive. Promise accordingly.
5. **Streaming output needs an authoritative final state.** Late partials used to overwrite `done` transcripts mid-sentence.

Repo (MIT, 59 tests, 59/59 passing on 2026-11-16, plus a mock-upstream selftest that walks the whole non-audio bridge): github.com/HudsonHuang/dsh-moss-live — install with `npm install dsh-moss-live`, press the phone button, and try cutting it off mid-word first.

For anyone who's wired realtime speech to a tool-using agent: what broke first — the audio, or the plumbing between the mouth and the brain? And what would you delegate to a phone-first agent?
```

## S8. Show HN — 标题终选

**平台**：Hacker News（Show HN）｜ **字数**：终选标题 85 字符 ｜ **发布时间建议**：北京周一 08:00（UTC 周一 00:00 窗口）｜ **提交链接**：github.com/HudsonHuang/dsh-moss-live

> **🏆 发布用**：
> `Show HN: dsh-moss-live – give DeepSeek Harness a voice you can interrupt mid-sentence`
>
> **备用（按需顺延）**：
> 2. `Show HN: One phone button for DeepSeek Harness – talk, barge in, delegate via a single dsh_task call`
> 3. `Show HN: MOSS-Live in front of DeepSeek Harness – ears, mouth, barge-in; the harness keeps thinking`
> 4. `Show HN: Ears and a mouth for DeepSeek Harness – a thin voice wrapper and its 5 traps`
> 5. `Show HN: “Wait — the caching bug first” – a voice front end for an agent harness that stops talking`
>
> **换角度规则**：反馈集中在「怎么用」→ 2 号补发 follow-up；「架构」→ 3 号；「坑」→ 4 号（与长文《9 个任务丢了 7 个声音》联动）。

## S9. Show HN — 首评模板

**平台**：Show HN 首评（自贴）｜ **字数**：261 词 ≈ 2 分钟 ｜ **发布时间建议**：发帖后 2 分钟内自贴；作者在线 3–4 小时逐条回评 ｜ **附件**：90s 视频链接 + README 架构 ASCII + asciinema cast

```
Author here. The moment that sells it: say "wait — the caching bug first" and MOSS-Live stops mid-word. Try that first — it's the one thing a voice demo can't fake.

What it is: a thin wrapper putting MOSS-Live (capture/playback/barge-in, we vendor their browser demo) in front of DeepSeek Harness (thinking/doing, with subagents). The glue: a local relay that holds the API key (the browser can't set `Authorization`), one async tool `dsh_task(objective)`, and a subagent runner. No audio stack was rewritten.

What we learned: (1) the front model answers fact questions from memory unless you give it a concrete async tool — a tool signature beats a paragraph of system prompt; (2) async tools have a 120 s budget, so long tasks get an "on it" ack and the real result arrives later as commentary; (3) the return path is the fragile part — during integration only 2 of 9 delegated tasks were ever spoken back, because the echo path had no timeout fallback. That's fixed now, shipping with 0.1.4: every result waits 4 s for its echo, retries once with an idempotent id, then falls back to a forced playback request — and every result is written to the call log.

Try it: `npm install dsh-moss-live` (Node ≥ 22.19), press the phone button next to the composer (needs a MOSS key), cut it off mid-word, then delegate one real task. Demo video: <link>. Known limits: one call at a time, results capped at 2,000 chars, and the doctor doesn't test real audio.

What would you delegate to a phone-first agent?
```

---

## 发布时间总表（与发布顺序对齐：Show HN + 英文深挖 → 即刻承接 → V2EX 二爆 → 长尾）

| 顺序 | 条目 | 渠道 | 时间窗 |
|---|---|---|---|
| 1 | S8 标题 + S9 首评 | Show HN | 北京周一 08:00（UTC 00:00 窗口），同窗发英文深挖文（rounds-C） |
| 1 | S1 Thread（+末条） | X | Show HN 后 15 分钟内 |
| 1 | S2 架构单推 | X | 北京周一 21:00 |
| 2 | S4 即刻 | 即刻 | 北京周二 12:00–13:00 |
| 2 | S7 Reddit | r/LocalLLaMA | UTC 13:00–15:00（美东上午），作者首小时在线 |
| 3 | S5 V2EX | V2EX | 北京周三 09:00–10:00（真人改写后；接长文《9 个任务丢了 7 个声音》） |
| 3 | S3 踩坑单推 | X | 北京周三 20:00（长文二爆同窗） |
| 4 | S6 小红书 | 小红书 | 北京周六 11:00–13:00（长尾） |

**排期互斥提醒**：S4（周二即刻）与 blog-B（即刻承接）同周双帖——一短一长同日相邻发，或间隔 ≥3 天，避免刷屏。

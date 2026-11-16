# FIXES.md — 按 QA-REPORT.md 修复 4 篇推广终稿的修订记录

> 修订主编执行｜修订日期：2026-11-16（Asia/Shanghai）
> 依据：[QA-REPORT.md](QA-REPORT.md)（P0 全修、P1 逐条评估执行、P2 酌情）+ 任务修复要点 7 条。
> 权威事实源：`CHANGELOG.md` 0.1.4 节、`README.md`、`docs/review-2026-11-16.md`。
> 改动文件仅限：rounds/FINAL-blog-A.md、rounds-B/FINAL.md、rounds-C/FINAL.md、rounds-D/FINAL.md、各 FINAL-notes.md、v1/index.md（+ 本文件）。未动任何仓库代码。

---

## 一、P0 必改（3 类，全部完成）

### P0-1 测试数字口径（5 处 + 事实清单）
统一为「**59 项（2026-11-16 实测 59/59）**」，出处 CHANGELOG.md 0.1.4「`npm test` 共 59 项」：

| 位置 | 原句 | 改后 |
|---|---|---|
| A:91 | 插件带 35 项测试 | 插件带 59 项测试（2026-11-16 实测 59/59） |
| B:59 | 开源（MIT），35 项测试 | 开源（MIT），59 项测试（2026-11-16 实测 59/59） |
| C:108 | The plugin ships with 35 tests | ships with 59 tests (59/59 passing as of 2026-11-16) |
| D:63（S5） | 仓库里 35 项测试 | 仓库里 59 项测试（2026-11-16 实测 59/59） |
| D:107（S7） | Repo (MIT, 35 tests + …) | Repo (MIT, 59 tests, 59/59 passing on 2026-11-16, plus …) |

v1/index.md：事实红线行与清单均改「59 项测试（2026-11-16 实测 59/59）」，并注明历史口径 35/43 仅限叙事引用。

### P0-2 B 案虚构能力（QA §3.2-1 / R2 / R11）
- **B:47**「结果念回来有 2000 字上限，太长只念摘要」→「结果念回来有 2000 字符上限，超了会被截断，完整内容留在对话里」。依据 README:208「Results are capped at 2000 characters」+ 评审 P2-7（`slice(0,2000)` 静默截断，无摘要机制）。同句「压到少见」→「明显收敛，但还是偶尔抢答」（R11，去无度量断言）。
- v1/index.md、B-notes §五加防回退红线：**不得写回「太长只念摘要」**。

### P0-3 修复状态/机制三方统一（A 机制误述、C "in progress"、D "retry 设计中"）
统一口径：**已修复，随 0.1.4 发布**；机制以 CHANGELOG 0.1.4 为准（交付状态机：等回显 4s 超时 → 幂等重建重试一次 → 强制兜底播报；全路径 `recordHistory('result')` 落盘；长任务承诺统一「跑完了我把结果说给你」+ 迟到补播）。踩坑叙事保持过去式，修复用完成式：

- **A:81（R3）**：删「ack-then-commentary 路径下结果经 commentary 送回」的慢路径当通用解法误述 →「回传这条链已经随 0.1.4 重写——等回显 4 秒不来，就带幂等 id 重建重发一次；仍不来，就直接强推播报请求兜底……每条结果都落审计；长任务的迟到结果持续等，到了经 commentary 补播报」。
- **A:43**：长任务机制补「跑完了我把结果说给你」承诺 + 迟到补播（CHANGELOG 原句）。
- **C:80（R4）**："The fix (in progress)" → "The fix is done and ships with 0.1.4 … wait 4 s for the echo, rebuild the item once with an idempotent id, then fall back to a forced playback request … written to the call log"。
- **D S9**："that shaped the retry/final-state design" → "That's fixed now, shipping with 0.1.4: every result waits 4 s for its echo, retries once with an idempotent id, then falls back to a forced playback request — and every result is written to the call log"。
- C-notes 评论预案②、§五数字红线：口径改「已修复，随 0.1.4 发布（fixed, shipping in 0.1.4）」，禁写 "fix in progress"；D-notes §三加修复状态事实行。

## 二、A 案内部矛盾（P1，QA R5）
**A:17**「电话那头一个字没说」→「结果一个字没被念回来」——与坑二「它答应了，然后没下文」及评审证据（承诺句是说过的，丢的是结果）一致。**C:13（R6）** 同步："the phone never said a word" → "…about the results"。

## 三、D 案（P1，QA §3.4）
1. **S3 链接余量（R7）**：删「 · github.com/HudsonHuang/dsh-moss-live」后缀，正文留「5 traps: \<link\>」。换真链接后按 X t.co=23 计 = **253 字符**（≤280，余量 27）；标注同步改写。D-notes §四/§六-1 同步。
2. **S5 五坑第 5 坑错位（R8）**：「（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句）」→「（前模型抢答、120s 异步工具窗口、死工具、断线重连、回传断链）」（按 A 章节序；「转写断在半句」只是回传断链三层之一，deliverToolResult 主根因归位）。

## 四、其余 P1（逐条评估）
| QA 项 | 处置 |
|---|---|
| B:61 打断 CTA 不可复现（R9） | ✅ 改「先问一句『今天上海天气怎么样』，等它开口播报时来一句『等等，先说……』」（确定性触发） |
| B:39「一段段念回来」（R10） | ✅ 改「把要点念回来」（对齐截断口径） |
| B 挪会议场景（隐含日历写能力） | 保留真人确认 gate（任务要求）；B-notes #1 扩充：若实为「查日程+口头报新时间」须改写标题/对白并在正文补能力交代，不得凭空写能力 |
| A:105「Issue 里投票」 | 发布 gate 保留（A-notes §二-4/§三已有；发稿前建投票 Issue 或删「投票」） |
| D S9 三处 \<link\> 占位 | 发布 gate 保留（D-notes 五-1，替换后 S3 已留余量） |

## 五、P2 处置（酌情执行 7 项 / 留 3 项）
✅ 已执行：R12（C:72 110s→2s 归因拆分）、R13（C:78 9→2 收敛至 L13 一处，L78 泛指）、R14（A:89 及标题候选④「九成」→「多半」）、R15（A/B/v1/index「2000 字」→「2000 字符」）、R16（A:93 段前加 B 反向互指句）、R17（D S4/S6 字数标注校准）、R18（B:27 补 doctor 边界「真实音频它测不了，麦克风要第一次通话才验」）；另执行 P2-5（S1⑤ 证据英文化 + 「只作证据不作钩子」）、P2-7（S1「条 1/3」→「X 条目 1/3，thread 头」）、P2-8（Reddit 备选 r/AI_Agents / r/ChatGPTCoding）、P2-9（S4 与 B 排期互斥提醒）、C:108 doctor 边界补 "mic injection in the desktop shell"。
⏸ 留置：A:101 边界清单逐字保留（QA 要求不得增删项）；B「无缝长在一起」为未来愿景（QA 判合规）；A「验尸报告」文风整体保留。

## 六、CTA 前置条件标注（要点 7）
四份 FINAL-notes 均加统一说明：**CTA 生效以 0.1.4 发版为前置**——npm 当前 0.1.3，发版前 `npm i dsh-moss-live` 装到的是无修复版本，所有含该命令的 CTA 均以此为前置（正文未加赘述）。

## 七、验证结果

### 7.1 硬约束重数（实测脚本逐块计数，2026-11-16）
| 条目 | 实测 | 约束 | 结论 |
|---|---|---|---|
| S1 thread 头 | 237 字符 | X ≤280 | ✅ |
| S1 末条 | 198 字符 | ≤280 | ✅ |
| S2 架构单推 | 251 字符 | ≤280 | ✅ |
| S3 踩坑单推 | 换真链接后 253 字符（t.co=23；占位版 236） | ≤280 | ✅（余量 27，修前 292 超限已消除） |
| S4 即刻 | 278 字（含换行 284） | ≤300 字 | ✅ |
| S6 小红书 | 255 字（含换行 263） | 无硬限（标注已校准约 260 字） | ✅ |
| Reddit 标题 | 130 字符 | Reddit ≤300 | ✅ |
| Reddit 正文 | 319 词 | 无硬限（标注已同步） | ✅ |
| Show HN 终选 | 85 字符 | ⚠️ 见遗留 1 | 待人工确认 |
| Show HN 备选 | 100/99/85/99 字符 | 同上 | 待人工确认 |
| A 标题（掘金） | 28 字（不含空格） | 15–35 字 | ✅ |
| B 即刻钩子 | 「办好了，挪到十点半了。」原样 | 前 12–18 字不改 | ✅ |

### 7.2 v1/index.md 事实清单逐条复核（4 篇改后）
120s=工具窗口 ✓｜180s=sessionTimeoutMs ✓｜100s 定时器（已修，110s→2s）✓｜断线=新会话+任务不停（无「无缝续传」）✓｜get_local_time=页面死工具 ✓｜前模型解法=工具+策略+「prompt 不是保证」✓｜2000 字符截断、无摘要能力 ✓（4 篇零「念摘要」）｜修复状态「已修复，随 0.1.4 发布」+ 交付状态机机制 A/C/D 三方一致 ✓｜测试 59（5 处）✓｜25s/600ms、17861、Node≥22.19、platform.mosi.cn ✓｜「嘴是 MOSS-Live，脑子是 DSH」✓。红线词 grep 四篇零违规（命中均为「不许写/never」等禁止语境，与 QA 基线一致）。

## 八、遗留事项（发布 gate，均需人工）
1. **Show HN 标题长度**：终选 85 字符、备选 85–100 字符；HN 提交页常被引述的上限为 80 字符，本环境无法联网核实——提交前确认，若限 80 用缩短版（如 `Show HN: dsh-moss-live – give DeepSeek Harness an interruptible voice`）。
2. **发版前置**：0.1.4 未上 npm（仍 0.1.3）——push → tag → OIDC 发布 → 实测 `npm install` 拿到修复版后，四篇方可上线。
3. **V2EX 真人改写**（A、D-S5）未完成不发；B 场景真实性逐条确认（B-notes §四）。
4. **Issue 前置**：建「你最想语音派的活」投票 Issue + 案例征集模板，否则删 A:105「投票」。
5. **物料前置**：90s demo 视频、打断 GIF、asciinema、面板截图；D 三处 `<link>` 替换（S3 替换后 253 字符已验证）。
6. **发布当天**：`npm test` 实测数若非 59/59，须同步更新 5 处 + v1/index.md（口径=发稿实测数）。

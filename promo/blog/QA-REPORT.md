# QA-REPORT.md — dsh-moss-live 推广文字物料 4 件终稿发布前交叉质检

> 质检角色：独立质检主编（对抗性审查，非写作者）｜质检日期：2026-11-16（Asia/Shanghai）
> 受检终稿（只读）：[rounds/FINAL-blog-A.md](rounds/FINAL-blog-A.md)（A）、[rounds-B/FINAL.md](rounds-B/FINAL.md)（B）、[rounds-C/FINAL.md](rounds-C/FINAL.md)（C）、[rounds-D/FINAL.md](rounds-D/FINAL.md)（D）；各 FINAL-notes.md、[v1/index.md](v1/index.md)（事实核对清单）一并核查。
> 权威事实源（只读）：`README.md`、`CHANGELOG.md`、`docs/review-2026-11-16.md`、`promo/video/scripts-v2/production-brief-v2.md`（红线 §7）。
> 本报告为唯一写入文件。所有数字均实测或引权威源行号。

---

## 0. 检查基线（关键：事实源在质检期间发生了移动）

| 项 | 状态（实测） |
|---|---|
| 评审基线 | `docs/review-2026-11-16.md` 评审 HEAD `90e56a5`，`npm test` **35/35**（修前口径） |
| P0 修复 | `60a0e19`「guarantee task results are spoken, retried and audited」：交付状态机（4s 回显超时 → 幂等重试一次 → 强制 `response.create` 兜底）+ `recordHistory('result')` 全路径审计 + `item.type` 门闩 + `lib/copy.mjs` 承诺文案单源 + `waitWithLateRecovery` 迟到补播。测试 **43/43**（+8 项 `delivery.test.mjs`） |
| P1/P2 加固 | `9ca83c2`+合并：委派审计（`answered_inline` 打标 + 静默纠正提醒）、subagent 契约测试、token 迁移、时区、鉴权、日志轮转。`CHANGELOG.md` 已并入「0.1.4 — 2026-11-16」条目并明示「`npm test` 共 59 项」 |
| 当前实测 | `npm test` **59/59 通过**（质检中两次实跑：合并前 56/3，合并后 59/59） |
| npm 发布态 | `npm view dsh-moss-live`：latest = **0.1.3**（0.1.4 未发布；`RELEASE-0.1.4.md` 确认「发布动作未执行」）——发版前置成立，但**该 RELEASE 检查单本身已过时**（其证据写「35/35、CHANGELOG 日期 2026-11-12」，发布当天须重跑） |

**结论性口径（写稿必须对齐）**：测试数 = 发稿时发布版实测数（当前 59/59，非 35、非 43）；修复状态 = 已修（随 0.1.4 发布），不是「in progress」，也不是「已上 npm」（npm 仍 0.1.3，`npm install` 在发版前装到的是无修复版本）。

---

## 1. 执行摘要

**总体判定：4 篇均「需修改后可发布」，无一可原样发出。** 事实纪律整体良好——120s/100s/180s/25s/600ms/17861/Node≥22.19/9 任务 2 播报/断线=新会话任务不停/doctor 边界/get_local_time/prompt 非保证等逐条对权威源全部通过；红线词（「无缝续传」「完美打断」「全链路自检」「DeepSeek 的声音」「重写了音频栈」）全文 grep 零命中；渠道纪律（V2EX 禁 AI 标注、小红书禁外链、Show HN 标题格式）执行到位。但存在 **3 个 P0**，全部源于「修前/修后口径混用」与一处能力虚构：

| 篇 | 发布判定 | 一句话理由 |
|---|---|---|
| **A** 中文踩坑文 | ⚠️ 需修改（P0×2） | 「35 项测试」过时；坑五解法把交付状态机误写成 commentary 路线（会被 CHANGELOG/源码证伪）；「电话那头一个字没说」与自身坑二矛盾 |
| **B** 中文体验文 | ⚠️ 需修改（P0×1 + 发布 gate） | 「太长只念摘要」是不存在的能力（实为静默截断）；「挪会议」场景与打断 CTA 需真人确认/改写后才可发 |
| **C** 英文深挖文 | ⚠️ 需修改（P0×2） | 「35 tests」过时；"The fix (in progress)" 与 CHANGELOG「结果播报有了交付保证」矛盾 |
| **D** 短文案包 | ⚠️ 需修改（P0×1 + 链接 gate） | 「35 项/35 tests」过时（S5/S7）；S3 换真链接后 292 字符超 X 上限；S5 五坑清单第 5 坑错位 |

**最重要的 3 个必改问题**：① **测试数字口径**（4 篇 ×5 处「35」→ 发稿实测数，v1/index.md 事实清单同步更新）；② **B「太长只念摘要」能力虚构**（实为 2000 字符静默截断，触碰「不承诺不存在的能力」红线）；③ **修复状态/机制口径统一**（A 坑五解法改写为交付状态机、C "in progress" 改为已修待发版，否则 A 与 C、文章与 CHANGELOG 三方互斥）。

---

## 2. 质检清单逐项结论

### 2.1 事实核对（逐条）

| # | 断言 | 权威源 | 结论（位置→问题→修改建议） |
|---|---|---|---|
| 1 | 120s 工具窗口 | README:55、brief §7-2 | ✅ A:39/101、B:43、C:65/114、D(S5/Reddit 1/首评) 全部一致，无混用 |
| 2 | 100s LONG_TASK 定时器 | CHANGELOG「不再泄漏定时器」、review P1-1 | ✅ A:41「每个任务留一个 100 秒的 setTimeout」、C:72、D-Reddit 1 与权威源一致；B 有意不写（合规） |
| 3 | 180s sessionTimeoutMs | README:157 配置表 | ✅ A:41、C:71、D-Reddit 1 一致 |
| 4 | 2000 字上限 | README:208（characters）、brief §7-5 | ⚠️ A:77/101、C:48/98/114、D(S9) 正确；**B:47「太长只念摘要」错误（P0，见 §3.2）**；A/B 写「2000 字」、brief 用「2000 字符」，建议统一「2000 字符」（P2） |
| 5 | 25s ping / 600ms pong | CHANGELOG「断线不再等于挂断」「重连真正能用」 | ✅ A:63、B:45、C:94 一致 |
| 6 | 测试数 35 | CHANGELOG（801b2bf）现为 59；review 为 35/35（修前） | ❌ **P0：A:91、B:59、C:108、D:63、D:107 共 5 处需改**。口径必须标注修前/修后：35=0.1.4 评审基线（修前），43=P0 修复后，**59=当前发布版（实测 59/59）**。建议直接写发稿当天 `npm test` 实测数，或 A 用叙事口径「35 项起步，五个坑修完变 59 项」 |
| 7 | 端口 17861 | README:154 | ✅ A:99、B:27、C:34、D(S5) 一致 |
| 8 | Node ≥ 22.19 | README:61 | ✅ A:99、B:59、C:112、D(S5/小红书评论/首评) 一致 |
| 9 | 9 任务 2 播报 | review §二对账（.calls/.run-debug 日志）；CHANGELOG 已收录「9 个任务只有 2 个被念出来」 | ✅ 数字正确；⚠️ 「一个字没说」表述失真（P1，见 §3.1/3.3） |
| 10 | 断线=新 MOSS 会话但任务不停 | README:195-200、brief §7-3 | ✅ A:65（并明写禁「无缝续传」）、B:45、C:94、D-Reddit 4 一致，零违规 |
| 11 | doctor 边界 | README:138-143、brief §7-4（禁「全链路自检」） | ✅ A:101、C:108、D(S9) 正确；⚠️ B:27「自检……它都查」未带边界句（P2） |
| 12 | get_local_time=页面塞入死工具 | CHANGELOG「前端塞不进死工具了」 | ✅ A:49-53、C:88、D(S3/Reddit 3/小红书) 均明确「页面声明、relay 不实现」，未甩锅 MOSS |
| 13 | 前模型解法=工具+策略+「prompt 不是保证」 | README:205-207 | ✅ A:33、B:47、C:86 全部带「prompt，不是保证」；⚠️ B「压到少见」无度量（P2） |
| 14 | 「承诺收敛成一个真源」 | CHANGELOG「长任务只有一个承诺」（801b2bf） | ✅ A:43 现已成立（`lib/copy.mjs` 单源 + 迟到补播）；C:72 把 110s→2s 归因合并有误（P2） |

### 2.2 跨篇一致性 → 见 §4 表。结论：数字/机制/定位语/能力边界主体一致；3 处实质不一致（测试数、修复状态、五坑清单），其余为口径微差。

### 2.3 渠道纪律

| 项 | 结论 |
|---|---|
| V2EX 禁 AI 标注 | ✅ 到位：A 页眉「⚠️ 需真人改写后发布」+ A-notes §三逐条标注；D-S5 段内红字「⚠️ 必须真人改写（2025-07-27 规则）」；B-notes #5 覆盖转载情形。发布 gate 清晰 |
| 小红书禁外链 | ✅ S6 正文 0 链接、0 emoji（☎️ 仅封面）、安装信息放评论区；统一条目中 github.com 未进小红书正文，纪律已写明 |
| X 字数 ≤280 | ✅ 4 条实测 237/198/251/275 与标注一致；❌ **S3 换 `<link>` 真链接后必超限**（X 按 t.co 计 URL=23 字符：275−6+23=292）→ P1 |
| Reddit 调性 | ✅ 全英文踩坑体、结尾同行提问、不拉票、作者在线承诺；⚠️ r/LocalLLaMA 主题为本地模型，MOSS-Live 是托管 API（api.mosi.cn），离题删帖风险（P2，备选 r/AI_Agents / r/ChatGPTCoding） |
| Show HN 标题格式 | ✅ 5 条全部 `Show HN: … – …`（en dash）；终选实测 85 字符与标注一致 |

### 2.4 夸大风险

- ✅ 红线词全文零命中（grep 验证）：「无缝续传/无缝恢复/seamless resume」「完美打断」「全链路自检」「全文照念/无上限」「DeepSeek 的声音/DeepSeek's voice」「重写了音频栈」「100%」。「跟 agent 无缝长在一起」（B:53）指未来愿景而非产品承诺，可保留。
- ✅ 打断表述合规：「开口就停/立刻闭嘴/当场闭嘴」属 brief §7-6 认可替代词，全篇无「<100ms」类无实测数字。
- ❌ **B:47「太长只念摘要」= 把不存在的能力说成已有**（P0）。
- ⚠️ B:47「压到少见」= 无度量的有效性断言（review P1-2 明确「无度量」）；A:89「九成不是算力问题」= 修辞性统计，标题候选④同款，真人改写时勿再加数字口径。
- ⚠️ B 标题场景「挪会议」蕴含日历**写**能力，README 无此断言——须真人确认（B-notes #1 已列 gate），否则属「把未证实能力说成已有」。
- ✅ prompt 约束均如实标注「这是 prompt，不是保证」；计划中能力无一冒充已有（除「念摘要」）。

### 2.5 CTA 可执行性

- 链接：A/B/C 全部真实链接（GitHub/npm/platform.mosi.cn）✅；D 三处 `<link>` 占位 + Show HN 首评「Demo video: <link>」→ 发布前替换（D-notes 五-1 已列），**替换后须重数 S3 字数**。
- Issue/投票：A:105「Issue 里投票」+ A:106 案例征集 → 发稿前必须建好对应 Issue/模板，否则删「投票」二字（A-notes §二-4、§三均已列 ✅，作为发布 gate 执行）。
- 前置物料：90s demo 视频、打断 GIF、asciinema（D 全局纪律①、D-notes 五-2）——「无视频不发内容」纪律明确 ✅。
- 真人改写标注：A、D-S5 清晰且强硬 ✅；B 场景真实性确认、C 朗读校对均有标注 ✅。
- ❌ **B:61「打断一次」挑战步骤不可复现**（P1）：指令是「说『明天的会帮我看看几点』→ 等它开口播报天气时说『等等』」，但问会议之后不会凭空出现天气播报。

---

## 3. 逐篇问题清单

### 3.1 A《9 个任务丢了 7 个声音》（rounds/FINAL-blog-A.md）

**P0 必改**
1. **L91「插件带 35 项测试」** → 问题：修前口径，CHANGELOG（801b2bf）已明示 59 项、实测 59/59，掘金读者可当场 `npm test` 证伪 → 改「插件带 59 项测试」（以发稿当天实测数为准）。
2. **L81 坑五解法机制误述**「结果不再押注一次性回显——ack-then-commentary 路径下，子代理干完后结果经 commentary 送回，MOSS 补播报」 → 问题：真实修复是**交付状态机**（等回显 4 秒 → 超时幂等重试一次 → 仍无回显强制 `response.create` 兜底播报，所有路径写 `recordHistory('result')`；迟到结果才经 commentary 补播报，见 CHANGELOG「结果播报有了交付保证」）；现写法把慢路径当成通用解法，且与 C 的 "in progress" 互斥，「验尸报告」体裁最忌修复机制写错 → 改写见 §5-R3。

**P1 建议**
3. **L17「剩下 7 个，子代理明明干完了，电话那头一个字没说」** → 问题：与评审证据矛盾（用户听到过「安排上了/查到了告诉你」承诺，review §3.2 坏路径「61–191s 无任何**播报**」），也与本文 L39-43 坑二「它答应了，然后没下文」自相矛盾；丢的是「结果」不是「所有声音」→ 改「剩下 7 个，子代理明明干完了，结果一个字没被念回来」。
4. **L105「Issue 里投票」** → 问题：Issue 未建则 CTA 落空（gate）→ 发稿前建「你最想语音派的活」投票 Issue，或删「投票」。

**P2 锦上添花**
5. L89「九成不是算力问题」→ 建议「多半不是算力问题」，避免修辞数字被当统计口径引用（标题候选④同理）。
6. L77/101「2000 字」→ 与 brief 红线 #5 口径统一为「2000 字符」。
7. 全文无 B 的反向互指（B-notes §三-4 要求「A 发布时反向一句带过 B」）→ 在 L93「打第一通电话」段前加一句「想看它进日常的样子，另一篇《『办好了，挪到十点半了。』》」。
8. L101 边界清单 ✅ 与 A-notes「逐字保留数字，不得增删项」完全吻合，保持不动。

### 3.2 B《「办好了，挪到十点半了。」》（rounds-B/FINAL.md）

**P0 必改**
1. **L47「结果念回来有 2000 字上限，太长只念摘要」** → 问题：不存在「念摘要」机制——实为 `slice(0,2000)` **静默截断**（README:208、review P2-7「长报告被腰斩且无提示」），违反「不承诺不存在的能力」且触 brief §7-5 反向口径 → 改「结果念回来有 2000 字符上限，超了会被截断，完整内容留在对话里」。

**P1 建议**
2. **L61「打断一次」CTA 不可复现**（见 §2.5）→ 改「说一句『今天上海天气怎么样』，等它开口播报时来一句『等等，先说……』」（确定性触发），或「等它开口回话时来一句『等等』」。
3. **L15-17 标题场景「挪会议」**（标题/L17/L53 三处引用）→ 问题：隐含日历写操作能力（README 仅说子代理有 files/shell/web 工具）；B-notes #1 的真人确认是**发布 gate**：若真实发生的是「查日程+口头报新时间」，必须改写对白与标题，否则读者装上后复现失败 = 体验文最大翻车点 → 标题/开头保持真实对白，正文补一句能力交代（如「我的日程在本地日历文件里，子代理改的」）。
4. L39 走路场景「一段段念回来」→ 与 2000 字符截断口径微冲突 → 软化为「念了回来」或「把要点念回来」。

**P2 锦上添花**
5. L47「显式工具加会话策略压到少见」→ 无度量（review P1-2）→ 「明显收敛，但还是偶尔抢答」。
6. L27「跑一遍 `npm run doctor` 自检——链路、依赖、本地中继它都查」→ 补半句边界「（真实音频它测不了，要第一次通话才验）」，对齐 brief §7-4 与 A/C 口径。
7. L59「35 项测试」→ 同 P0-1 全局改数。

### 3.3 C *Ears and a mouth for DeepSeek Harness*（rounds-C/FINAL.md）

**P0 必改**
1. **L108 "The plugin ships with 35 tests"** → 同全局测试口径，改 "ships with 59 tests"（发稿实测数）。
2. **L80 "The fix (in progress)"** → 问题：修复已落地并写入 CHANGELOG「结果播报有了交付保证」，与 A 的「解法」叙述、D-S9 的 "retry/final-state design" 三方口径必须统一 → 改 "The fix matches the rest of the design: every hand-off is a promise with a deadline…（并在首评/评论预案把「fix in progress」口径改为「fixed in the release that just shipped」）"。若发稿时 0.1.4 尚未发 npm，则改 "The fix ships in 0.1.4"。

**P1 建议**
3. **L13 "the phone never said a word"** → 同 A-L17：承诺句是说了的，丢的是结果 → "the phone never said a word about the results" 或 "the results never made it into speech"。

**P2 锦上添花**
4. L72 "Consolidating to a single source … also fixed a leak: the test suite went from 110 seconds to 2 seconds" → 因果合并错误：110s→2s 归因于「任务结束即清 100 秒定时器」（CHANGELOG 原句），承诺单源是另一件事 → 拆成两句。
5. L13+L78 9→2 出现两次，C-notes §四称「正文只在中段用一次」→ 保留 L13 钩子，L78 改 "back to the ledger" 泛指（A 篇二爆前夜，数字装置留给 A）。
6. L108 doctor 边界漏「desktop shell iframe mic injection」（README:141），可加 "mic injection in the desktop shell"——非必须。

### 3.4 D 全渠道短文案包（rounds-D/FINAL.md）

**P0 必改**
1. **L63（S5）「仓库里 35 项测试」+ L107（S7）"35 tests"** → 同全局测试口径 → 改 59（发稿实测数）。

**P1 建议**
2. **L39（S3）`<link>` 占位** → 替换真链接后 292 字符（X 按 t.co 计 URL=23）超 280 → 与「5 traps: <link> · github.com/…」二选一删（建议删 ` · github.com/…` 保文章链接），替换后重数。
3. **L63（S5）五坑清单「（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句）」** → 第 5 坑应为 A 的第五章「回传断链（干完了却不吭声）」（转写只是其三层之一，且「9 丢 7」的主根因 deliverToolResult 不在清单里）→ 改「（120s 异步工具窗口、前模型抢答、死工具、断线重连、回传断链）」，或按 A 章节序「（前模型抢答、120s 窗口、死工具、断线、回传断链）」。
4. L138（S9）「Demo video: <link>」等 3 处占位 + 90s 视频/GIF/asciinema 前置 → 发布 gate（D-notes 五已列），照单执行。

**P2 锦上添花**
5. L24（S1 中间条⑤）英文 thread 里引中文标题「9 个任务丢 7 个声音」→ 英文化 "9 delegated tasks, only 2 results ever spoken"，且周一发 thread 时 A 尚未发布（周三二爆），只作证据不作钩子（D-notes 冠军论证已限此用法）。
6. L44（S4）标「266 字」实测 280（含换行 284）；L68（S6）标「245 字」实测 259（含换行 263）→ 均未超限，更新标注即可。
7. L12（S1）「条 1/3」歧义（thread 实为 7 条：头+5+末）→ 改「X 条目 1/3（thread 头）」。
8. Reddit 渠道适配（r/LocalLLaMA 离题风险）→ 备选 r/AI_Agents / r/ChatGPTCoding，或正文加一句本地/自托管角度。
9. S4（周二即刻）与 B（即刻承接）同周双帖 → 排期互斥：一短一长同日相邻发或间隔 ≥3 天，避免刷屏。

---

## 4. 跨篇一致性表

| # | 事实/口径 | A | B | C | D | 判定 |
|---|---|---|---|---|---|---|
| 1 | 测试数 | 35（L91） | 35（L59） | 35（L108） | 35（S5/S7） | ❌ 四篇同错：权威源现 59/59（P0-1，全局） |
| 2 | 回传修复状态 | 「解法」已给但机制误述（L81） | 不涉 | "The fix (in progress)"（L80） | "retry/final-state design"（S9） | ❌ 状态+机制三方互斥（P0-3） |
| 3 | 9 丢 7 的「声音」口径 | 「电话那头一个字没说」（L17） | 不写（有意） | "the phone never said a word"（L13） | "only 2 of 9 … spoken back"（S9，正确） | ⚠️ A/C 夸大，D 正确（P1） |
| 4 | 五坑清单 | 抢答/120s/死工具/断线/回传断链（L87） | — | 同类五 bug（章节序不同） | S1 顺序不同、**S5 第 5 坑错为「转写断在半句」** | ⚠️ S5 错位（P1-3） |
| 5 | 2000 字上限 | 「2000 字」 | 「太长只念摘要」❌ | "2,000 chars" | "2,000 chars" | ❌ B 能力虚构（P0-2）；「字/字符」统一（P2） |
| 6 | 120s/100s/180s | ✓ | ✓（120s） | ✓ | ✓ | ✅ 一致 |
| 7 | 25s/600ms、17861、Node≥22.19、platform.mosi.cn | ✓ | ✓ | ✓ | ✓ | ✅ 一致 |
| 8 | 断线=新会话+任务不停 | ✓（禁「无缝续传」） | ✓ | ✓（never "seamless resume"） | ✓（Reddit 4） | ✅ 一致 |
| 9 | 定位语「耳朵和一张嘴」/「嘴是 MOSS-Live，脑子是 DSH」 | ✓ L21/L101 | ✓ 标题/L25/L53 | ✓ L15/L59 | ✓ 口径条/小红书口语等价 | ✅ 一致，零漂移 |
| 10 | 标题体系 | 数字钩独占「9 丢 7」 | 对白钩 | 避用数字钩（标题）✓，正文 9→2 两次（notes 称一次） | 打断钩 + 「5 traps」呼应 A | ✅ 呼应成立；C 正文 9→2 收敛到一次（P2） |
| 11 | A↔B 互指 | ❌ 无 | ✓ L49 指向 A | — | — | ⚠️ 反向互指未落实（P2-7） |
| 12 | 发布顺序 | 二爆（周三） | 承接 | 先行（周一） | 时间表 L145-156 | ✅ 四份 notes 与 D 时间表一致 |
| 13 | 打断口令 | — | 「等等，先说 PR」 | "the caching bug first" | 「等等，先说缓存那个 bug」 | ⚠️ B 与 D 同投即刻、口令不同——须都是真实口吻（B-notes #2 gate）或统一 |

**A 与 C 踩坑重叠度判定：可接受。** 同五类 bug、同一组数字、同「110s→2s」句；但语言与渠道完全分离（中文 V2EX/掘金 vs 英文 dev.to/Show HN），C 有架构/ASCII/thin-wrapper 哲学层、A 有验尸叙事与五章小标题，C 已避用 A 的标题装置（候选 3 明令禁用 ✅）。约束仅两条：C 正文 9→2 留一处；发稿间隔按「C 先行→B→A 二爆」执行。

**D 与长文钩子内耗判定：不内耗。** D 冠军钩为打断钩，与 A 数据钩、B 对白钩三轨分立（D-notes 淘汰数据钩的论证成立）；唯 S1⑤ 复用 A 标题装置作证据、S3 挂 A 链接——按 P2 收敛即可。

---

## 5. 修改建议汇总（精确到句）

| # | 位置 | 原句 | 改为 |
|---|---|---|---|
| R1 | A:91 / B:59 / D:63 / D:107 / C:108 | 「插件带 35 项测试」「35 项测试」「仓库里 35 项测试」「35 tests」「ships with 35 tests」 | 统一为发稿当天 `npm test` 实测数（当前 **59**）：「插件带 59 项测试」/"ships with 59 tests"；A 亦可叙事化「35 项测试起步，五个坑修完变 59 项」。**同步更新 v1/index.md 事实红线清单里的「35 项测试」** |
| R2 | B:47 | 「结果念回来有 2000 字上限，太长只念摘要」 | 「结果念回来有 2000 字符上限，超了会被截断，完整内容留在对话里」 |
| R3 | A:81 | 「结果不再押注一次性回显——ack-then-commentary 路径下，子代理干完后结果经 commentary 送回，MOSS 补播报」 | 「结果不再押注一次性回显：回显 4 秒不来就带幂等 id 重发一次，仍不来就直接强推播报请求兜底，每条结果都落审计；长任务的迟到结果持续等，到了经 commentary 补播报」 |
| R4 | C:80 | "The fix (in progress) matches the rest of the design" | "The fix matches the rest of the design"（并在评论预案把 "fix in progress" 口径改为 "fixed in the release that just shipped"；若发稿时 0.1.4 未发 npm 则写 "The fix ships in 0.1.4"） |
| R5 | A:17 | 「剩下 7 个，子代理明明干完了，电话那头一个字没说。」 | 「剩下 7 个，子代理明明干完了，结果一个字没被念回来。」 |
| R6 | C:13 | "The subagents did the work; the phone never said a word." | "The subagents did the work; the phone never said a word about the results." |
| R7 | D:39（S3） | 「5 traps: \<link\> · github.com/HudsonHuang/dsh-moss-live」 | 「5 traps: \<link\>」（删 repo 后缀），替换真链接后按 t.co=23 重数 ≤280 |
| R8 | D:63（S5） | 「踩的五个坑（120s 异步工具窗口、前模型抢答、死工具、断线重连、转写断在半句）」 | 「踩的五个坑（前模型抢答、120s 异步工具窗口、死工具、断线重连、回传断链）」 |
| R9 | B:61 | 「说一句『明天的会帮我看看几点』，等它开口播报天气时来一句『等等』」 | 「先问一句『今天上海天气怎么样』，等它开口播报时来一句『等等，先说……』」（或「等它开口回话时来一句『等等』」） |
| R10 | B:39 | 「一段段念回来」 | 「把要点念回来」 |
| R11 | B:47 | 「（显式工具加会话策略压到少见，这是 prompt，不是保证）」 | 「（显式工具加会话策略明显收敛，但还是偶尔抢答——这是 prompt，不是保证）」 |
| R12 | C:72 | "Consolidating to a single source (and clearing the timer when a task settles) also fixed a leak: the test suite went from 110 seconds to 2 seconds." | "Consolidating the promise to a single source; separately, clearing the timer when a task settles fixed a leak that kept the test suite alive — 110 seconds to 2 seconds." |
| R13 | C:78 | "back to the ledger: 9 tasks, 2 spoken results" | "back to the ledger that started this: half our results never reached the user's ears"（9→2 只留 L13 一处） |
| R14 | A:89（及标题候选④） | 「九成不是算力问题」 | 「多半不是算力问题」 |
| R15 | A/B（L77、L101、L43、L47） | 「2000 字」 | 「2000 字符」（对齐 brief §7-5） |
| R16 | A:93 段前 | （无互指句） | 「想看它真正进日常的样子，另一篇《『办好了，挪到十点半了。』——我给 DeepSeek Harness 装了一副耳朵和一张嘴》写了那一面。」 |
| R17 | D:44 / D:68 | 「266 字」「245 字」 | 「约 280 字」「约 260 字」（实测校准） |
| R18 | B:27 | 「跑一遍 `npm run doctor` 自检——链路、依赖、本地中继（默认端口 17861）它都查。」 | 「……它都查（真实音频它测不了，麦克风要第一次通话才验）。」 |

---

## 6. 发布前 Gate 清单（逐项勾掉才可发）

1. **发版**：push → `v0.1.4` tag → OIDC 发布 → `npm install dsh-moss-live` 实测拿到含修复版本；`RELEASE-0.1.4.md` 检查单按 59/59、CHANGELOG 11-16 重跑。**发版前任何一篇都不得上线**（CTA 装到的将是 0.1.3 无修复版）。
2. **测试数字**：发稿当天 `npm test` 实测数写入 4 篇 5 处 + v1/index.md 清单。
3. **V2EX**：A、D-S5 完成真人改写（未改写不发）。
4. **B 场景真实性**：标题对白「挪到十点半」、做饭/走路场景、贴周报、通话时长逐条真人确认（B-notes §四）；不实即改写。
5. **Issue**：建「你最想语音派的活」投票 Issue + 「干完了但没被播报」案例征集模板；否则删 A:105「投票」。
6. **视觉前置**：90s demo 视频、打断 GIF、面板截图、asciinema（D-notes 五-2）；S9 `<link>` 替换。
7. **链接与字数**：D 三处 `<link>` 替换后重数 S3 ≤280。
8. **C 评论预案**：口径从 "fix in progress" 更新为已修（随 0.1.4 发布）。

---

## 附：本报告证据索引

- 测试态演进：35/35（`docs/review-2026-11-16.md` §二）→ 43/43（`60a0e19` +8 项 `test/delivery.test.mjs`）→ **59/59**（`CHANGELOG.md`「`npm test` 共 59 项」+ 本报告两次实跑）。
- 交付状态机事实：`60a0e19` 提交说明 + `vendor/runtime/server.mjs`（`RESULT_ACK_TIMEOUT_MS` 4s、`pendingAcks`、幂等重试、强制 `response.create`）。
- 承诺单源事实：`lib/copy.mjs`（`LONG_TASK_PROMISE`/`LATE_RESULT_GIVE_UP`）+ `index.js:222` `waitWithLateRecovery`。
- npm 状态：`npm view dsh-moss-live` → latest 0.1.3（0.1.4 未发布）。
- 字数实测：S1 237 / S1 末条 198 / S2 251 / S3 275（换链接后 292）/ Show HN 终选 85 / Reddit 标题 130 / Reddit 正文 315 词 / S9 221 词（与标注一致）；S4 280、S6 259（标注 266/245 有偏差）。
- 红线词 grep：「无缝续传/无缝恢复/seamless/完美/全链路自检/全文照念/无上限/DeepSeek 的声音/DeepSeek's voice/重写了音频栈/100%」四篇零命中（B:53「无缝长在一起」为未来愿景，判合规）。

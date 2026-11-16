# LAUNCH-BOOK — dsh-moss-live 发布手册（可执行版）

> **用法**：从上往下照着做。每一步标注了物料、耗时和操作要点；所有动作由**你手动执行**（本手册不代替任何发布动作，也不自动提交任何内容）。
> **一句话产品定位**：给 DeepSeek Harness 多了一副耳朵和一张嘴——MOSS-Live 管「听 + 说 + 打断」，DSH 管「想 + 做」，中间一次 `dsh_task(objective)`。**口径红线：嘴是 MOSS-Live，脑子是 DSH；不写「DeepSeek 的声音」。**
> **代码仓库**：`/Users/juju/Desktop/ear/research/voice-conversation/dsh-speech-agent`（GitHub `HudsonHuang/dsh-moss-live`，npm `dsh-moss-live`）
> **视频物料库（只读引用）**：`/Users/juju/Desktop/moss-video-lab/`（下文简写 `VID/`）
> **配套材料（本目录及兄弟目录，均只读引用）**：
> - 发布就绪检查 [RELEASE-0.1.4.md](RELEASE-0.1.4.md)｜目录提交 [directories.md](directories.md)｜awesome PR [awesome-pr.md](awesome-pr.md)｜截图清单 [shot-list.md](shot-list.md)
> - 中文踩坑长文 [../blog/rounds/FINAL-blog-A.md](../blog/rounds/FINAL-blog-A.md)｜体验文 [../blog/rounds-B/FINAL.md](../blog/rounds-B/FINAL.md)｜英文深挖 [../blog/rounds-C/FINAL.md](../blog/rounds-C/FINAL.md)｜全渠道短文案 [../blog/rounds-D/FINAL.md](../blog/rounds-D/FINAL.md)
> - 质检 [../blog/QA-REPORT.md](../blog/QA-REPORT.md)｜修复记录 [../blog/FIXES.md](../blog/FIXES.md)｜视频总纲 [../video/scripts-v2/production-brief-v2.md](../video/scripts-v2/production-brief-v2.md)
>
> ⚠️ **全书总闸门**：**npm 0.1.4 没上 npm 之前，任何一篇内容都不发**（CTA `npm install dsh-moss-live` 在 0.1.3 上装到的是无修复版本，见 FIXES.md §六）。发版即解锁全渠道。

---

## 1. 一页总览：发布顺序总表

> 排期以「修断点（npm → 目录）→ 放量（Show HN → 中文 → 竖版 → 长尾）」两段展开。时间窗来自 rounds-D 发布时间总表；「北京」= Asia/Shanghai。**负责人一栏全部是你，手动执行。**

| Step | 时间建议 | 做什么 | 物料（点开即用） | 预计耗时 | 负责人 |
|---|---|---|---|---|---|
| **Step 0** | 发布前一晚 | 走完 **§2 硬检查清单 H1–H12**：复测 59/59、替换 `<link>` 占位、真人改写 V2EX 两处、B 案场景确认、建投票 Issue、备好 Show HN 缩短版标题 | 本手册 §2 | 2–3 h（V2EX 改写另计 1–2 h） | 用户（手动） |
| **Step 1** | 发版日上午 | **npm 0.1.4 发布**：push 全部未推送提交（当前 **10 个**，HEAD `801b2bf`）→ 打 `v0.1.4` tag → OIDC workflow 自动 publish → 发布后验证 | [RELEASE-0.1.4.md](RELEASE-0.1.4.md) §6（A 前置检查 / B 发布 / C 验证 / D 回滚） | 20 min + 等 CI 5–10 min | 用户（手动） |
| **Step 2** | 发版日午后 | **awesome-dsh-plugin PR**（dshmarket 唯一上游，评审周期最长，最先排队）：fork → 只加 1 个 yml → 开 PR | [awesome-pr.md](awesome-pr.md) §2 yml 全文 + §3 PR 文案 + §5 步骤 | 20 min + 等人工评审（数天） | 用户（手动） |
| **Step 3** | 与 Step 2 同半天并行 | **1024Store 提交**（Agent Skill 一键提，自动合并、当天见效）＋ **dshbase/dshfind 复查**（0.1.4 发后仍 404 就发排查 issue） | [directories.md](directories.md) §3（1024Store）、§2（dshbase 行动项） | ≤30 min + 30 min | 用户（手动） |
| **Step 4** | **北京周一 08:00 窗口**（UTC 周一 00:00） | **Show HN + dev.to 同发**：Show HN 发帖（缩短版标题）→ 2 分钟内自贴首评 → 同窗发英文深挖文 rounds-C（dev.to）→ **15 分钟内**跟发 X thread（S1）→ 在线回评 3–4 h | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S8 标题 + S9 首评；[rounds-C/FINAL.md](../blog/rounds-C/FINAL.md) 全文；S1 thread | 1 h 发布 + 3–4 h 在线 | 用户（手动） |
| **Step 5** | 北京周二 12:00–13:00 | **即刻 / 少数派**：即刻发 S4 短贴（评论区置顶仓库链接）；少数派发体验文 blog-B《「办好了，挪到十点半了。」》 | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S4；[rounds-B/FINAL.md](../blog/rounds-B/FINAL.md) 全文 | 40 min | 用户（手动） |
| **Step 6** | 北京周三 09:00–10:00 | **V2EX / 掘金（真人改写后）**：V2EX「分享创造」发 blog-A 真人改写版（开头段用 S5 骨架改写）→ 掘金转载同文（封面按掘金规格） | [rounds/FINAL-blog-A.md](../blog/rounds/FINAL-blog-A.md) 全文；[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S5 骨架 | 1 h（改写在 Step 0 完成） | 用户（手动） |
| **Step 7** | 北京周六 11:00–13:00 | **小红书 / 抖音竖版**：小红书 S6 图文（禁外链，安装写评论区）；抖音/B 站 story 挂竖版片（D-final 26s / V-final 24s **已交付**） | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S6；视频见 §4 | 40 min + 上传 20 min | 用户（手动） |
| **Step 8** | 长尾（贯穿全周） | **Reddit / X 长尾**：Reddit S7（美东周二–周四 09:00–11:00 = UTC 13:00–15:00，首小时在线）；X S2 架构单推（北京周一 21:00）；X S3 踩坑单推（北京周三 20:00，与 blog-A 二爆同窗，挂长文链接） | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S7 / S2 / S3 | 每条 20 min + 回评 | 用户（手动） |

**排期互斥提醒**（rounds-D 末）：S4（周二即刻）与 blog-B 同周双帖——一短一长同日相邻发，或间隔 ≥3 天。rounds-D 原表把 Reddit 排在周二同窗；本手册归入长尾批次，若想守原表可提前到 Step 5 同日，二选一即可。**X S1 thread 与 Show HN 同窗（+15 min）不等长尾**，已在 Step 4 内。

**每步完成后打勾**：`Step 1 ☐ → Step 2 ☐ → Step 3 ☐ → Step 4 ☐ → Step 5 ☐ → Step 6 ☐ → Step 7 ☐ → Step 8 ☐`

---

## 2. 发布前硬检查清单（H1–H12，逐项勾掉才发）

> 汇总 RELEASE-0.1.4.md §6A、QA-REPORT.md §6 gate、FIXES.md §八、rounds-D/FINAL-notes.md §五的全部硬性前置。**共 12 项。**

### H1. `npm test` 复测 = 59/59
- [ ] 发布当天在仓库根跑 `npm test`，实测数必须写进发布记录。**口径 = 发稿实测数**（当前 59/59，2026-11-16 实测）。
- ⚠️ [RELEASE-0.1.4.md](RELEASE-0.1.4.md) 里的「35/35」是 0.1.4 评审基线旧口径，**已过时**（QA-REPORT §0 明示）；照它 §6A 重跑一遍，但测试数以 59/59 为准。
- 若实测不是 59/59：同步改 4 篇文案 5 处（A:91、B:59、C:108、D S5/S7）+ `promo/blog/v1/index.md` 事实清单，口径一律写发稿当天实测数（FIXES.md §八-6）。
- [ ] `npm run selftest` 通过（mock 假上游，不耗 key）；（推荐）`npm run doctor` 真实握手一遍（顺手产截图素材）。

### H2. CTA 与版本对应（总闸门）
- [ ] 所有含 `npm install dsh-moss-live` 的 CTA 以 **0.1.4 已上 npm** 为前置（FIXES.md §六）：`npm view dsh-moss-live dist-tags` → `latest: 0.1.4` 才能开闸发内容。
- [ ] 干净目录冒烟：`npm install dsh-moss-live@0.1.4` 装到的是含「结果播报交付保证/重连/通话记录」修复的版本（验证方法见 RELEASE-0.1.4.md §6C）。
- [ ] 文中「已修复，随 0.1.4 发布」的表述此时成立；C 篇评论预案不得出现 "fix in progress"。

### H3. 占位符替换清单（`<link>` / `<repo>` 汇总）
- [ ] 以下占位逐个替换并复核：

| # | 占位符 | 位置 | 待填内容 | 替换后检查 |
|---|---|---|---|---|
| 1 | `<link>` | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) L39（S3 X 踩坑单推）`5 traps: <link>` | 中文踩坑长文 URL（V2EX 或掘金版《9 个任务丢了 7 个声音》） | 按 X t.co=23 计 = **253 字符 ≤280**（已验证，余量 27）；**勿再加回 ` · github.com/...` 后缀**（FIXES §三-1） |
| 2 | `<link>` | 同文件 L24（S1 thread 中间条⑤，可选挂长文） | 同上长文 URL（该条只作证据不作钩子，周一发 thread 时 A 尚未发布） | 挂不挂均可；挂了不计 280（独立成条） |
| 3 | `<link>` | 同文件 L138（S9 Show HN 首评）`Demo video: <link>` | **90s demo 视频 URL**（A 片上传后的链接，见 §4） | 无字数约束 |
| 4 | `<repo>` | 发布文案中**无** `<repo>` 占位（A/B/C/README 的仓库链接已写死 `github.com/HudsonHuang/dsh-moss-live`）；仅 `VID/PROTO-NOTES.md:91` 命令模板有 1 处 `<repo>` | 视频生产命令模板的仓库绝对路径（如 `/Users/juju/Desktop/ear/research/voice-conversation/dsh-speech-agent`） | 仅影响视频再生产，不影响发布 |
| 5 | （非尖括号）Show HN 标题 | [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) S8 | 若 HN 提交页限 80 字符 → 用缩短版（见 H7） | 提交页实际计数为准 |
| 6 | （非尖括号）`wss://` 端点 | [../video/scripts-v2/script-C.md](../video/scripts-v2/script-C.md) C-10 镜 | 画面打码或用占位（视频画面素材，非文案） | C-final 已交付，发布前按此处理 |

### H4. V2EX 真人改写（未改写不发）
- [ ] blog-A 全文（[rounds/FINAL-blog-A.md](../blog/rounds/FINAL-blog-A.md)）**真人改写**：保留五坑结构、事实数字、CTA 三件套，换成你的口头语、补真实细节。V2EX 全站禁 AI 生成文字（2025-07-27 规则）。
- [ ] rounds-D **S5 开头段**（[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) L56-64）只是素材骨架，同样必须真人改写后再贴。
- [ ] 掘金若发同文，一并用改写版；改写不得增删事实数字（A-notes 红线）。

### H5. B 案场景确认
- [ ] 逐条真人确认 [rounds-B/FINAL.md](../blog/rounds-B/FINAL.md) 的场景真实性（FINAL-notes §四）：标题对白「办好了，挪到十点半了。」、开车/做饭/走路三场景、贴周报、通话时长。
- [ ] 「挪会议」隐含**日历写能力**（README 无此断言）：若真实发生的是「查日程 + 口头报新时间」，必须改写标题/对白并在正文补能力交代（如「我的日程在本地日历文件里，子代理改的」），**不得凭空写能力**。
- [ ] 打断 CTA 用确定性触发版（已改好）：「先问一句『今天上海天气怎么样』，等它开口播报时来一句『等等，先说……』」。
- [ ] B 与 D-S4 同投即刻、打断口令不同（「等等，先说 PR」vs「等等，先说缓存那个 bug」）——须都是真实口吻，或统一其一。

### H6. 投票 Issue 先建
- [ ] 发 blog-A **前**在 GitHub 仓库建两个 Issue/模板（A:105、A:106 CTA 指向它们）：
  1. 「你最想语音派的活」**投票 Issue**（开车/做饭/健身房场景，Issue 里投票）；
  2. 「干完了但没被播报」**案例征集模板**。
- [ ] 若不想建：删 A:105 的「投票」二字再发（二选一，CTA 不能落空）。

### H7. Show HN 标题用缩短版（≤80 字符）
- [ ] rounds-D S8 终选 `Show HN: dsh-moss-live – give DeepSeek Harness a voice you can interrupt mid-sentence` 为 **85 字符**；HN 提交页常被引述的上限是 80 字符（FIXES §八-1）。**提交前在提交框确认**；超限就用缩短版：
  - `Show HN: dsh-moss-live – give DeepSeek Harness an interruptible voice`（≈ 72 字符）
- [ ] 备用标题 2–5 号（S8）留作 follow-up 换角度用，**勿同日重复发帖**。

### H8. 发布链路核对（Step 1 前置）
- [ ] `git status` 干净；`git log origin/main..main` 确认是预期的未推送提交——**当前 10 个**（`f43848a` → … → `90e56a5` → `60a0e19` → `9ca83c2` → `e4809db` → `801b2bf`）。⚠️ [RELEASE-0.1.4.md](RELEASE-0.1.4.md) 的「6 个提交 / HEAD `90e56a5`」是旧快照（之后又落了 P0 交付保证与 P1/P2 加固 4 个提交），以 `git log` 实测为准。
- [ ] `npm view dsh-moss-live dist-tags` → `latest: 0.1.3`（防止同版本被抢占；若已出现 0.1.4 立即停下排查）。
- [ ] npmjs.com → dsh-moss-live → Settings → Trusted Publishing：仓库 `HudsonHuang/dsh-moss-live`、workflow `publish.yml`、environment 一致；仓库 Secrets 无 `NPM_TOKEN` 混淆项。
- [ ] CHANGELOG 0.1.4 日期现为 **2026-11-16**（与条目内容一致，RELEASE 文档中「2026-11-12」为旧记录，不用改仓库）。
- [ ] tag 打在已推送的 `main` HEAD（当前 `801b2bf`）上：`git tag v0.1.4 && git push origin v0.1.4`。

### H9. 视觉物料前置（无视频不发内容）
- [ ] **90s/39s demo 视频**已上传并拿到可外链 URL（喂 H3-3 的 S9 `<link>`）：`VID/out/cuts/A-final-platform.mp4`。
- [ ] **打断 GIF/动图**（X S1、即刻、小红书的「打断钩」配图）：从 `VID/shots/final/shot-03-bargein.png` 或 REC-02 素材（`VID/clips/README.md`）截取/导出。
- [ ] **面板/文章截图**齐：`VID/shots/final/shot-01..06.png`（6 张定稿，已拍）。
- [ ] asciinema cast + README 架构 ASCII（Show HN 首评附件）：架构 ASCII 用 rounds-C 文首的三层图；asciinema 可用 `shot-06-setup.png`/doctor 输出替代或补录。

### H10. C 评论预案与红线词复查
- [ ] rounds-C 评论预案口径已从 "fix in progress" 改为「已修复，随 0.1.4 发布 / fixed, shipping in 0.1.4」（FIXES §一 P0-3 已改，发稿时再扫一眼）。
- [ ] 四篇 + D 包红线词 grep 零命中：「无缝续传/seamless resume」「完美打断」「全链路自检」「念摘要」「DeepSeek 的声音/DeepSeek's voice」「重写了音频栈」「100%」。
- [ ] 修复机制三方一致（A 坑五 / C / D-S9）：等回显 4s → 幂等重建重试一次 → 强制兜底播报，全路径 `recordHistory('result')`。

### H11. 渠道纪律复查
- [ ] **小红书**：正文 0 外链、0 emoji（唯一 ☎️ 在封面大字）；「怎么装」写评论区第一条（`npm install dsh-moss-live`、Node ≥ 22.19、需要 MOSS key）。
- [ ] **X**：4 条字数实测 S1 237 / S1 末条 198 / S2 251 / S3（换链接后）253，均 ≤280。
- [ ] **Reddit**：不拉票；作者首小时在线回评；离题就切备选（见 §5）。
- [ ] **Show HN / Reddit**：作者在线 3–4 h / 1 h 逐条回评时段已预留。

### H12. 隐私检查
- [ ] 所有截图/录屏/GIF 无 `.moss-api-key`、`.relay-token`、真实邮箱、macOS 路径用户名 `/Users/juju`（裁切或打码，shot-list §四-4）。
- [ ] 通话记录配图用真实 `calls/20261111-*` 数据前检查脱敏。

---

## 3. 逐渠道物料卡

> 每卡 = 贴什么 / 配什么 / 封面 / 标题 / 时间 / 注意。「文案」优先直接复制 rounds-D/FINAL.md 对应段；长文直接贴各 FINAL 全文（V2EX 两处用真人改写版）。

### 3.1 Show HN（Step 4 主阵地）
- **文案**：标题用 [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S8**（缩短版见 H7）；正文即提交链接指向仓库；**首评 2 分钟内自贴 S9 全文**（含「9 丢 2」证据线、交付保证机制、Known limits）。
- **配图/附件**：90s demo 视频链接（`VID/out/cuts/A-final-platform.mp4` 上传后 URL）＋ README 三层架构 ASCII（rounds-C 文首）＋ asciinema/doctor 截图 `VID/shots/final/shot-06-setup.png`。
- **封面**：无封面概念；仓库 README 首图 `docs/panel.png` 是落地页第一印象，可顺手换 `VID/shots/final/shot-01-panel.png`（不换也行）。
- **标题**：`Show HN: dsh-moss-live – give DeepSeek Harness an interruptible voice`（≤80 字符版）。
- **时间**：北京周一 08:00（UTC 周一 00:00 窗口）。
- **注意**：先自曝边界再给试用路径（S9 已内建）；3–4 h 在线逐条回评；反馈「怎么用」→ 补 S8 备用 2 号 follow-up，「架构」→ 3 号，「坑」→ 4 号；勿同日重复发帖；勿拉票。

### 3.2 dev.to（Step 4 同窗）
- **文案**：[rounds-C/FINAL.md](../blog/rounds-C/FINAL.md) 全文（英文深挖 *Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue*，约 1,760 词）。发布前**朗读校对一遍**；跨发个人博客时把「Take the first call」结尾换一句个人话。事实已锁死，不得加 README/CHANGELOG 之外的数字。
- **配图**：三层架构 ASCII（文内已含）＋ `VID/shots/final/shot-03-bargein.png`（打断瞬间）＋ `VID/shots/final/shot-06-setup.png`（doctor 全绿）。
- **封面**：`VID/out/covers/cover-2.png`（概念排版「MOSS 管听和说 / DSH 管想和做」——最贴英文技术文定位）。
- **标题**：Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue。
- **时间**：北京周一 08:00 与 Show HN 同窗发。
- **注意**：文中 "The fix is done and ships with 0.1.4" 口径不许漂移；9→2 数字只在开篇钩子出现一次。

### 3.3 X / Twitter（Step 4 跟发 + Step 8 长尾）
- **文案**：[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S1**（thread 头 + 中间条①–⑤ + 末条）、**S2**（架构单推）、**S3**（踩坑单推）。
- **配图**：S1 配 90s 视频或打断 GIF（`VID/shots/final/shot-03-bargein.png` 导出的动图）；S2 配 ASCII 架构图；S3 配日志/面板截图 `VID/shots/final/shot-04-task.png`。
- **封面**：无；动图即封面。
- **标题**：S1 thread 头 "Hold up — the caching bug first." …（237 字符）。
- **时间**：S1 = Show HN 后 15 分钟内（周一 08:15 档）；S2 = 北京周一 21:00；S3 = 北京周三 20:00（与 blog-A 二爆同窗，挂长文 `<link>`）。
- **注意**：S3 换真链接后 253 字符（t.co=23），**勿加回 repo 后缀**；被引用转发挤爆就换 S1 末条（198 字符）；thread ⑤ 的「9 delegated tasks, only 2 results ever spoken」只作证据不作钩子。

### 3.4 即刻（Step 5）
- **文案**：[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S4**（约 280 字，前 12–18 字是打断现场，原样保留）。
- **配图**：打断 GIF 或 `VID/shots/final/shot-01-panel.png` 面板截图 ×1。
- **封面**：单图即封面，用 shot-03 打断帧最佳。
- **标题**：即刻无标题，正文开头「「等等，先说缓存那个 bug。」我一开口，它后半句直接咽了回去。」即钩子。
- **时间**：北京周二 12:00–13:00（产品安利社 / 工程师的日常）。
- **注意**：CTA 落点 = 评论区置顶仓库链接；与 blog-B 同周双帖遵守互斥提醒（同日相邻发或间隔 ≥3 天）；首小时在线回评。

### 3.5 少数派（Step 5）
- **文案**：[rounds-B/FINAL.md](../blog/rounds-B/FINAL.md) 全文（体验文《「办好了，挪到十点半了。」——我给 DeepSeek Harness 装了一副耳朵和一张嘴》，约 1,650 字）。前提：**H5 场景确认已完成**。
- **配图**：`VID/shots/final/shot-01-panel.png`（面板「在听」）＋ `shot-05-history.png`（通话记录/历史抽屉，呼应「挂断后自动生成通话记录」）＋ `shot-03-bargein.png`（打断）。
- **封面**：`VID/out/covers/cover-2.png` 或 shot-01 面板图（少数派横图 16:9/3:2 均可）。
- **标题**：「办好了，挪到十点半了。」——我给 DeepSeek Harness 装了一副耳朵和一张嘴（对白原样保留）。
- **时间**：北京周二（与即刻同日相邻发，或间隔 ≥3 天二选一）。
- **注意**：B 篇内指向 blog-A 的互指句已加（「另一篇《9 个任务丢了 7 个声音》」）——A 周三才发，**少数派版发布时该句可写「明天发」或延迟到周三后发**，避免死链。

### 3.6 V2EX「分享创造」（Step 6，真人改写后）
- **文案**：[rounds/FINAL-blog-A.md](../blog/rounds/FINAL-blog-A.md) 的**真人改写版**；开头段用 [rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S5** 骨架改写（保留打断钩、分工口径、五坑清单、CTA 三件套）。**⚠️ 未改写不发（H4）。**
- **配图**：2–3 张真实截图：`VID/shots/final/shot-03-bargein.png`、`shot-04-task.png`、`shot-06-setup.png`。
- **封面**：V2EX 无封面；首图用 shot-03。
- **标题**：9 个任务丢了 7 个声音：给 DeepSeek 打电话踩的五个坑（28 字，掘金 15–35 字内 ✅）。
- **时间**：北京周三 09:00–10:00。
- **注意**：V2EX 全站禁 AI 稿，改写换口头语 + 补真实细节；文末两问（投票 Issue + 「干完了但没被播报」案例）依赖 H6 先建好；边界清单（一次一通 / 120s ack / 2000 字符 / doctor 不测真实音频）逐字保留。

### 3.7 掘金（Step 6，二爆同渠道）
- **文案**：与 V2EX 同一改写版全文（可掘金先行或后行，标题同）。
- **配图**：同 V2EX 3 张 + `shot-05-history.png`（通话记录，0.1.4 新卖点）。
- **封面**：掘金宽屏 JPG/PNG/GIF ≤5MB——`VID/out/covers/cover-1.png`（打断钩子「随时/插话」大字）点击意图最高。
- **标题**：同 3.6。
- **时间**：北京周三（V2EX 后 1–2 h 转载，或周四上午）。
- **注意**：掘金允许外链，CTA 保留 GitHub + npm 安装命令。

### 3.8 小红书（Step 7）
- **文案**：[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S6**（约 260 字「过程/反差」体，5 段碎段）。
- **配图**：3:4 封面（面板特写 + 大字「给 DeepSeek 打电话☎️」）＋ 内页 2–3 图（`shot-01`/`shot-03`/`shot-04` 裁 3:4）。
- **封面**：自制成 3:4——底图 `VID/shots/final/shot-01-panel.png` 裁切 + 大字「给 DeepSeek 打电话☎️」（☎️ 是全篇唯一 emoji）。
- **标题**：给 DeepSeek 打电话，它说到一半闭了嘴（口语自拟，正文开头即钩子）。
- **时间**：北京周六 11:00–13:00（周末长尾）。
- **注意**：**禁外链**（正文 0 链接）；「怎么装」写评论区第一条（`npm install dsh-moss-live`、Node ≥ 22.19、需要 MOSS key）；竖版文字落绿区 X 60–960 / Y 210–1480。

### 3.9 抖音 / B 站 story（竖版，Step 7）
- **文案/视频**：竖版片已交付（`D-final` 26s / `V-final` 24s，见 §4.3）。
- **配图/封面**：`VID/out/covers/cover-1.png`（打断钩子）。
- **标题**：「等等」一声，它说到一半的话停了 #AI #编程 #语音（口语自拟）。
- **时间**：北京周六 11:00–13:00 与小红书同窗。
- **注意**：竖版安全区 X 60–960 / Y 210–1480，钩子字幕 Y 280–340；评论区置顶安装命令；**B 站横版封面用 cover-1（16:10 裁切，≥1146×717）**。

### 3.10 B 站（横版，A 主片）
- **视频**：`VID/out/cuts/A-final-platform.mp4`（39s 主片终版）+ 字幕 `VID/out/cuts/A-final.zh.srt`（中文单语）或 `A-final.srt`（中英双语）。
- **封面**：**`VID/out/covers/cover-1.png`（推荐 B 站）**；备选 cover-2（讲定位）/cover-3（品牌收束）。
- **标题**：给 DeepSeek Harness 装了副耳朵和嘴：随时打断，随时派活（自拟，含关键词）。
- **时间**：Step 4 同周任意（建议周一晚或周六）。
- **注意**：B 站封面 16:10，16:9 会被裁——cover-1 导出 1920×1200 或留安全边；简介贴仓库 + npm 安装命令。

### 3.11 Reddit r/LocalLLaMA（Step 8；备选 r/AI_Agents / r/ChatGPTCoding）
- **文案**：[rounds-D/FINAL.md](../blog/rounds-D/FINAL.md) **S7**（标题 130 字符 + 正文 319 词，纯文本帖）。
- **配图**：纯文本帖不配图；如需可在评论贴 demo 视频链接。
- **标题**：Say "wait" and it shuts up mid-word — full-duplex speech in front of an agent harness, and the 5 traps that almost killed the demo。
- **时间**：美东周二–周四 09:00–11:00（UTC 13:00–15:00）。
- **注意**：作者首小时在线回评；勿拉票；r/LocalLLaMA 主题是本地模型而 MOSS-Live 是托管 API，**若触离题删帖立即转备选 sub**；文字体最不依赖视频——**视频延期时最先发的就是这条**。

---

## 4. 视频物料清单（路径表）

> 全部路径在 `VID/ = /Users/juju/Desktop/moss-video-lab/`。A 案已终版验收（**节奏 9 / 美学 8.5 / 声音 9，全量 QC 通过，0 阻断**，见 `VID/specs/qc-A.md` v4 终版验收表）。

### 4.1 成片 / 字幕 / 封面（可直接用）

| 物料 | 路径 | 说明 / 用途 |
|---|---|---|
| **A 主片（平台版）** | `VID/out/cuts/A-final-platform.mp4` | 39s 终版，CRF23 / 9.9MB，**各渠道上传用这版**；Show HN/dev.to/B 站/即刻/X 全用它 |
| A 主片母版 | `VID/out/cuts/A-final.mp4` | CRF18 / ~144MB 母版，裁切/重编码（竖版、GIF、封面截帧）的源 |
| 字幕（中英双语） | `VID/out/cuts/A-final.srt` | 22 条 cue，英文渠道/双语字幕上传用 |
| 字幕（中文单语） | `VID/out/cuts/A-final.zh.srt` | B 站/即刻/抖音上传用 |
| 封面 ×3 | `VID/out/covers/cover-1.png` | **打断钩子**（冷开场帧 + 切音竖线 +「随时/插话」大字）——**B 站推荐**、掘金、抖音；点击意图最高 |
| | `VID/out/covers/cover-2.png` | 概念排版（「MOSS 管听和说 / DSH 管想和做」）——dev.to / 少数派等讲定位的渠道 |
| | `VID/out/covers/cover-3.png` | 电话意象（心跳环 + wordmark）——尾板/头像/品牌位复用 |
| 高清截图 ×6 | `VID/shots/final/shot-01-panel.png` … `shot-06-setup.png` | 面板/在说/打断/任务 chip/历史记录/doctor 全绿（**已拍**，对应 shot-list §一 #1–#6）；拼图 `VID/shots/contact-sheet.png` |
| README 首图 | `docs/panel.png`（仓库内，726×950） | 现用；可选换 shot-01 |

### 4.2 素材台账与 QC 证据（备查/再剪）

| 物料 | 路径 | 说明 |
|---|---|---|
| 素材台账 | `VID/clips/README.md` | REC-01~14 真实面板录屏定稿素材 + a/b 候选 + 对轴 meta（打断冷开场 REC-02、挂断落盘 REC-05、ack→commentary REC-10 等） |
| 逐镜 QC 拼图 | `VID/out/qc/A-contact-v4.png`（23/23 镜）、`VID/out/qc/A-v4-check-items.png` | 终版逐镜核对证据 |
| 对轴/响度报告 | `VID/out/qc/A-drift-v4.json`（max 0.437s）、`VID/out/qc/A-mix-v4/`、`VID/specs/qc-A.md` | 验收表：-14.3 LUFS / -1.1 dBTP、字幕 44/44 帧、SFX 30/30 |
| 脚本 | `promo/video/scripts-v2/script-A..D/S/V.md` + [production-brief-v2.md](../video/scripts-v2/production-brief-v2.md) | 六案脚本与美术/字幕/TTS 总纲（红线 §7 事实口径） |

### 4.3 派生片（已全部交付，2026-11-16）

| 物料 | 路径 | 规格 | 挂载渠道 | 状态 |
|---|---|---|---|---|
| **C-final**（极客炫技版） | `VID/out/cuts/C-final-platform.mp4`（母版 `C-final.mp4` + `C-final.srt`） | 63s，三层架构动画 + dsh_task 深挖；QC 节奏8/美学8.5/声音8.5，C-17 BGM 压点生效、豆腐块归零 | Show HN 评论补充 / B 站 / Reddit r/commandline | ✅ 已交付 |
| **D-final**（竖版 meme 版） | `VID/out/cuts/D-final-platform.mp4`（母版 `D-final.mp4` + `D-final.srt`） | 26s 竖版 9:16「我给 DeepSeek 打了个电话」；QC 8.5/8.5/8.5，D-12 构图已修 | 抖音 / 即刻 / X / B 站 story | ✅ 已交付 |
| **S-final**（打点短片） | `VID/out/cuts/S-final-platform.mp4`（母版 `S-final.mp4` + `S-final.srt`） | 18s：打断钩子 + payoff + CTA，四句大字踩 128BPM 拍线（偏差 0.00s）；QC 9/8/9 | X / 即刻 / 朋友圈，排在博客/长片前打认知 | ✅ 已交付 |
| **V-final**（竖版长版） | `VID/out/cuts/V-final-platform.mp4`（母版 `V-final.mp4` + `V-final.srt`） | 24s 竖版 9:16 获客片，20s 完播结构 + 三连踩点；QC 8/8/9，禁放区零信息 | 小红书 / 抖音 / B 站 story | ✅ 已交付 |

---

## 5. 风险与备案

| # | 风险 | 处置 / 备案 | 阻塞发布？ |
|---|---|---|---|
| 1 | **dshbase 404 未收录**（`dsh-plugin` topic 自 11-11 就在，5 天未收录属异常） | 0.1.4 发布后复查 dshbase/dshfind；仍 404 就**发一个合并 issue**：问扫描周期与过滤条件（归档/fork/缺 description 均可能被过滤），附 topic 截图、仓库 + npm 链接（agent-ear 有 issue #324 先例，[directories.md](directories.md) §2） | ❌ 不阻塞，目录通道照跑 |
| 2 | **MOSS 上游问题需 issue/回帖** | 上游限制/现象（120s 异步工具窗口、demo 页 `session.update` 塞死工具 `get_local_time`、回显无超时）如被用户问到或需跟进，在 MOSS-Live / `@mossai/mosslive` 仓库提 issue 或回帖说明「已在中继侧绕过」；口径：**嘴是 MOSS-Live，脑子是 DSH**，评论区出现「DeepSeek 的声音」类误读统一回这句 | ❌ 不阻塞 |
| 3 | **评审遗留 P2 清单**（[../../docs/review-2026-11-16.md](../../docs/review-2026-11-16.md)） | P0/P1 已全修（交付状态机、委派审计、subagent 契约测试）；P2-1/2/3/4 已随 0.1.4「杂项加固」处理（日志 2MB×3 轮转、令牌迁出包目录、时区不再硬编码、`/speech/calls` 路由加 token/Origin 校验）。**遗留 P2-5～P2-14 不阻塞发布**：静态目录前缀绕过、面板定时器/多窗口、2000 字符截断提示、超时常量三处不一致、结果缓存 120s 语义、通话记录伪 user 消息、locale 硬编码中文、单会话绑定抢跑、平台差异文案、`runInSubagent` 无超时——排入 0.1.5（review 批次 3/4，约 4–5 人日） | ❌ 不阻塞 |
| 4 | **Show HN 标题超 80 / 沉帖** | 提交页实测标题长度，超限用 H7 缩短版；沉帖按 S8 换角度规则用备用 2/3/4 号发 follow-up（勿同日重复） | ❌ 备案即可 |
| 5 | **r/LocalLLaMA 离题删帖**（MOSS-Live 是托管 API，非本地模型） | 立即转备选 r/AI_Agents 或 r/ChatGPTCoding（S7 文案不变）；或正文加一句本地/自托管角度 | ❌ 备案即可 |
| 6 | **X S3 换链接超 280** | 已删 ` · github.com/...` 后缀，换真链接后 253 字符（t.co=23）留 27 余量；万一仍挤爆换 S1 末条（198 字符） | ❌ 备案即可 |
| 7 | **视频延期（C/D/S/V 未出）** | 已消除：A/C/D/S/V 五支终版全部交付（2026-11-16） | ✅ 已解决 |
| 8 | **B 案场景翻车**（挪会议被读者复现失败） | H5 确认不了就改写标题/对白 + 正文补能力交代；宁可改写不硬发——体验文最大翻车点 | ⚠️ 仅阻塞 B 篇（少数派/即刻 B 版） |
| 9 | **V2EX 判 AI 稿** | H4 真人改写是硬前置；被质疑就补真实细节（联调日志、做饭/开车场景）二次编辑；不改写不发 | ⚠️ 仅阻塞 V2EX/掘金 |
| 10 | **npm 发布事故** | 版本号不可覆盖、**绝不重发 0.1.4**；一般事故 `npm deprecate dsh-moss-live@0.1.4 "<原因>"` 后修完发 0.1.5；严重事故 72h 内可 unpublish（留记录）；tag 打错且 workflow 未跑完才 `git tag -d v0.1.4 && git push origin :refs/tags/v0.1.4`（RELEASE-0.1.4.md §6D） | ❌ 备案即可 |
| 11 | **口径漂移**（「DeepSeek 的声音」「无缝续传」「念摘要」回潮） | 发布后评论区巡查，统一回口径句；FIXES.md §五防回退红线（不得写回「太长只念摘要」） | ❌ 备案即可 |
| 12 | **CHANGELOG 日期旧记录干扰** | 仓库 CHANGELOG 0.1.4 日期已是 2026-11-16；[RELEASE-0.1.4.md](RELEASE-0.1.4.md) 中「日期 2026-11-12 / 35/35」是旧快照，按 H1/H8 以仓库现状为准 | ❌ 不阻塞 |

---

### 附：发布日 10 分钟速查（Step 1 命令块）

```bash
cd /Users/juju/Desktop/ear/research/voice-conversation/dsh-speech-agent
git status && git log origin/main..main          # 10 个未推送提交，HEAD=801b2bf
npm test                                          # 59/59（H1）
npm run selftest                                  # 链路自检
npm pack --dry-run                                # 38 files / 140.3 kB（对照 RELEASE §4）
npm view dsh-moss-live dist-tags                  # latest: 0.1.3
git push origin main
git tag v0.1.4 && git push origin v0.1.4          # 触发 publish.yml（OIDC）
# Actions 跑完后：
npm view dsh-moss-live dist-tags                  # latest: 0.1.4
npm view dsh-moss-live@0.1.4 dist.attestations    # 有 provenance
```

> 全部绿了 → 回 §1 打勾 Step 1，开闸进入 Step 2。

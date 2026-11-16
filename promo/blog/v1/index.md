# dsh-moss-live 博客四篇 v1 — 对比与发布顺序

> 产品：**dsh-moss-live**（GitHub [HudsonHuang/dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live)，npm `dsh-moss-live`）
> 定位一句话（不许漂移）：**给 DeepSeek Harness 多了一副耳朵和一张嘴。**
> 口径纪律：MOSS 管「听 + 说 + 打断」，DSH 管「想 + 做」，中间一次 `dsh_task(objective)`；「嘴是 MOSS-Live，脑子是 DSH」；不写「DeepSeek 的声音」。
> 事实红线：所有产品数字只取自 README / CHANGELOG / LAUNCH / 推广调研（120s 工具窗口、100s 任务定时器、180s 回报时限、2000 字符回传上限、25s keepalive、600ms pong 接管、**59 项测试（2026-11-16 实测 59/59，出处 CHANGELOG.md 0.1.4）**、端口 17861、Node ≥ 22.19）。四篇成稿均已按此核对，改稿时不得新增未经实测的数字。

---

## 四篇对比

| | [blog-A.md](blog-A.md) | [blog-B.md](blog-B.md) | [blog-C.md](blog-C.md) | [social-D.md](social-D.md) |
|---|---|---|---|---|
| **标题** | 给 DeepSeek 打电话：把 MOSS-Live 接进 DSH 的五个坑 | 我给 DeepSeek Harness 装了一副耳朵和一张嘴 | Giving DeepSeek Harness ears and a mouth: anatomy of a thin voice wrapper | 全渠道短文案包（X×3、即刻、V2EX、小红书、Reddit、Show HN×5+首评） |
| **叙事角度** | 踩坑叙事：五个坑各自「现象→根因→解法→教训」 | 体验叙事：开车/做饭/走路三个真实场景 + 克制的边界自白 | 架构深挖：三层结构、why thin wrapper、async tool 设计 | 短钩子矩阵：每条只放一个钩子 + 一个 CTA |
| **语言 / 字数** | 中文 ~2,600 字 | 中文 ~1,900 字 | 英文 ~1,700 词 | 中英混合，单条 ≤280 字符 / ≤300 字 |
| **目标渠道** | V2EX「分享创造」/ 掘金 | 即刻 / 少数派 / 个人博客 | dev.to / Show HN 配套 | X、即刻、V2EX、小红书、r/LocalLLaMA、Show HN |
| **阅读时长** | 9–11 分钟 | 6–8 分钟 | 7–9 分钟 | 20–60 秒/条 |
| **钩子** | 「Demo 很顺，但这篇不发广告——发踩坑」 | 「厨房里我一手面粉……打字是不可能打字的」 | 「The wrapper is pure glue between two systems — and almost every bug lived in that glue」 | 死工具致电话永远沉默 / 「给 DeepSeek 打电话」 |
| **CTA** | npm install + 评论区聊坑 | npm install + GitHub 提最想语音派的活 | npm install + 告诉我什么坏了 | 统一仓库 + `npm install dsh-moss-live` |
| **信任度来源** | 同行可逐条验证的踩坑细节（CHANGELOG 全有出处） | 真实使用场景 + 不藏短板 | 架构图 + 诚实边界 + doctor「不测什么」 | Show HN 首评先自曝边界 |
| **最大风险** | V2EX 禁 AI 稿，未真人改写会被删 | 场景复述若加戏（编数字）会翻车 | 技术点讲错（数字已核对） | 单条发散，梗红产品不红 |

## 推荐发布顺序

> 总原则（推广调研结论）：**紧凑闭环 > 全渠道轰炸**；视频是所有内容渠道的前置；先修分发断点（npm 0.1.4 发布、awesome-dsh-plugin PR），再放内容。

| 步骤 | 发什么 | 渠道 | 配套 |
|---|---|---|---|
| **0. 前置（半天）** | npm 0.1.4 + awesome-dsh-plugin PR | npm / 插件目录 | 没有这一步，所有内容的转化落点是空的 |
| **1. D 先行** | [social-D.md](social-D.md) 的 Show HN 标题 + 首评 + **[blog-C.md](blog-C.md)** 同发 | Show HN（北京周一 08:00 窗口）+ dev.to | C 是 Show HN 的配套长文；作者在线 3–4 小时回评；附 90s 视频 + asciinema |
| **2. B 承接** | [blog-B.md](blog-B.md) + D2 即刻短文案 | 即刻（产品安利社）→ 少数派 / 个人博客 | 即刻前 12–18 字不改；配打断 GIF；评论区置顶仓库 |
| **3. A 二爆** | [blog-A.md](blog-A.md)（真人改写后） | V2EX「分享创造」→ 掘金 | V2EX 必须真人改写（全站禁 AI 稿）；掘金标题 15–35 字、代码块标语言；A 的五个坑可拆 3–5 条 X 单推（D1/3） |
| **4. 长尾** | D4 小红书 / D5 r/LocalLLaMA / @tianyi thread 自荐 | 小红书、Reddit、X | 小红书禁站外链接，只做「过程/反差」体不导流；Reddit 用踩坑体、作者首小时在线 |

**为什么是这个顺序**：英文技术圈（Show HN + C）先建立「可验证的工程可信度」，中文体验文（B）把可信度翻译成使用欲望，踩坑长文（A）在中文技术社区二次引爆并吃掘金 SEO 长尾，短文案（D）全程穿插做切片分发。A 内容最硬但最依赖真人改写与社区语境，适合在已有讨论基础后发；B 最安全最普适，适合承接 Show HN 带来的关注。

## 各篇事实核对清单（改稿时对照）

- 「120s」只指 **MOSS 异步工具窗口**；「任务多久回报」是 **180s（sessionTimeoutMs）** 策略；历史上还有过每任务 **100s** 定时器（已修，顺带修泄漏，测试 110s→2s）——三者不得混用。
- 「断线重连」= 新 MOSS 会话 + **DSH 任务不中断**；不得写成「会话续传 / 无缝恢复」。
- `get_local_time` 是**页面塞进来的死工具**（relay 不实现），解法是「不实现的工具丢掉」——不是 MOSS 的 bug。
- 「前模型自答」的解法是 **显式工具 + 会话策略**，且注明「这是 prompt，不是保证」。
- 回传上限 **2000 字符**（超限静默截断，完整内容留在对话里——无「自动摘要」能力，不得写「太长只念摘要」）；一次一通电话；doctor **不测**真实音频/麦克风/真子代理/计费。
- 回传修复状态统一口径：**已修复，随 0.1.4 发布**（不得写 "fix in progress" /「设计中」）。机制以 CHANGELOG 0.1.4 为准：交付状态机（等回显 4s 超时 → 幂等重建重试一次 → 强制兜底播报），全路径 `recordHistory('result')` 落盘；长任务承诺统一「跑完了我把结果说给你」+ 迟到补播。**npm 当前为 0.1.3，所有 `npm i dsh-moss-live` CTA 以 0.1.4 发版为前置。**
- 测试数字口径：**59 项（2026-11-16 实测 59/59）**；历史口径 35=0.1.4 评审基线（修前）、43=P0 修复后，仅限叙事中引用，不作发布口径。
- 声音归属：**嘴是 MOSS-Live，脑子是 DSH**；不写「DeepSeek 的声音」、不写「重写了音频栈」。
- 与 agent-ear 分工：实时对话归本插件，离线文件精剪归 agent-ear——每篇至多一句带过。

## 文件清单

| 文件 | 内容 |
|---|---|
| [blog-A.md](blog-A.md) | 踩坑叙事长文（五个坑） |
| [blog-B.md](blog-B.md) | 产品发布体验文（三场景） |
| [blog-C.md](blog-C.md) | 英文技术深挖（三层架构 + ASCII 图） |
| [social-D.md](social-D.md) | 全渠道短文案包 |
| index.md | 本文件：对比 + 发布顺序 + 事实核对清单 |

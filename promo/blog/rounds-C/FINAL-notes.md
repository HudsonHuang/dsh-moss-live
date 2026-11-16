# FINAL-notes.md — blog-C (English deep-dive) 发布说明

> 定稿：[FINAL.md](FINAL.md) ｜ 四版对比：[comparison.md](comparison.md) ｜ 逐轮改动：[v2/changelog.md](v2/changelog.md) · [v3/changelog.md](v3/changelog.md) · [v4/changelog.md](v4/changelog.md)

---

## 一、对比结论（Round 1）

四个变体沿三条维度拉开：**opening hook**（problem-first / architecture-first / postmortem-first / demo-first）、**tone**（engineering blog / case study / essay）、**depth 分布**（async+delivery 加权 / 三层均衡 / delivery 加权 / thin-wrapper 哲学加权）。

| 维度（权重） | A problem-first | B architecture-first | C postmortem-first | D demo-first |
|---|---|---|---|---|
| Hook 20% | 9.0 | 7.5 | 9.0 | 8.5 |
| Pacing 20% | 8.5 | 7.5 | 8.0 | 8.5 |
| Technical credibility 25% | 9.0 | 9.5 | 8.5 | 7.5 |
| Engagement 15% | 8.5 | 7.0 | 8.0 | 9.0 |
| CTA 10% | 9.0 | 8.5 | 8.5 | 8.0 |
| Factual accuracy 10% | 9.5 | 9.5 | 9.0 | 9.0 |
| **加权总分** | **8.88** | **8.23** | **8.48** | **8.33** |

**冠军：variant-A（problem-first / engineering blog）**。理由：唯一同时做到 Show HN 式钩子（demo 很美、日志很脏）+ 深挖契约完整（三层架构、async tool 设计、缝里 bug）+ 9→2 新证据只花一次且不抢姊妹篇 FINAL-blog-A 的验尸叙事（互认不重复）。C 的 delivery-guarantee 段落是最强捐赠素材，但以 9→2 为标题脊梁会与 A 篇撞车；B 适合做精度参考；D 的"打断它说话"意象与"two clocks"句法是最佳句子捐赠。

## 二、四轮改动

| 轮次 | 目标 | 改了什么 |
|---|---|---|
| **R2** | title + first 200 words | 标题倒装：定位语 "Ears and a mouth for DeepSeek Harness" 前置、钩子从句后置（可搜索 + 可截断）；开头三段重组：9→2 台账成为钩子载荷（去掉加粗），删除 "half the results vanished" 的提前剧透，新增一句 tour（三层→120s→delivery gap→seam rules），把钩子变成契约。首段 ~180 词 |
| **R3** | pacing / cut fluff | 正文 1,668 → 1,610 词（−3.5%）：合并 delivery 段的元叙述句；dead-tools 段删去与 delivery 段重复的 "spinner vs silence" 对比；删"把全文复述一遍"的五点 recap，只留抽象句；"honesty rule" 并入 fixes 段；删三连修辞中的 "exactly like a human would"。ASCII 图、409/zombie/reload 细节、全部数字均保留 |
| **R4** | technical precision + CTA + titles | "budget"→"window"（对齐事实口径）；"and friends"→"and the other echo frames"；"2"→"2 seconds"；补回被挤掉的 transcript state machine 段（`transcript-state.js`、`done` 权威、2000 字符上限公开）；CTA 独立成 "Take the first call" 节：装机要求（Node ≥ 22.19）→ MOSS key → 电话按钮 → "interrupt it mid-sentence" → "tell me what breaks" + 仓库链接 + 一个评论驱动问题（你的 last mile 在哪丢句子）；产出 5 个标题候选 |

## 三、最终标题（5 候选，详见 [v4/changelog.md](v4/changelog.md)）

1. **Ears and a mouth for DeepSeek Harness: almost every bug lived in the glue** ← **推荐**（dev.to 主发）
2. The glue is the product: giving DeepSeek Harness ears and a mouth（个人博客 / RSS 备选）
3. 9 tasks, 2 spoken results: delivery guarantees in a voice front-end（⚠️ 与姊妹篇 FINAL-blog-A 标题装置撞车，配套发布时禁用）
4. I gave my coding agent a phone — and the bugs lived in the glue（Show HN 正文体，配 social-D 用）
5. Ack now, deliver later: wiring full-duplex voice to an agent harness（长尾 / 系列标题储备）

## 四、发布建议（dev.to + Show HN）

- **时机**：与 social-D 的 Show HN 标题 + 首评**同发**，北京周一 08:00 窗口（对应美西周日下午，HN 流量爬坡段）。dev.to 定时与 Show HN 提交对齐在 10 分钟内，Show HN 页面放 dev.to 链接，dev.to 文首放仓库链接。
- **前置**（半天）：npm 0.1.4 发布 + awesome-dsh-plugin PR——没有这步，内容转化落点是空的。**CTA 生效以 0.1.4 发版为前置**：npm 当前为 0.1.3，`npm install dsh-moss-live` 在 0.1.4 发布前装到的是无修复版本；所有含 `npm i dsh-moss-live` 的 CTA 均以此为前置条件。
- **配套**：90s 视频 + asciinema；作者在线 3–4 小时回评。HN 首评（social-D 已备）先自曝边界：一次一通、2000 字符上限、嘴是 MOSS-Live。
- **评论预案**：最可能的三类提问——① "为什么不用 Realtime API / 自建音频栈？" → 引 "Why a thin wrapper" 节；② "结果丢了修了吗？" → 引 "Why delivery guarantees matter" 节，口径固定为 **已修复，随 0.1.4 发布（fixed, shipping in 0.1.4）**，不得再说 "fix in progress"；③ "和 X 项目什么区别？" → 一句话："ears and a mouth for DeepSeek Harness——我们只写 relay + 一个工具 + 子代理 runner"。
- **姊妹篇排期**：C（英文）先行建立工程可信度 → B（中文体验）承接 → A（中文踩坑）二爆。A 篇标题已占用 "9 个任务丢了 7 个声音" 装置，C 篇正文只在中段用一次 9→2 事实，标题避用（候选 3 禁用的原因）。

## 五、human-touch 标注

- ✅ **发布前朗读校对一遍**（英文成稿、节奏已调，但作者语气需真人过一遍；dev.to 不禁 AI 稿，但 Show HN 读者对 AI 腔敏感）。
- ✅ **若转个人博客**：把 "Take the first call" 的评论驱动句换成一句个人经历（例如真实接电话的场景），保留其余。
- ✅ **数字红线**：全部数字（120s / 180s / 100s / 2000 字符 / 25s·600ms / **59 tests（2026-11-16 实测 59/59）** / 17861 / Node ≥ 22.19 / 110s→2s / 409）已在 `../v1/index.md` 清单核对，发布时**不得新增任何未实测数字**；9→2 台账必须保持过去式（"we hit"），修复状态口径统一为 **已修复，随 0.1.4 发布**（"The fix is done and ships with 0.1.4"），不得写回 "fix in progress"。
- ⚠️ **语气红线**：不写 "DeepSeek 的声音"（嘴是 MOSS-Live）；不写 "无缝恢复"（重连 = 新 MOSS 会话，任务不中断）；`get_local_time` 是页面塞的死工具，不是 MOSS 的 bug。
- 📌 **发布当天**：把 dev.to canonical 指向仓库 README 的话术保持一致；Show HN / dev.to / X 三处 CTA 统一为 `npm install dsh-moss-live` + 仓库链接。

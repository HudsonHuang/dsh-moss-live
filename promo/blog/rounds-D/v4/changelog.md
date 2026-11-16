# v4/changelog.md — Round 4 改动记录（CTA 一致性 + Show HN 终选 + 首评完善）

## 一、CTA 一致性（本轮主任务）

**统一前（v3）的问题**：X 三条 CTA 各挂各的（thread 建议 / 短链 / 文末链接）；即刻只说「求拍砖」没说体验什么；V2EX 结尾只有「反馈砸我」；小红书只说「评论区见」；Reddit 结尾只有征评；首评 CTA 只有 install。转化动作、体验动作、互动问题三样东西各渠道不齐。

**统一后（v4）的 CTA 体系**：

| 层级 | 内容 | 落点 |
|---|---|---|
| 转化（统一） | `npm install dsh-moss-live` → github.com/HudsonHuang/dsh-moss-live | 除小红书外每条 1 处，不重复 |
| 体验动作（统一） | 「先试打断，再派一个活」/ "cut it off mid-word first, then delegate one real task" | 即刻、V2EX、小红书、Reddit、Show HN 首评、X thread 末条 |
| 互动问题（中文统一） | 「你最想语音派出去的活是什么？」 | 即刻、V2EX、小红书 |
| 互动问题（英文统一） | "what would you delegate to a phone-first agent?" | X thread 末条、Reddit（追加）、Show HN 首评 |
| 例外 | 小红书禁外链：转化降级为「怎么装…展开在评论区」口播，互动问题照常 | S4 |

**逐条改动**：
- X 1/3：不放 CTA（thread 信号条）；CTA 主落点移到配套的 **thread 末条**（新增，198 字符）。
- X 2/3：文末补仓库直链（251 字符）。
- X 3/3：`<link>` 后补 ` · github.com/HudsonHuang/dsh-moss-live` 双落点（275 字符，贴着 280 上限，引用转发时优先用 thread 末条）。
- 即刻：「哪里做得糙，求拍砖」→「先试打断，再派一个活。你最想语音派出去的活是什么？评论区聊，哪里做得糙也求拍砖」（266 字）。
- V2EX：结尾「反馈砸我」→ 体验动作 + 统一问题 + 仓库直链（真人改写时保留这三样）。
- 小红书：「展开讲在评论区」→「怎么装、五个坑都展开在评论区。你最想语音派出去的活是什么？」（无外链）。
- Reddit：repo 行补 `install with npm install dsh-moss-live, press the phone button, and try cutting it off mid-word first`；结尾征评句后追加统一英文问题。

## 二、Show HN 五标题终选

| 排序 | 标题 | 判定 |
|---|---|---|
| 🏆 1（发布用） | `Show HN: dsh-moss-live – give DeepSeek Harness a voice you can interrupt mid-sentence` | 产品名 + what it does + barge-in 硬钩三要素齐；85 字符；v3-1 的 `cut the voice mid-sentence` 改成 `a voice you can interrupt mid-sentence`（英语更自然，钩子不变） |
| 2 | `Show HN: One phone button for DeepSeek Harness – talk, barge in, delegate via a single dsh_task call` | 备用：动作最具体；缺产品名 |
| 3 | `Show HN: MOSS-Live in front of DeepSeek Harness – ears, mouth, barge-in; the harness keeps thinking` | 备用：分工最清楚；双品牌名门槛 |
| 4 | `Show HN: Ears and a mouth for DeepSeek Harness – a thin voice wrapper and its 5 traps` | 备用：与长文《9 个任务丢了 7 个声音》联动的踩坑预告位 |
| 5 | `Show HN: “Wait — the caching bug first” – a voice front end for an agent harness that stops talking` | 备用：引语钩最强但无产品名、搜索性差 |

> 换角度规则：若首日反馈集中在「怎么用」用 2 号补发 follow-up；集中在「架构」用 3 号；集中在「坑」用 4 号。

## 三、Show HN 首评完善

- **结构定稿**：作者自报 → demo 现场（先试打断）→ 是什么（thin wrapper + 分工 + glue 三件套）→ 学到的三件事 → 试用路径（install / Node ≥ 22.19 / MOSS key / 体验动作）→ Known limits → 统一英文问题。
- **新增内容**：① 「it's the one thing a voice demo can't fake」一句钉死 barge-in 钩子；② 吸收 variant-B 数据佐证线：`during integration only 2 of 9 delegated tasks were ever spoken back`——**数据做证据、不做钩子**，不与中文长文标题重复；③ Known limits 补 `the doctor doesn't test real audio`（index.md 事实清单明列）；④ 补 Node ≥ 22.19 与体验动作。
- **长度**：221 词 ≈ 1.5 分钟（限 1–2 分钟 ✅）。

## 四、校验（脚本实测）

| 条目 | 字符/字数 | 限值 |
|---|---|---|
| X 1/3（thread 信号条） | 237 字符 | ≤280 ✅ |
| X 2/3（+仓库直链） | 251 字符 | ≤280 ✅ |
| X 3/3（+双落点） | 275 字符 | ≤280 ✅（贴上限，见上表备注） |
| X thread 末条（CTA 主落点） | 198 字符 | ≤280 ✅ |
| 即刻 | 266 字 | ≤300 ✅ |
| Reddit 标题 | 130 字符 | ≤300 ✅ |
| Reddit 正文 | 315 词 | 1.5–2 分钟 ✅ |
| Show HN 标题 ×5 | 85 / 100 / 99 / 85 / 99 字符 | ≤100 ✅ |
| Show HN 首评 | 221 词 | 1–2 分钟 ✅ |

**事实红线复核**：本轮新增的数字仅 Node ≥ 22.19、2000 字、9→2（variant-B 佐证线），全部出自 index.md 允许清单 / FINAL-blog-A 既有账本；口径「嘴是 MOSS-Live，脑子是 DSH」各条无漂移。

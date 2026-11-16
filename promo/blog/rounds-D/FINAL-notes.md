# FINAL-notes.md — 终版说明（rounds-D 全过程备忘）

> **产物**：[FINAL.md](FINAL.md)（可直接复制发布的终版文案包，逐条标注平台/字数/发布时间）。
> **过程**：v1 四变体 → [v1/comparison.md](v1/comparison.md)（rubric 选冠军）→ [v2](v2/final.md)（开头 15 字/词重写）→ [v3](v3/final.md)（逐平台调性长度）→ [v4](v4/final.md)（CTA 一致性 + Show HN 终选 + 首评完善）。

## 一、四包钩子差异与冠军

| 变体 | 钩子 | 加权分 | 结局 |
|---|---|---|---|
| A 打断体验钩 | 「等等，先说缓存那个 bug」当场掐断 MOSS 话音 | **9.13** | **冠军**，进入 2–4 轮迭代 |
| B 数据悬念钩 | 9 个任务丢了 7 个声音（9 派 2 回） | 8.63 | 亚军；数据线以「证据」身份进入 Show HN 首评与 Reddit |
| C 反差梗钩 | 「我给 DeepSeek 打了个电话」 | 8.28 | 淘汰；梗传播快但「DeepSeek 的声音」口径误读风险最贵 |
| D 极简产品钩 | 「给 DeepSeek Harness 多了一副耳朵和一张嘴」 | 8.10 | 淘汰；其边界句式与标题结构被 Show HN 终选吸收 |

**冠军理由**：barge-in 是语音 demo 唯一硬钩子（30% 权重维度满分段）；「等等，先说缓存那个 bug」是现成冷开场素材且可二创；唯一在 X/即刻/小红书/Reddit/Show HN 五种调性不换内核的包；与姊妹成果不内耗——数据钩已沉淀为中文长文标题，短文案再用即重复。

## 二、四轮改动一览

| 轮次 | 任务 | 关键改动 |
|---|---|---|
| Round 2 | 每条开头 15 字/词重写 | 10 处开头重写（X×3、即刻、V2EX、小红书、Reddit 标题+正文、Show HN ×5、首评）；`Hold up` 换 `Wait`、`silence` 提主语、「咽了回去」换「闭嘴」、Reddit 标题改结果前置；接缝最小调整 5 处全部记录 |
| Round 3 | 逐平台调性与长度精修 | X 压到 214–237 字符留转发余量；即刻去 markdown 反引号、236 字；V2EX 补「中继为什么存在」+3 个可复现数字；小红书 3 段拆 5 段 + 封面大字；Reddit 五条压「论点+解法」、289 词；Show HN 标题 85–100 字符去重 |
| Round 4 | CTA 一致性 + Show HN 终选 + 首评完善 | CTA 三层体系（转化/体验动作/互动问题）全渠道对齐，小红书降级为评论区口播；Show HN 终选 `Show HN: dsh-moss-live – give DeepSeek Harness a voice you can interrupt mid-sentence`（85 字符，2–5 号按场景顺延）；首评定稿 221 词，补「9 丢 2」证据线 + doctor 边界 |

## 三、事实核对（对照 v1/index.md 清单，全部通过）

| 数字/表述 | 出处 | 使用位置 |
|---|---|---|
| 120s 异步工具窗口 | README/CHANGELOG 清单 | X thread①、V2EX、Reddit 1、Show HN 首评 |
| 100s 任务定时器（已修） | 清单（与 180s 不混用） | Reddit 1（"two competing report timers"） |
| 180s 回报时限 | 清单 | Reddit 1 |
| 2000 字符回传上限 | 清单 | Show HN 首评 Known limits |
| 59 项测试（2026-11-16 实测 59/59）/ mock selftest | 清单（CHANGELOG 0.1.4） | V2EX、Reddit、首评 |
| 回传修复=已修复，随 0.1.4 发布（等回显 4s → 幂等重建重试一次 → 强制兜底播报，全路径 recordHistory 落盘） | CHANGELOG 0.1.4 | Show HN 首评（"fixed now, shipping with 0.1.4"，不得写 "retry 设计中"） |
| Node ≥ 22.19 / 端口 17861 | 清单 | V2EX、首评、小红书评论区口播 |
| 9 个任务只有 2 个被播报 | FINAL-blog-A 既有账本 | Show HN 首评（证据线，非钩子） |
| get_local_time 死工具 | 清单（页面塞入、relay 不实现） | X 3/3、小红书、Reddit 3 |
| 一次一通电话 / doctor 不测真实音频 | 清单 | Show HN 首评 Known limits |
| 「嘴是 MOSS-Live，脑子是 DSH」 | 口径纪律 | 全渠道每条（小红书/V2EX 用「声音是 MOSS 的，活是 DSH 干的」口语等价） |

**未编造任何新数字**；「先试打断，再派一个活」「你最想语音派出去的活」为行动号召文案，不含事实主张。

## 四、渠道纪律自查

- ✅ X：4 条（thread 头 + 末条 + 2 单推）全部 ≤280 字符（237 / 198 / 251 / 253——S3 为换真链接后按 t.co=23 计，已删 repo 后缀留余量）
- ✅ 即刻：约 280 字（实测 278，≤300），前 12–18 字是打断现场
- ✅ 小红书：0 外链、正文 0 emoji（唯一 ☎️ 在封面建议）、口语碎段、「展开评论区」承载安装信息
- ✅ V2EX：每处均标注 ⚠️ 需真人改写（全站禁 AI 稿）；骨架保留事实与 CTA 三件套
- ✅ r/LocalLLaMA：全英文、踩坑体、结尾问同行经历不拉票、作者首小时在线
- ✅ Show HN：五标题全部 `Show HN: … – …` 格式；首评先自曝边界再给试用路径

## 五、发布前待办（占位符与前置）

1. **`<link>` 三处替换**：X 3/3（长文链接）、S1 thread 中间条可挂长文、Show HN 首评 demo 视频链接。替换后 S3 按 t.co=23 计 = 253 字符（≤280，留 27 字符余量），无需再改正文。
2. **前置物料**（无视频不发内容，推广调研结论）：90s demo 视频、打断 GIF、面板截图、asciinema cast、README 架构 ASCII。
3. **转化落点前置**：npm 0.1.4 发布 + awesome-dsh-plugin PR（index.md 步骤 0）——没有这一步所有 CTA 落空。**CTA 生效以 0.1.4 发版为前置**：npm 当前为 0.1.3，`npm install dsh-moss-live` 在 0.1.4 发布前装到的是无修复版本；所有含 `npm i dsh-moss-live` 的 CTA 均以此为前置条件。
4. **V2EX 真人改写**：必须完成后再发；正文接中文踩坑长文《9 个任务丢了 7 个声音：给 DeepSeek 打电话踩的五个坑》改写版。
5. **同窗联动**：Show HN 与 rounds-C 英文深挖文同窗发（dev.to）；周三 V2EX 与 FINAL-blog-A 二爆同窗；X 3/3 踩坑单推挂长文链接。

## 六、风险与回退

- **X 3/3 余量已留（换真链接后 253 字符）**：若被引用转发挤爆，换 thread 末条（198 字符）；正文已删 ` · github.com/...` 后缀，勿再加回。
- **Show HN 标题被拒/沉帖**：按 v4 换角度规则用 2/3/4 号补发 follow-up，勿同日重复发帖。
- **「打断」钩需视觉佐证**：X 条 1、即刻、小红书均配打断 GIF/视频；若视频延期，先发 Reddit（文字体最不依赖视频）。
- **口径漂移监控**：发布后评论区若出现「DeepSeek 的声音」类误读，统一回复口径句（嘴是 MOSS-Live，脑子是 DSH）。

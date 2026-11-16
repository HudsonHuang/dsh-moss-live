# v2/changelog.md — Round 2 改动记录（开头 15 字/词重写）

> **范围**：冠军包 variant-A 的 7 个渠道位，每条只动开头 15 字（中文）/ 15 词（英文）；接缝处为保通顺的最小调整单独标注。正文其余部分逐字沿用 v1。

| # | 条目 | v1 开头（原） | v2 开头（新） | 改动理由 |
|---|---|---|---|---|
| 1 | X 1/3 Thread 开头 | `Wait — first, the caching bug." MOSS-Live stops mid-word, instantly. That's the demo: DeepSeek Harness with…` | `Hold up — the caching bug first." And it actually shuts up, mid-word. That's the demo: DeepSeek Harness now has…` | 「Hold up」比「Wait」更口语、更像真被打断；`it actually shuts up` 用「actually」暗示反差（真停了），比 `instantly` 更有画面；去掉 MOSS-Live 前置主语，让冷开场只属于用户。 |
| 2 | X 2/3 架构单推 | `Barge-in is the only hard hook in a voice demo: if you can't stop it mid-word, it's…` | `A voice demo lives or dies on one thing: can you cut it off mid-word? If not,…` | 判断句改生死句 + 自问自答，转发语感更强；「cut it off」比「stop it」更贴近掐断动作。 |
| 3 | X 3/3 踩坑单推 | `The interrupt demo almost died of silence — get_local_time, a tool the page registered but nobody implemented,…` | `Silence almost killed the interrupt demo: one dead tool — get_local_time, declared on the page, never implemented,…` | 把「silence」提为主语——「沉默差点杀死 demo」比「demo 差点死于沉默」更狠；「one dead tool」先定性再解释。 |
| 4 | 即刻 | 「等等，先说缓存那个 bug。」我话音刚落，它说到一半的那句当场闭嘴。 | 「等等，先说缓存那个 bug。」我一开口，它后半句直接咽了回去。 | 「一开口…后半句直接咽了回去」动作链更短更口语；「咽回去」比「闭嘴」画面感强，且更像即刻语气。 |
| 5 | V2EX 开头段 | 「等等，先说缓存那个 bug。」——就这一句，把它说到一半的话当场掐断了。 | 电话那头正说着，我一句「等等」，它当场闭了嘴。 | 冷开场从「引语+旁白」改成「场景+动作」，V2EX 口味（先讲事再讲产品）；「它当场闭了嘴」保留打断钩。 |
| 6 | 小红书 | 电话打到一半，我说了句「等等，先说缓存那个 bug」，它说到一半的话当场停了。 | 我说了句「等等」，它说到一半的话直接没了。 | 砍掉铺垫，第一人称直接进动作；「直接没了」是小红书口语；「先说缓存那个 bug」挪到正文场景（PR 那句）承载。 |
| 7 | Reddit 标题 | `Full-duplex speech in front of an agent harness — you can cut it off mid-sentence, but 5 traps almost killed the demo` | `Say "wait" and it shuts up mid-word — full-duplex speech in front of an agent harness, and the 5 traps that almost killed the demo` | 标题开头从产品描述改成动作现场，r/LocalLLaMA 标题体（结果前置）更好点。 |
| 8 | Reddit 正文开头 | `I built a thin wrapper that puts a full-duplex speech model (MOSS-Live) in front of DeepSeek Harness…` | `Say "wait — the caching bug first" and it stops mid-word. That's the demo I built: a thin wrapper that puts…` | 用 barge-in 现场换掉「I built」开头；架构句降为第二句，规格信息一字未丢。 |
| 9 | Show HN 标题 ×5 | 见 v1（`interrupt it mid-sentence…` / `A phone button…` / `MOSS-Live ×…` / `“Wait…”` / `Give DeepSeek…`） | 见 v2（`cut the voice mid-sentence…` / `One phone button…` / `MOSS-Live in front of…` / `“Wait…”（stops talking）` / `Ears and a mouth…`） | 五条开头各换一种动词/句式入口（cut / one button / in front of / 引语 / 能力），去重叠；全部保持 `Show HN: … – …` 格式。 |
| 10 | Show HN 首评 | `Author here. The demo moment is barge-in — say "wait, the caching bug first" and MOSS-Live stops mid-word.` | `Author here. The moment that sells it: say "wait — the caching bug first" and MOSS-Live stops mid-word.` | 「The moment that sells it」比术语 `barge-in` 先行更平实，术语留给后文；引语与 X 条 1 统一为 `wait — the caching bug first`。 |

**接缝最小调整**（保通顺，不属开头 15 字/词范畴）：
- X 1/3：`with a phone button` → `now has a phone button`（主语换掉后的动词对齐）。
- X 2/3：原第 16 词起的 `mid-word, it's a chatbot with speakers` 改为 `If not, it's a chatbot with speakers`（新开头已含 mid-word，去重）。
- X 3/3：无调整。
- 即刻 / V2EX / 小红书：各删一句与新开头重复的现场描写，其余逐字保留。
- Reddit 正文：原第一句 `I built a thin wrapper that puts…` 降级为第二句的表语（`That's the demo I built: a thin wrapper that puts…`），信息无增删。

**校验**（脚本实测）：X 三条 243 / 220 / 236 字符（≤280 ✅）；即刻 242 字（≤300 ✅）；事实口径、数字清单与 v1 一致，未新增任何数字。

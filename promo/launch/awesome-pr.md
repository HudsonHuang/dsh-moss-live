# awesome-dsh-plugin 提交材料（dsh-moss-live）

> 目标仓库：[awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)（dshmarket 唯一上游，权重最高的目录）。
> 规则依据：官方 [contributing.md](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md)（2026-11-16 联网核对原文）。
> **只准备、不提交**——fork、建分支、提 PR 由用户手动执行。

---

## 1. 提交规则速记

- **一个 PR 只加一个文件**：`data/plugins/HudsonHuang__dsh-moss-live.yml`——这一个文件就是全部投稿。
- **不要动 README**：双语 README 由 `main` 上的脚本从 `data/plugins/*.yml` 生成，手改是历史事故之源。
- 一个 PR 最多 3 条目；我们只加 1 条 ✅。
- 描述只说功能、不带营销词、**必须与代码一致**（评审会对着源码核每一句）；夸大是被打回的首要原因。
- yml 里**不能**手写 `npm:` 字段（校验会拒）；npm 映射由 registry 自动采集（我们 `package.json` 的 `repository` 字段已指向本仓库 ✅）。
- 描述含 `: `（冒号+空格）必须加引号（本材料已加引号）。

## 2. `data/plugins/HudsonHuang__dsh-moss-live.yml` 全文

```yaml
url: https://github.com/HudsonHuang/dsh-moss-live
name: HudsonHuang/dsh-moss-live
category: voice
description:
  en: 'MOSS-Live full-duplex voice for DeepSeek Harness: a phone button opens a call panel where you speak and interrupt, tasks are delegated to DSH and run in subagents via dsh_task, and results are spoken back. Calls are recorded locally.'
  zh: '给 DeepSeek Harness 接上 MOSS-Live 全双工语音：输入框旁的电话按钮打开通话面板，说话随时可打断，任务经 dsh_task 转交 DSH 在子代理里执行，结果由语音播报，通话记录落盘本地。'
```

润色说明（相对 LAUNCH.md 草稿）：
- 保留草稿的三层事实（说话/打断 → `dsh_task` 转交、子代理执行 → 语音说回），补两个可核验事实：「电话按钮打开通话面板」和「通话记录落盘本地」（`callsDir` 的 md+json，README 有据）。
- 去掉一切形容词/营销词（无 best/最快/强大），符合「descriptions state what the plugin does」。
- 两条描述都以句号结尾（en 用 `.`，zh 用 `。`），均加引号规避 YAML 解析陷阱。
- `category: voice` 与插件实际做的事（语音通话）一致；官方明确「分类选得不够准维护者会直接改、不会打回」，不必纠结。
- 描述逐句对照代码核过：电话按钮（`client.js`）、打断（MOSS 前台 barge-in）、`dsh_task`（`index.js` 注册的工具）、子代理（`getProvider()`/spawn/fork 执行器）、语音播报（结果回传朗读）、通话记录（`lib/call-store.mjs`）。**未提**任何没有实测的数字或 API 名。

## 3. PR 标题 + 描述

**标题：**

```text
Add HudsonHuang/dsh-moss-live (voice)
```

**描述（可直接粘贴）：**

```markdown
Adds one entry for [dsh-moss-live](https://github.com/HudsonHuang/dsh-moss-live) —
MOSS-Live full-duplex voice for DeepSeek Harness: a phone button opens a call panel,
you speak and interrupt (barge-in), requests go to the harness as one `dsh_task(objective)`
call and run in subagents, and results are spoken back. Calls are written to disk locally.

- Category: `voice`
- npm: [`dsh-moss-live`](https://www.npmjs.com/package/dsh-moss-live) (published; `repository` points back at this repo)
- `dsh.bundle` declared in `package.json`; `cordis.patch.yml` at the repo root
- Repo has the `dsh-plugin` topic, created 2026-11-11

Checklist:

- [x] Adds exactly one file: `data/plugins/HudsonHuang__dsh-moss-live.yml`
- [x] `package.json` declares `dsh.bundle`
- [x] `cordis.patch.yml` present in the repo
- [x] Real, working code (35 tests + `npm run doctor` / `selftest`)
- [x] Repo is at least 1 day old
- [x] `dsh-plugin` topic added
- [x] Published to npm
- [x] Description states only what the plugin does — checked against the code
- [x] No README edits (generated on `main`)
```

## 4. 门槛核对表

| 门槛（contributing.md 原文要求） | 状态 | 证据 |
|---|---|---|
| `package.json` 声明 `dsh.bundle` | ✅ | `"dsh": {"bundle": {"patch": "./cordis.patch.yml"}, "client": {...}}`——bundle 在（最常见被拒原因是只有 `dsh.client`，我们不是） |
| 仓库根有 `cordis.patch.yml` | ✅ | 存在（78B，`- insert: id/name`），且已打进 npm 包 |
| 真实可用代码（非占位/纯 README） | ✅ | `index.js` + `client.js` + `lib/` + `vendor/`，35 项测试全绿，doctor/selftest 可跑 |
| 仓库创建满 1 天（`MIN_AGE_DAYS=1`，CI 自动检查） | ✅ | 2026-11-11 创建，早已超过；**没有提交数门槛**（contributing 引 #4196 明确） |
| 仓库带 `dsh-plugin` topic | ✅ | 7 个 topic 含 `dsh-plugin`（2026-11-16 已核） |
| 已发布 npm（非必需，但推荐；可展示下载量） | ✅ | `dsh-moss-live` 已发 0.1.0–0.1.3，周下载约 990；`repository` 字段与收录 URL 一致 |
| 描述属实、无营销词 | ✅ | 见 §2 润色说明，逐句对过代码 |
| 分类贴合实际功能 | ✅ | `voice`（23 个合法取值之一） |
| PR 不动无关条目 / 不手改 README | ✅ | 只新增 1 个 yml |
| 纯聚合包检查 | ✅ 不适用 | 本插件自带行为（中继 + 面板 + 执行器），非 meta-package |
| 依赖指向原作者 | ✅ | 依赖只有 `@mossai/mosslive`（上游官方包）+ `ws` |

## 5. 操作步骤（用户手动执行）

1. **（建议）先发 npm 0.1.4**（见 `RELEASE-0.1.4.md`）——npm 包不影响收录，但 0.1.4 的通话记录面板是描述里「Calls are recorded locally」的最新支撑，且市场会显示下载量。
2. Fork `awesome-dsh-plugin/awesome-dsh-plugin`，建分支（如 `add-dsh-moss-live`）。
3. 只新增 `data/plugins/HudsonHuang__dsh-moss-live.yml`（§2 全文）。
4. 开 PR（§3 标题 + 描述）。
5. CI 依次跑：条目数（≤3）→ `dsh.bundle`（从我们仓库的 `package.json` 拉）→ 仓库年龄 → `awesome-lint` + 站点构建。**跑挂会明说改哪里，同分支推修复即可，不用重开 PR。**
6. 等人工评审（维护者会读我们的仓库、逐句核描述）。若被打 `held: author` 标签：按评论改完、**留一条**说明即可，反复推/催没有用；标签只在重新评审后移除。
7. 合并后站点自动重建；dshmarket 每次打开实时拉取 `plugins.json`，通常一天内生效（调研实测：第三方上架实录一致）。

## 6. 经验备忘（来自调研 + 官方文档更新）

- **regate 不用推空提交**：旧经验（yijiezhong 备忘）说积压 500+ PR 时可推空提交触发重跑；**现行 contributing 明确「gate 结论是快照、过期自动重跑，你不需要推空提交」**——以官方现行口径为准，空提交只在两轮（约 12h+）确实无动静时才考虑。
- `gh run view` 对 check-run ID 可能 404，勿误判为没跑；看 PR 页 Checks 标签。
- gate 列的 `—` 表示从未运行，通常是分支与 `main` 冲突（多为生成的 README 行）——**解法是维护者 rebase，不是自己重新生成 README**。
- 可选增强（不阻塞本次 PR）：
  - `icon:` 市场卡片图标——只收 GitHub 托管位图（png/jpg/webp），我们现有的 `icon.svg` **不能用**；需要先在仓库里放一张（如 `docs/icon-180.png`，方形、约 96px 显示）。
  - `screenshots.json`（放我们仓库 `package.json` 旁边，1–8 张图路径）——市场详情页 AppStore 式截图，推我们自己仓库即可更新、不用再提 PR。**建议截完 `shot-list.md` 里的新图后补上。**

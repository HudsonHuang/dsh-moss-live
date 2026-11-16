# 插件目录提交清单（awesome-dsh-plugin / dshbase / 1024Store）

> 核对时间：2026-11-16。调研依据：`/Users/juju/Desktop/ear/research/promo-research-2026-11-16.md`（含 API 实测）+ 各目录官方文档联网核对（awesome-dsh-plugin contributing.md、1024Store README 均 2026-11-16 拉取原文）。
> **只准备、不提交**——所有 PR/issue 由用户手动执行。
> 建议顺序：先发 **npm 0.1.4**（`RELEASE-0.1.4.md`）→ 提 **awesome-dsh-plugin PR** → **1024Store PR** 与 **dshbase 排查**并行。

## 总览

| 目录 | 是否要主动提交 | 当前状态（2026-11-16） | 缺口 | 预计耗时 |
|---|---|---|---|---|
| awesome-dsh-plugin | ✅ 要，一 PR 一 yml | ❌ 未提 PR（yml 不存在、HudsonHuang 名下 0 PR） | 材料已备好（`awesome-pr.md`），差执行 | 20 min + 等评审 |
| dshbase.com | ❌ 免提交（topic 扫描） | ❌ 未收录（404） | 排查扫描/过滤，必要时 issue 催办 | 排查 30 min |
| 1024Store（deepseek1024.com） | ✅ 要（PR 自动合并）或等 topic 自动发现 | ❌ 未提 | 用官方 Agent Skill 一键提 | ≤30 min |

---

## 1. awesome-dsh-plugin（权重最高——dshmarket 唯一上游）

| 项 | 内容 |
|---|---|
| **提交入口** | PR 到 [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)，只加一个文件 `data/plugins/HudsonHuang__dsh-moss-live.yml` |
| **流程** | fork → 新分支 → 加 yml → 开 PR → CI（条目数 ≤3 → `dsh.bundle` → 仓库年龄 → awesome-lint + 站点构建）→ 维护者读仓库核描述 → 合并 → 站点自动重建 → dshmarket 实时拉 `plugins.json`（通常一天内生效） |
| **所需材料** | ① yml 全文（`awesome-pr.md` §2，url/name/category: voice/description en+zh 已润色）② PR 标题 + 描述（§3）③ 门槛全过（§4）④ 可选：`icon:` 位图（**SVG 不收**，现有 icon.svg 不能用）、我们仓库里的 `screenshots.json`（1–8 张截图，市场详情页展示） |
| **当前状态** | ❌ 未提交。门槛全部满足（dsh.bundle ✅、cordis.patch.yml ✅、仓库满 1 天 ✅、topic ✅、npm 已发 ✅）。**这是最大单点缺口**：合并即进 dshmarket（周下载 29 万的市场） |
| **注意事项** | 描述含 `: ` 必须加引号；yml 里不许写 `npm:` 字段；README 是生成的、不许手改；被打 `held: author` 就按评论改完留一条说明；gate 过期结论会自动重跑，**不需要推空提交**（官方现行口径） |

## 2. dshbase.com（免提交，靠 `dsh-plugin` topic 自动扫描）

| 项 | 内容 |
|---|---|
| **提交入口** | **无需提交**：`dsh-plugin` topic 周期扫描（数天一次）自动收录。issue/表单只作催办双保险（agent-ear 有 issue #324 先例） |
| **流程** | 保持仓库健康即可被扫到：`dsh-plugin` topic 在 ✅、仓库公开、非归档、有 description、可安装（npm 包已发）。「Verified」徽章 = 其自动化 CI 在干净 profile 实跑 `dsh plugin add` 并启动成功，仅此而已 |
| **所需材料** | 无。若发催办 issue：仓库链接 + 一句说明 + npm 包链接 |
| **当前状态** | ❌ 未收录（调研时站点 404）。**注意调研增 4 的订正**：主通道是 topic 扫描（topic 自 11-11 就在，5 天未收录属于异常），应按「扫描周期 + 过滤规则」排查（归档、fork、缺 description 都可能被过滤），而不是当成「还要等一天」。dshfind 同样 404（agent-ear 也是）→ 建议合并成一个 issue 问同步规则 |
| **行动项** | ① 再查一次 dshbase/dshfind 是否已被收录（0.1.4 发布后）② 仍 404 就发 issue：问扫描周期与过滤条件，附仓库 topic 截图 ③ 不阻塞其他渠道 |

## 3. 1024Store（imsai-sh/awesome-deepseek-harness-plugins → deepseek1024.com）

| 项 | 内容 |
|---|---|
| **提交入口** | ① **官方推荐：Agent Skill 提 PR**：`npx skills add imsai-sh/awesome-deepseek-harness-plugins --skill submit-dsh-plugin -g`，然后对助手说「使用 $submit-dsh-plugin 检查并提交我的 DeepSeek Harness 插件。」② 手动 PR：读 [CONTRIBUTING.md](https://github.com/imsai-sh/awesome-deepseek-harness-plugins/blob/main/CONTRIBUTING.md)，提交 `catalog/plugins/` 下一个结构化 JSON ③ `dsh-plugin` topic 自动发现（兜底通道） |
| **流程** | Skill 检查插件仓库 → 生成唯一允许提交的目录 JSON → 验证变更范围 → **获授权后**建 PR → 静态审查通过后**自动合并**（新增条目、非草稿）→ CI 自动同步目录到网站并刷新 README。修改/删除既有条目的 PR 不自动合并（我们是新增，不涉及） |
| **静态校验内容** | 只读默认分支 git tree：`package.json` 存在、`dsh.bundle.patch` 字段存在、patch 文件在同一 tree 存在——**全部 ✅**（`cordis.patch.yml` 在仓库根）；不装依赖、不执行代码 |
| **所需材料** | 插件元数据（分类、一句描述——与 `awesome-pr.md` §2 的描述同源即可）；npm 包已发布 ✅，因此详情页会展示安装命令 `dsh1024 plugin --profile web add dsh-moss-live`（未发 npm 的只能浏览模式收录） |
| **当前状态** | ❌ 未提交。目录已收 14059 个插件（数据 2026-11-15），自动合并、**最快正反馈**。预计 ≤30 分钟 |

## 4. 附：相邻渠道状态（不在本清单三目录内，顺手记录）

| 渠道 | 机制 | 状态 / 备注 |
|---|---|---|
| dshai.org | 免提交：GitHub topic **或 npm keywords 含 `dsh-plugin`**，collector 每日跑 | 我们两条都满足（topic ✅、npm keywords 含 `dsh-plugin` ✅），理论上应自动收录；0.1.4 发布后复核 |
| dshfind | 站内索引 | ❌ 404 异常（topic 5 天未被索引，agent-ear 同样）→ 并入 dshbase 的排查 issue |
| dshmarket | 每次打开实时拉 awesome-dsh-plugin 的 `plugins.json` | 依赖 §1 合并，约一天自动生效 |
| Dominic awesome 列表 | 双 README 同改 | 未提；缓做 |
| skills.sh / Claude 市场 | skill 生态 | ➖ 不适用（本项目是 plugin 不是 skill） |

## 5. 执行顺序建议（半天内可完成的「修断点」批次）

1. 发布 npm 0.1.4（`RELEASE-0.1.4.md` §6）——所有目录里「已发布 npm / 安装命令」的支撑。
2. awesome-dsh-plugin PR（`awesome-pr.md` 全套材料）——最大缺口，评审周期最长，最先排队。
3. 1024Store Agent Skill 提交（自动合并，当天见效）。
4. dshbase/dshfind 排查（复核 404 → 必要时发一个合并 issue）。
5. 全部落位后，再按调研 ⑤ 进入视频与内容放量阶段。

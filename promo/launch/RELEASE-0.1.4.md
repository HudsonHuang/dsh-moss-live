# npm 0.1.4 发布就绪检查（dsh-moss-live）

> 核对时间：2026-11-16（Asia/Shanghai）。仓库：`/Users/juju/Desktop/ear/research/voice-conversation/dsh-speech-agent`（git：`main` 领先 `origin/main` 6 个提交）。
> **本文只做准备，不执行任何发布动作**（未 push、未 commit、未打 tag、未 publish）——发布由用户手动执行。
> 结论先行：**代码侧全部就绪（✅ 5/5 项通过），发布动作本身尚未执行**。剩余全部是「发布当天的人工步骤」：push 6 个提交 → 打 `v0.1.4` tag → 盯 OIDC workflow → 验证。无代码级阻塞。

---

## 1. 就绪核对总表

| # | 检查项 | 结果 | 证据 |
|---|---|---|---|
| 1 | `package.json` 版本 = 0.1.4 | ✅ | `package.json` 第 3 行 `"version": "0.1.4"`，且已提交在 `main` HEAD `90e56a5`（工作树干净） |
| 2 | CHANGELOG 0.1.4 条目完整 | ✅ | 10 组条目覆盖 6 个提交的全部改动（见 §3），日期 2026-11-12 |
| 3 | `npm pack --dry-run` 文件清单 | ✅ | 38 个文件 / 140.3 kB（压缩后）/ 358.3 kB（解包），无敏感文件（见 §4） |
| 4 | `files` 白名单 | ✅ | 与 tarball 逐项对上，`test/`、`promo/`、`calls/`、密钥文件均不进包（见 §4） |
| 5 | 测试与自检 | ✅ | `npm test` 35/35 通过（4.3s）；`npm run selftest` 链路自检通过（472ms） |
| 6 | 发布链路（OIDC / Trusted Publishing） | ✅ | `publish.yml` 就位；0.1.3 已实测走通同一链路并带 SLSA provenance（见 §5） |
| 7 | npm registry 状态 | ⚠️ 符合预期 | `latest = 0.1.3`（0.1.4 未发布——这正是本次要修的断点）；0.1.3 发布于 2026-11-11 |

---

## 2. 发布动作的前置状态（发布当天必须先处理）

1. **`main` 领先 `origin/main` 6 个提交，必须先 push。** GitHub Actions 在 GitHub 侧跑，本地提交不推上去 workflow 无从触发：
   ```
   90e56a5 fix: run voice tasks in subagents again, and stop truncating transcripts
   62cd23d docs: describe what reconnect actually does now
   2e0dd5f fix(relay,page): make a dropped call reconnect for real
   0153c33 Merge branch 'feat/stability-and-history': history panel, resilient relay, self-test
   f4b4916 fix(panel): make the call panel safe to re-enter and to leave
   f43848a feat: call history panel, resilient relay, offline bridge self-test
   ```
2. **`v0.1.4` tag 尚未创建**（现有 tag：v0.1.0 / v0.1.1 / v0.1.2 / v0.1.3）。tag 必须打在已推送的 `main` HEAD（`90e56a5`）上。
3. 以上两步**由用户手动执行**（本次准备明确不动 git 远端）。

---

## 3. CHANGELOG 0.1.4 条目完整性核对

`## 0.1.4 — 2026-11-12` 共 10 组条目，与 6 个未发布提交逐一对得上，无「改了没写」或「写了没改」：

| CHANGELOG 条目 | 对应提交 |
|---|---|
| 通话记录界面（md+json、callsDir、时钟按钮、历史迁移） | `f43848a` feat: call history panel |
| 面板的麦克风与重入安全 | `f4b4916` fix(panel) |
| 断线不再等于挂断（relay.notice、重连两次、25s ping） | `f43848a` + `2e0dd5f` |
| 取消只作用于被取消的那个任务 | `f43848a`（relay 修复批次） |
| 前端塞不进死工具了（丢弃未知 tool、public-session 不抛错） | `f43848a` |
| 不再泄漏定时器（测试 110s → 2s） | `f43848a` |
| 自检能真跑一轮链路（mock-moss + wiring-check，doctor/selftest） | `f43848a` |
| 重连真正能用（409 槽位、僵尸连接 pong 接管、call/open 重启中继、null 解引用） | `2e0dd5f` |
| 语音任务重新走子代理（getProvider 探测、startActivation 参数形状） | `90e56a5` |
| 转写不再停在半句（transcript-state.js，done 为准） | `90e56a5` |
| 测试（35 项：relay 10 / call-store 7 / transcript 8 / provider 5 + 错误文案） | `f43848a` + `90e56a5` |

补充观察（不阻塞）：
- 条目日期写 **2026-11-12**，实际发布日在 2026-11-16 之后。可改成发布当天日期（改了会多一个提交，要重新安排 push 顺序），也可以原样发——版本历史里日期是「条目撰写日」也讲得通。
- CHANGELOG 语言混合：0.1.2 是英文，0.1.3 / 0.1.4 是中文。不影响发布，若在意可后续统一。
- 0.1.4 条目质量高，本身就是宣传素材（HN/掘金「踩坑」叙事可直接引用）。

---

## 4. `npm pack --dry-run` 文件清单与 files 白名单核对

实测（README.zh.md 落盘后重跑）：**38 files / 140.3 kB packed / 358.3 kB unpacked**：

```text
CHANGELOG.md            5.7kB     ← files 白名单
LICENSE                 1.1kB     ← npm 自动包含
README.md              11.9kB     ← npm 自动包含
README.zh.md           11.2kB     ← npm 自动包含（新增，实测会进包）
bin/doctor.mjs         17.2kB     ← files 白名单
bin/selftest.mjs        1.2kB     ← files 白名单
client.js              26.8kB     ← files 白名单
cordis.patch.yml          78B     ← files 白名单（dsh.bundle.patch 指向它，必须在包里 ✅）
icon.svg                 606B     ← files 白名单
index.js               24.7kB     ← files 白名单
lib/call-store.mjs      7.1kB     ← files 白名单（"lib" 目录）
lib/mock-moss.mjs       7.4kB
lib/wiring-check.mjs    5.3kB
locale/en.json           337B     ← files 白名单（"locale/*.json"）
locale/zh.json           298B
package.json            1.8kB     ← npm 自动包含
vendor/LICENSE          1.1kB     ← files 白名单
vendor/runtime/public-api.mjs      4.4kB  ← "vendor/runtime/*.mjs"
vendor/runtime/public-fields.json  2.1kB  ← "vendor/runtime/*.json"
vendor/runtime/server.mjs         28.8kB
vendor/web/**（16 个文件）               ← "vendor/web/**"
  js/capture-worklet.js  js/client-demo.js  js/embed-app.js  js/mic.js
  js/pcm.js  js/playback.js  js/product-view.js  js/public-session.js
  js/speaker.js  js/transcript-state.js
  product/client.css  product/embed.css  product/embed.html
  product/index.css  product/index.html  product/mosi-logo.png
  product/orb-renderer.js  product/voice.css
```

敏感/无关文件确认**不在**包里：`.moss-api-key`、`.relay-token`、`.run-debug.jsonl`、`calls/`（7 通真实通话记录）、`.calls/`、`test/`、`promo/`、`docs/`、`node_modules/`、`package-lock.json` ✅。

白名单核对结论：
- 运行时必需的都在：`index.js`、`client.js`、`lib/`、`vendor/`、`locale/`、`cordis.patch.yml`（**bundle 安装必需**）、`icon.svg`、`bin/doctor.mjs`、`bin/selftest.mjs`（README 承诺的 `npm run doctor` / `npm run selftest` 在安装后可跑 ✅）。
- `exports` 映射的 4 个入口（`.`、`./client`、`./locale/*.json`、`./icon`）全部在包里 ✅。
- `docs/*.png` 不在包里——正常，npm 页面的 README 相对图片由 npm 按 `repository` 字段回源 GitHub 展示，无需打进 npm 包。
- **README.zh.md 会被 npm 自动收进 tarball**（npm 对 README* 的自动包含规则，实测确认）。这是预期行为、无需改 `files`；发布后 npm 页面/GitHub 都能看到中文版。

---

## 5. 发布链路（npm Trusted Publishing / OIDC）

现状（`.github/workflows/publish.yml`）：

```yaml
on:
  push:
    tags: ['v*']          # 打 v* tag 即触发
  workflow_dispatch:      # 也可手动触发
permissions:
  contents: read
  id-token: write         # OIDC 换 npm 令牌，不需要 NPM_TOKEN secret / OTP
jobs:
  npm:
    steps:
      - actions/checkout@v4
      - actions/setup-node@v4 (node 22, registry-url: https://registry.npmjs.org)
      - npm install -g npm@latest    # trusted publishing 需要 npm ≥ 11.5
      - npm publish --access public
```

**链路已实测通过**：0.1.3 即由该 workflow 发布（CHANGELOG 0.1.3 明确记录「本次发布即为该链路的验证」），且 registry 上 0.1.3 的 `dist.attestations` 带 SLSA provenance（`https://slsa.dev/provenance/v1`）——Trusted Publishing 自动附带 provenance attestation，无需 `--provenance` 参数。0.1.4 走同一链路。

npm 侧配置（发布当天只需**核对**，不用改）：
- npmjs.com → `dsh-moss-live` → Settings → Trusted Publishing：GitHub 仓库 `HudsonHuang/dsh-moss-live`、workflow `publish.yml`、environment 留空/与 workflow 一致。
- 仓库 Secrets 里**不应**有 `NPM_TOKEN`（Trusted Publishing 用不到；留着也无害但别混淆排查）。
- 账号开启 2FA 不阻碍 OIDC 发布（不需要 OTP）。

---

## 6. 发布当天逐步操作清单

### A. 前置检查（本地，约 10 分钟）

- [ ] `git status` 干净（除 `promo/` 外无未跟踪/未提交改动）；`git log origin/main..main` 确认是预期的 6 个提交
- [ ] `npm test` → 35/35 通过
- [ ] `npm run selftest` → 链路自检通过（不需要 key/网络）
- [ ] （推荐）`npm run doctor` 在配好 key 的环境跑一遍真实握手
- [ ] `npm pack --dry-run` → 对照 §4 清单，仍是 38 个文件
- [ ] `npm view dsh-moss-live dist-tags` → `latest: 0.1.3`（防止有人抢先发了同版本；若已出现 0.1.4 立即停下排查）
- [ ] npmjs.com 核对 Trusted Publishing 配置（§5）
- [ ] （可选，会多一个提交）把 CHANGELOG 0.1.4 日期改为发布当天

### B. 发布（2 分钟 + 等 CI）

- [ ] `git push origin main`（推送 6 个提交；若改过 CHANGELOG 日期则先 commit 再 push）
- [ ] 在 `main` HEAD 上打 tag 并推送：
      ```bash
      git tag v0.1.4
      git push origin v0.1.4
      ```
- [ ] GitHub Actions → `publish` workflow 自动运行（tag 触发）；失败则看 `npm publish` 步骤日志（常见：版本已存在、trusted publisher 配置不匹配）
- [ ] （兜底）workflow 支持 `workflow_dispatch` 手动触发，但**只在 tag 已存在**时用；不要手动跑出一个不带 tag 的发布

### C. 发布后验证（约 5 分钟）

- [ ] `npm view dsh-moss-live dist-tags` → `latest: 0.1.4`
- [ ] `npm view dsh-moss-live@0.1.4 dist.attestations` → 有 provenance（与 0.1.3 同）
- [ ] 干净目录冒烟：`npm install dsh-moss-live@0.1.4`，确认 `node_modules/dsh-moss-live/` 里 `cordis.patch.yml`、`bin/doctor.mjs` 在，`npm run doctor -- --offline` 能跑
- [ ] npm 页面确认 README.md / README.zh.md 都渲染、版本显示 0.1.4
- [ ] （推荐）GitHub 上建 Release `v0.1.4`，粘贴 CHANGELOG 0.1.4 条目（workflow 不自动建 Release）
- [ ] 通知物料更新：README 引用的安装命令无需变；后续 awesome-dsh-plugin / 1024Store 材料里写「npm 已发布 0.1.4」

### D. 回滚预案（希望永远用不上）

- 版本号发布后不可覆盖；**不要**试图重新发布 0.1.4。
- 72 小时内可 `npm unpublish dsh-moss-live@0.1.4`（仅限严重事故，会留下 unpublish 记录）；更稳的做法是 `npm deprecate dsh-moss-live@0.1.4 "<原因>"` 然后修完发 **0.1.5**。
- tag 打错：`git tag -d v0.1.4 && git push origin :refs/tags/v0.1.4`（仅在 workflow 还没跑完/跑失败时做；已发布成功就别动 tag）。

---

## 7. 发现的问题汇总

### 阻塞级（不处理无法发布）

1. **0.1.4 尚未发布**——npm 停在 0.1.3，0.1.4 的功能（通话记录面板、重连、子代理修复）没到用户手里。这是本次发布要解决的断点本身。
2. **6 个本地提交未推送 + `v0.1.4` tag 未创建**——Actions 在 GitHub 侧执行，必须用户手动 `git push origin main` 后再 `git tag v0.1.4 && git push origin v0.1.4`。

### 非阻塞（可发后再说）

3. CHANGELOG 0.1.4 日期（2026-11-12）与实际发布日有几天出入；改日期会引入新提交，建议接受现状。
4. CHANGELOG 中英混排（0.1.2 英文 / 0.1.3–0.1.4 中文），可读性无碍，后续统一即可。
5. `publish.yml` 不跑测试、不建 GitHub Release——测试靠发布前本地跑（§6A），Release 手动补（§6C）。
6. 仓库缺 `screenshots.json`（awesome-dsh-plugin 官方推荐：在 `package.json` 旁声明 1–8 张截图，市场详情页会像 AppStore 一样展示）。建议截完新图后补一个（见 `shot-list.md`），属于市场展示优化，不影响 npm 发布。
7. 仓库仅有 `icon.svg`；awesome-dsh-plugin 的市场卡片图标只收 GitHub 托管位图（png/jpg/webp），SVG 会被拒。可选：导出一张 `docs/icon-180.png` 备用。

### 已确认无问题（容易被误报的点）

- 密钥文件（`.moss-api-key` / `.relay-token`）与 7 通真实通话记录（`calls/`）**不会**进 npm 包——`files` 白名单 + `.gitignore` 双保险，实测 tarball 已核对。
- `package-lock.json` 不进包（npm 默认行为），`dependencies` 只有 `@mossai/mosslive@0.1.0` + `ws@8.22.1`，安装面干净。
- `engines.node >= 22.19.0` 与 workflow 的 node 22 兼容（publish 用 npm@latest 对 node 版本无额外要求）。

# dsh-moss-live

**中文** | [English](README.en.md)

**给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的全双工语音。**

**在 DSH 的任意对话里点一下电话按钮，就能完全不碰键盘地用它。** 需求按类型智能分流：前台 voice agent 负责听、说和打断；当前会话的主 bot 带着这一节的历史，简单问题自己答、其余由它决定怎么执行；真正要动手的活才交给子代理。你说话，它干活，结果用语音说回来。

## 前置条件

**必须有一个 MOSS API Key** —— 这个插件只是一层前端，听、说和打断都由 MOSS-Live 完成；
没有 key 什么都连不上。

1. 到 **<https://platform.moss.cn>** 注册/登录（MOSS 控制台），在控制台里创建 API Key；
   接口文档在 <https://platform.moss.cn/docs/reference/moss-live>。
2. 按量计费：控制台里购买积分包，通话按实际用量扣费。余额不足时握手会返回
   **HTTP 402**（`billing_error` / `insufficient_credits`）——充值或换一把有额度的 key。
3. 把 key 放进插件目录的 `.moss-api-key`（一行，权限 600）、插件的 `apiKey` 配置，
   或环境变量 `MOSS_API_KEY`。

## 你需要哪一个？

- **实时对话——说话、打断、听到回答** → 本插件。
- **已录好的音频/视频——精确时间戳、卡点剪辑、事件边界、词级时序** → [agent-ear](https://github.com/HudsonHuang/agent-ear)，一个离线音视频 skill。

区别在于你得到什么：实时给你的是一副能回话的嘴；离线给你的是一把剪得准的刀。二者互补——本插件不转写文件，agent-ear 也不打实时电话。

![通话面板](docs/panel.png)

```text
你说话 ──► 前台 voice agent（MOSS-Live：听 / 说 / 打断）
             │  dsh_task(objective, urgent?)  ← 只传文本
             ▼
       当前会话自己的 bot（有这一节的历史；
       自己答、澄清，或委派）
             │  子代理（按难度选强度）
             ▼
             │  最终文本
             ▼
       MOSS 把答案说出来
```

这层封装刻意做薄。采集、播放、打断和播放回执都是 MOSS 自带的浏览器 demo；harness 只加了一个代持 API key 的本地中继、一次工具调用和一个子代理执行器。

## 工作原理

| 层 | 负责什么 | 用什么和下一层对话 |
|---|---|---|
| MOSS-Live（前台） | 听、说、打断 | 一次异步工具调用 |
| 中继（本插件） | API key、协议翻译、通话记录 | `sessionController.prompt` + 子代理 |
| DSH 主代理 | 澄清、规划、调度 | 子代理 |
| 子代理 | 真正干活 | 最终文本 |

每个通话会话注册两个工具：

- `dsh_task(objective)` —— 转交一个请求；由代理决定怎么执行。
- `dsh_tasks()` —— 汇总正在运行和已完成的任务。

任务运行期间你继续说话；结果一到就播出来。超过 MOSS 120 秒工具窗口的任务会先得到一句「收到，正在处理」，结果稍后以旁白形式补播。

## 安装

前提：DeepSeek Harness，并有 MOSS API key（MOSS 控制台 `platform.mosi.cn` 获取，模型 `moss-live-1.0`），Node.js ≥ 22.19。

### 从 npm 安装

包在 npm 上叫 **`dsh-moss-live`**：

```bash
npm install dsh-moss-live
```

然后在你的 DSH profile 里把它装成 bundle，用绝对路径：

```text
plugin_manager action=install_bundle target=/absolute/path/to/node_modules/dsh-moss-live
```

### 从插件市场安装

```bash
dsh plugin --profile web add dshmarket
```

然后从市场安装 `dsh-moss-live`。

### 从 git clone 安装

```bash
git clone https://github.com/HudsonHuang/dsh-moss-live.git
cd dsh-moss-live
npm ci            # 必须执行——原因见下方说明
```

然后把该目录注册为 bundle：

```text
plugin_manager action=install_bundle target=/absolute/path/to/dsh-moss-live
```

`install_bundle` 是把本地目录**链接**进 profile（`pnpm link:`），它**不**安装该目录的依赖。插件运行时在加载时就要 import `ws` 和 `@mossai/mosslive`，所以没跑 `npm ci` 的 clone 会被记为已安装、然后第一次使用就失败；面板会指名缺哪个包，`npm run doctor` 会打印确切的修复命令。

最后，如有必要重载插件行、刷新 DSH 页面，点击对话输入框旁的电话按钮即可。

MOSS key 放在下面任意一处：

1. 插件目录下的 `.moss-api-key`（单行，权限 600），或
2. 插件配置的 `apiKey` 字段，或
3. 环境变量 `MOSS_API_KEY`。

## 第一次通话前先验证

在插件目录下运行（clone 目录，或 `npm install` 之后的 `node_modules/dsh-moss-live`）：

```bash
npm run doctor
```

它检查 Node 版本、必需文件、`ws`/`@mossai/mosslive` 能否解析、自带中继的模块加载、中继端口（默认 `127.0.0.1:17861`）和 key。然后**把桥接链路走一遍**：以本地的 MOSS 替身（`lib/mock-moss.mjs`）为上游启动真实中继，断言 attach、会话策略与工具、一次 `dsh_task` 经执行器往返、朗读文本回来，以及坏帧不会挂断电话。最后，除非带 `--offline`，它会打开一次真实的 MOSS WebSocket 握手加 `attach_session`（空会话，不带音频）。

桥接演练不需要 key、网络或配额，所以也可以单独跑：

```bash
npm run selftest
```

`doctor` 失败时以非零码退出并打印修复方法。通过只覆盖打印为 `[ok]` 的检查项：它**不**测试真实音频、麦克风权限、真实的子代理运行、桌面壳的 iframe 麦克风注入，以及计费/配额。这些会打印为未覆盖项，`--offline` 还会明确说明 key 和可达性未验证。不存在笼统的「全部检查通过」一行。

如果 key 只存在于插件的 `apiKey` 配置里，CLI 读不到它；请传 `--key-file <path>` 或设置 `MOSS_API_KEY` 来做握手检查。

## 配置

| 字段 | 默认值 | 含义 |
|---|---|---|
| `apiKey` | — | MOSS API key（优先于文件/环境变量） |
| `keyFile` | `.moss-api-key` | key 文件，相对插件目录 |
| `listen` | `127.0.0.1:17861` | 本地中继地址 |
| `mossUrl` | `wss://api.mosi.cn/v1/realtime` | 上游端点 |
| `model` | `moss-live-1.0` | 实时模型 |
| `sessionTimeoutMs` | `180000` | 任务最多跑多久代理就先回报一声 |
| `callsDir` | `~/.dsh/moss-live/calls` | 通话记录写到哪里（绝对路径，或相对插件目录） |
| `subagentProviders` | `['spawn', 'fork']` | 语音任务按顺序探测的 provider 名，用其中第一个已注册的 |

## 通话会被记录

每通电话在 `callsDir`（默认 `~/.dsh/moss-live/calls`）写两个文件：`YYYYMMDD-HHMMSS.md` 供人读，`YYYYMMDD-HHMMSS.json` 供历史视图读。另有一个只追加的 `.raw/YYYY-MM-DD.jsonl` 保存原始流。数据不出本机。

对话里会收到一行带 markdown 路径的消息。面板展示同样的记录：电话按钮旁的小小时钟打开**通话记录**，面板头部的时钟在通话和列表之间切换。一条记录显示对话双方，以及派发的任务和它们的结果。通话中浏览历史不会挂断（通话页只是隐藏、不卸载），顶部有「通话进行中」横幅可以返回。旧版本写的 markdown 会迁移一次，升级不会让列表突然变空。

## 排错

| 现象 | 解决办法 |
|---|---|
| `ERR_MODULE_NOT_FOUND: Cannot find package 'ws'` | 你从 clone 安装但没跑 `npm ci`。在插件目录里执行它并重载插件。`npm run doctor` 也会报告这一点。 |
| 面板说 MOSS 拒绝了 key（HTTP 401/403） | 在插件配置 `apiKey`、`MOSS_API_KEY` 或 `.moss-api-key`（单行）里设置 key，然后重新开始通话。 |
| 面板说连不上 MOSS | 检查网络/代理和 `mossUrl`（默认 `wss://api.mosi.cn/v1/realtime`）；跑 `npm run doctor`。 |
| `EADDRINUSE` / 端口 17861 被占 | 把插件的 `listen` 改成 `127.0.0.1:17862`；或者用 `lsof -nP -iTCP:17861 -sTCP:LISTEN`（macOS/Linux）或 `netstat -ano | findstr :17861`（Windows）找到占用者并停掉它。 |
| `PUBLIC_WSS_URL_REQUIRED` | `mossUrl` 必须是 `wss://`（回环 `ws://` 仅限开发用），且不带凭据、query 或 hash。 |
| `API_KEY_REQUIRED` | key 为空或含换行；请只写一行。 |
| 通话记录是空的 | 记录在通话结束时才写。检查插件配置里的 `callsDir`；面板列表和 `POST /speech/calls` 读的是同一个目录。 |

## 已知限制

- **doctor 不是音频测试。** 它把整条非音频链路和一次真实握手走完，但不发音频、不动麦克风、不跑真实子代理、不查计费。
- **一次只能一通电话**——demo 中继按设计是单会话的。
- **重连是一个新的 MOSS 会话。** 通话中 socket 断开，页面会重新调 `/speech/call/open`（顺带拉起被重载或崩溃的中继），并最多重试三次 socket；中继的保活会发现死掉的上游，重连的页面会接管对端已不应答 ping 的 socket。DSH 任务继续跑，但前台模型对这通电话自己的上下文没了。
- **麦克风权限在父页面。** 桌面壳的 `dsh-app://` 源不是安全上下文，所以由 harness 页面采集音频、把流传给通话页。在普通浏览器里通话页可以自己采集。
- **仍然是前台模型在做决定。** 提示词要求它把寒暄以外的一切都转交、转交欠明确的请求前先澄清，但那是提示词，不是保证。
- **结果回传上限 2000 字符。**
- **声音是 MOSS 的，不是 DeepSeek 的**——嘴是 MOSS-Live，脑子是 DSH。

## 目录结构

```text
index.js              宿主半边：中继生命周期、会话策略、委托 → 子代理、
                      通话记录与 /speech/calls 端点
client.js             客户端半边：电话按钮、通话面板和历史视图
lib/call-store.mjs    通话记录：markdown + json、旧版迁移、id 校验
lib/mock-moss.mjs     api.mosi.cn 的替身，供测试和自检使用
lib/wiring-check.mjs  doctor 和 selftest 共用的离线链路演练
bin/doctor.mjs        环境检查 + 链路演练 + 可选的真实握手
bin/selftest.mjs      只跑链路演练
vendor/runtime/       MOSS 浏览器 demo 中继（MIT），带下列封装改动
vendor/web/           MOSS demo 前端 + 一个专门打造的紧凑通话页
test/                 中继行为、通话存储、错误文案
```

`vendor/` 内的封装改动（其余全部来自上游）：

1. `runtime/server.mjs` —— `session_attached` 之后注入会话策略与工具，处理 `dsh_task`/`dsh_tasks`、委托给 `run()`、每通电话的日志、固定 token、放行 harness 源；MOSS 握手失败按（鉴权 vs 网络）分类，并在关闭 socket 前以 `relay.error` 发给页面。帧级问题以可恢复的 `relay.notice` 报告，而不是挂断电话；取消只作用于被取消的那通电话；中继跑不了的页面侧工具会被丢弃；保活 ping 用来发现死掉的上游；任务落定时清除长任务定时器。
2. `web/js/mic.js` —— 优先使用父页面注入的音频流。
3. `web/js/client-demo.js` —— 保留 query string、上报真实错误、中继覆盖。`web/js/public-session.js` 对不归自己管的函数调用直接忽略，而不是抛错。
4. `web/product/embed.html`、`web/js/embed-app.js`、`web/product/embed.css` —— 紧凑面板 UI（新写的，不在上游）；`embed-app.js` 展示中继的可操作错误和麦克风引导，而不是笼统的断连提示；展示可恢复的 notice；socket 断开时自动重连两次。

## 致谢

基于 [`@mossai/mosslive`](https://www.npmjs.com/package/@mossai/mosslive) 0.1.0 及其 `examples/browser-demo`（MIT——见 `vendor/LICENSE`）。MOSS-Live 是 MOSS / OpenMOSS 的产品。DeepSeek Harness 是 DeepSeek 的项目。本仓库是独立集成，与双方均无隶属关系。

## 许可证

MIT——见 [LICENSE](LICENSE)。

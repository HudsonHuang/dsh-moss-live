# Changelog

## 0.1.5 — 2026-12-03

- **紧急指令插队。** 用户说「立刻发布」「马上停」这类话时，`dsh_task` 会带上
  `urgent`：主 Bot 当前这一轮被中断，但队列保留，于是已排队的请求按原顺序放行，
  这条紧急指令紧跟着送进去——指令内容照原话，不是特殊协议。前端会话策略新增一条，
  只在用户明确要求「马上/立刻/现在就」时才置位，普通请求照常排队。

- **你开口，它就停。** 本地也做了一层打断：麦克风电平连续约 120 毫秒超过阈值，
  立刻停掉当前播放并回报 `playback.stopped`，不再等服务端的判定。加上前两条
  （`response.interrupted` 停播、结果等播完再发），打断现在有三层保障。
  阈值和帧数在 `vendor/web/js/barge-in.js`，单测覆盖“持续说话才触发”“单次响动不误触”。

- **任务结果不再“抢着念完”。** 现象很具体：闲聊时能打断，一旦主 bot 回了结果就打断不了。
  原因是结果常在助手说「我看看」时送达，中继立刻发 `response.create`，等于把刚被
  打断的那句又起了一遍；用户听感就是「它非要把话读完」。现在只要 MOSS 还在播，
  就等它停（最多 10 秒）再请求朗读结果。补了针对性的中继测试。

- **打断时一定停播。** 日志证实 MOSS 每次都正确打断（`input.speech.started` 同秒
  `response.audio.stop` + `response.interrupted`），但页面原来只在收到 `audio.stop`
  时停本地播放；中断事件单独到达时播放不停，听起来就是「打断没用」。现在
  `response.interrupted` 也会立刻停掉该 run 的音频并回报 `playback.stopped`。
  中继同时记录页面回执（`playback-stopped`），下一步能区分停播与重启。

- **修掉面板里那条 `invalid_public_request`。** 防抢答的纠偏器发的是
  `conversation.item.create` + `type:"message"`，而 MOSS 只接受
  `function_call_output`，所以每纠正一次就报一次错。现在改成 `session.update`
  追加一条 instructions（省略字段保留原值，只动指令）。补了回归测试。
- **打断诊断。** 中继现在把 `response.audio.started` / `response.audio.stop` /
  `response.interrupted` / 播放期间的 `input.speech.started` 记进
  `vendor/.relay-debug.jsonl`（`bargein-trace`），用来区分“MOSS 没听到你说话”
  和“听到了但没停播”。

- **语音任务交给这个 section 自己的 agent（主 bot 进环）。** 以前每单都直接拉子代理：
  强制继承父级最高思考强度，而且拿不到这个 section 的历史。现在先把绑定会话的
  agent 叫起来——它本来就知道历史，简单问题自己答，需要动手时才委派，并由它自己
  按难度挑子代理的思考强度。只有主会话叫不起来时才回退到直连子代理，并在 prompt
  里带上会话 id，让子代理用 `session_search` 去查。
- **前端不再说「我看不到历史」。** 会话策略新增一条：用户问过往的事（「之前那个」
  「我们做了什么」）必须转交，不能否认；转交时保留指代，不要求用户重讲。

- **一句话不再被拆成五个气泡。** MOSS 的 VAD 在服务端断句（客户端只推 PCM，
  文档里 `session.update` 也只有 persona/instructions/tools，没有可调的静音阈值），
  一次停顿就会多发一条 `input.transcript.done`。面板原来把每段都渲染成独立消息，
  现在连续的用户片段会合并成一条，直到助手开口才另起——这是 0.1.4 引入的回归
  （早期版本本来有 5 秒合并窗口，重写转写状态时丢了）。
  **换轮信号是助手的 response 生命周期（`response.audio.started` / `response.ended`），
  不是它的转写**：转写可能比用户下一句还晚到，用转写做边界会把新一轮拼进旧气泡
  （2026-12-03 实机：用户说→助手答→用户再说，变成一整条）。
  页面渲染抽成 `vendor/web/js/transcript-view.js`，用注入的假 DOM 做无头测试；
  新增 `test/transcript-view.test.mjs`（7 项，含这条三轮场景），并加
  `.github/workflows/test.yml`，push/PR 自动跑 `npm test`。

- **402 不再误诊成网络问题。** MOSS 的 402 是 `billing_error` / `insufficient_credits`
  （余额或额度不足）。之前面板和 doctor 都提示「检查 mossUrl 与网络」，把用户引到
  排查网络上。现在单独分类：面板给 `MOSS_INSUFFICIENT_CREDITS` 并指向
  platform.moss.cn 充值/换 key；429 也单独标成限流。新增两条回归测试，其中一条
  用本地假注册表返回 402，端到端跑到 `npm run doctor`。

## 0.1.4 — 2026-11-16

- **会写坏用户会话日志，必须升级。** 通话结束时注入的「通话记录已保存」气泡没有
  `message.id`：DSH 的 `Session.append` 收下它，但读取/恢复时的校验拒绝，并把整条
  已存会话判为 corrupt。只要有一条这样的日志，`session_search` 的索引观测就整体
  失败，整个 profile 报「session history storage is unavailable」（2026-12-02 实测
  影响了 1632ed10 / af3c2d35 / 0bb6e5f7 三个会话）。现在消息带 `randomUUID()` 的
  id，写入前用 `assertSurfaceMessage` 校验，`test/host-contract.test.mjs` 固定该契约。
  **0.1.3 及更早版本都有此问题**，升级后可用 `npm run repair-sessions` 检查并修复
  已被写坏的日志（默认只报告，`--apply` 才改写并留 `.bak`）。
- **通话记录界面。** 每通电话结束时写两份文件：`YYYYMMDD-HHMMSS.md` 供人读，
  `YYYYMMDD-HHMMSS.json` 供面板读。数据落在 `callsDir`（默认
  `~/.dsh/moss-live/calls`），不再写进插件包目录——发布后的插件目录是
  `node_modules` 路径，写进去会被覆盖。旧版本留在插件目录的 markdown 会迁移一次，
  升级后列表不会突然变空。
  面板里电话按钮旁边多了一个时钟按钮，直接打开「通话记录」；通话中切到历史时
  通话页只是隐藏（不卸载），顶部保留一条「通话进行中 / 返回通话」。
- **面板的麦克风与重入安全。** 通话中再点电话按钮只回到面板，不再挂断重开
  （旧实现会丢掉旧流，麦克风常亮）；接通中被取消、组件卸载、切换会话都会停掉
  采集；麦克风被拒绝时先阻断并给重试，而不是开一个没声音的通话。历史视图里
  iframe 改为原尺寸透明隐藏（原来缩到 2×2，会触发页面 resize 与渲染节流）。
- **断线不再等于挂断。** 单个坏帧、未知的 MOSS 事件、页面发来的非法消息，以前
  都会 `stop()` 掉整通电话，现在只回一个 `relay.notice`。页面在 socket 意外断开时
  自动重连两次（麦克风和 AudioContext 保持），中继每 25 秒 ping 一次上游，用来
  发现半开连接。
- **取消只作用于被取消的那个任务。** 以前 MOSS 取消任意一个 call，所有在飞的
  任务都会被 abort。
- **前端塞不进死工具了。** 页面 `session.update` 里带的、relay 不实现的 function
  tool 会被丢掉；`public-session.js` 也不再为不认识的工具抛错。此前
  `get_local_time` 会被 MOSS 调用、但没人实现，那通电话就永远等不到结果。
- **不再泄漏定时器。** 每个任务原来会留下一个 100 秒的 `setTimeout`，现在任务结束
  即清除（测试耗时从 110 秒降到 2 秒）。
- **自检能真跑一轮链路。** 新增 `lib/mock-moss.mjs`（假上游）与
  `lib/wiring-check.mjs`：启动真实中继 → attach → 注入策略与工具 → `dsh_task` →
  执行器 → 工具结果 → 朗读文本，再补一个坏帧。`npm run doctor` 默认执行它（不联网、
  不耗 key），`npm run selftest` 单独跑；`--no-wiring` 可跳过。
- **重连真正能用。** 断了之后重连失败有三个原因，都修了：中继要等 bridge/执行器关完
  才释放连接槽位（这期间任何重连都吃 409）；对端已经消失但 TCP 还开着的僵尸连接会
  永远占着槽位（现在用 pong 探测，600ms 没回应就接管）；插件重载后中继根本没在跑，
  而页面只会重连 socket（现在先调 `/speech/call/open` 把中继拉起来、顺带重新绑定会话，
  embed 页的 URL 里因此带上了 `session`）。接管路径上还有一个 null 解引用，
  会让握手挂死不返回——这也是「连了但一直没反应」的来源。
- **语音任务重新走子代理。** 这个 DSH 版本移除了 `subagents.list()`，插件因此每次都
  落回主会话顺序执行（日志里是 `fallback / ctx.subagents.list is not a function`）。
  现在按名字用 `getProvider()` 探测，默认 `spawn`、`fork`，可用 `subagentProviders`
  配置覆盖；同时修正了 `startActivation` 的参数形状——这个版本要扁平的
  `prompt`/`parent`，旧代码用 `request` 包了一层会直接抛错。
- **转写不再停在半句。** 最终 `output.transcript.done` 之后如果又来一条旧的
  `output.transcript.updated`，旧逻辑会用更短的 partial 覆盖全文。新增
  `vendor/web/js/transcript-state.js`：按 run/turn 分槽，`done` 为准，迟到或重复的
  partial 一律忽略（`test/transcript.test.mjs` 覆盖乱序、重复、跨轮）。
- **结果播报有了交付保证。** 真实日志对账发现约半数任务结果从未被播报（9 个任务
  只有 2 个被念出来），根因是 `deliverToolResult` 把结果交还 MOSS 后只等回显、
  没有超时兜底。现在交付走状态机：等 `conversation.item.created` 回显 4 秒
  （`DSH_MOSS_RESULT_ACK_TIMEOUT_MS` 可调）→ 超时以幂等 item id 重建重试一次 →
  仍无回显则强制 `response.create` 兜底播报；迟到回显不重复念。顺带修掉一个竞态：
  回显门闩以前不判 item 类型，MOSS 回显 `function_call` 会让结果在提交前就被
  过早播报。所有路径（含 fast-path）都写 `recordHistory('result')`，结果丢不了账。
- **长任务只有一个承诺。** 以前 100 秒任务定时器说「已经安排下去了」、180 秒
  `sessionTimeoutMs` 又说「还在跑」，之后真结果永不补播。现在承诺收敛为
  「跑完了我把结果说给你」，迟到结果由 `waitWithLateRecovery` 持续等待并补播报
  （预算 15 分钟，`lib/copy.mjs` 是文案单一来源）。
- **前模型不再抢答。** 除了会话策略提示词，中继逐轮跟踪「回答了但没调工具」的
  抢答行为：落盘 `audit: answered_inline`，并给模型发一次静默 system 纠正提醒
  （每通上限 3 次）；`dsh_task` 工具描述加了硬性转交规则。
- **子代理 API 契约有测试了。** 任务执行器重构为可测的 `createTaskRunner`，覆盖
  `subagents.list` 消失、`startActivation` 参数形状、抛错降级主会话三种形态，
  API 漂移不再靠日志发现。
- **杂项加固。** 令牌迁出插件包目录（只读安装不再重连 403，旧令牌一次性迁移）；
  调试日志 2MB×3 轮转且可重定向（测试不再污染源码树）；`clientTimeZone` 不再
  硬编码东八区；`/speech/calls` 等本地路由加 token/Origin 校验。
- **测试。** `test/relay.test.mjs`（10 项中继行为）、`test/call-store.test.mjs`
  （7 项存储行为）、`test/transcript.test.mjs`（8 项）、`test/provider.test.mjs`（5 项），
  加原有错误文案测试与新增 `test/delivery.test.mjs`（8 项交付保证与故障注入）、
  `test/delegate.test.mjs`（4 项委派）、`test/host-contract.test.mjs`（8 项契约/令牌/鉴权/轮转），
  `npm test` 共 63 项（含子代理契约、日志修复工具）。

## 0.1.3 — 2026-11-11

- **发布链路改为 OIDC。** npm 侧启用了 Trusted Publishing（GitHub Actions +
  `publish.yml`），此后打 `v*` tag 即由 workflow 发布，不再需要 OTP 或长期 token。
  本次发布即为该链路的验证。

## 0.1.2 — 2026-11-11

- **Install failures are diagnosable.** The vendored relay loads lazily, so a
  clone installed without `npm ci` no longer dies while the plugin module is
  imported; the panel and `npm run doctor` name the missing package and the exact
  command. The README's clone route now requires `npm ci` and explains that
  `install_bundle` only links a local directory.
- **`npm run doctor`.** Checks the Node version, required files,
  `ws`/`@mossai/mosslive`, the relay's module load, port 17861, the key, and (unless
  `--offline`) one real MOSS WebSocket handshake plus `attach_session`. It exits
  non-zero on failure and lists what it did not cover instead of printing a
  blanket "all checks passed".
- **Actionable call errors.** Failed MOSS handshakes are classified as auth vs
  network and shown in the call panel; `API_KEY_REQUIRED`,
  `PUBLIC_WSS_URL_REQUIRED` and `EADDRINUSE` are translated with fixes (including
  the next port and the platform's port-owner command).
- **Cross-recommendation with agent-ear.** The README and the agent-facing
  manifest/tool descriptions now route offline files that need precise timestamps
  to [agent-ear](https://github.com/HudsonHuang/agent-ear): this plugin is for live
  conversation; agent-ear is for timestamped offline audio/video analysis.

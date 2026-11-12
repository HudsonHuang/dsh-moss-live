# Changelog

## 0.1.4 — 2026-11-12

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
- **测试。** `test/relay.test.mjs`（10 项中继行为）、`test/call-store.test.mjs`
  （7 项存储行为）、`test/transcript.test.mjs`（8 项）、`test/provider.test.mjs`（5 项），加原有错误文案测试，`npm test` 共 35 项。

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

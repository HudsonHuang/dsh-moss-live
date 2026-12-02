/**
 * Compact call panel for the DSH speech plugin.
 *
 * Reuses MOSS's audio machinery (PublicSession protocol, Speaker playback,
 * Microphone capture) and owns only the small piece of UI a voice call needs:
 * a VAD dot, the two-sided transcript, task chips and two buttons.
 */
import { PublicSession } from './public-session.js'
import { createTranscriptState, createUserUtterance } from './transcript-state.js'
import { Speaker } from './speaker.js'
import { Microphone } from './mic.js'

const $ = id => document.getElementById(id)
const logEl = $('log')
const emptyEl = $('empty')
const tasksEl = $('tasks')
const dot = $('dot')
const label = $('label')
const startBtn = $('start')
const stopBtn = $('stop')
const muteBtn = $('mute')
const hint = $('hint')

const token = location.hash.slice(1)
history.replaceState(null, '', location.pathname + location.search)
const params = new URLSearchParams(location.search)
const relay = params.get('relay')
// Sent back on reconnect so the Host re-binds this conversation even if the
// relay was restarted (plugin reload) while the call page stayed open.
const sessionId = params.get('session') || ''

let ws = null
let ctx = null
let mic = null
let session = null
let ticker = 0
let muted = false
let live = false
let ending = false
let fatal = ''
let reconnecting = false
let attachedResolve = null
let notices = 0
// Bumped per socket so events from a socket we already gave up on cannot
// resolve the current attempt (that made reconnects fail for the wrong reason).
let transportGen = 0

const transcript = createTranscriptState()
const utterance = createUserUtterance()
const bubblesByKey = new Map()
let userBubble = null
const tasks = new Map()
const MAX_BUBBLES = 200

function setState(next, text) {
  dot.className = 'dot' + (next ? ' ' + next : '')
  label.textContent = text
}

function scaleDot(level) {
  dot.style.transform = `scale(${1 + Math.min(1, level) * 0.9})`
  dot.style.boxShadow = `0 0 0 ${Math.round(Math.min(1, level) * 8)}px rgba(47,109,246,.16)`
}

function renderTranscript(frame) {
  // MOSS may split one sentence into several segments around pauses. Keep them
  // in a single bubble until the assistant answers (see createUserUtterance).
  const merged = utterance.accept(frame)
  if (merged) {
    if (!userBubble) {
      userBubble = document.createElement('div')
      userBubble.className = 'msg user'
      logEl.appendChild(userBubble)
    }
    userBubble.textContent = merged.text || '…'
    userBubble.classList.toggle('partial', merged.partial)
    emptyEl.hidden = true
    logEl.scrollTop = logEl.scrollHeight
    return
  }

  const { key, role, text, partial } = frame
  let el = bubblesByKey.get(key)
  if (!el) {
    el = document.createElement('div')
    el.className = `msg ${role}`
    logEl.appendChild(el)
    bubblesByKey.set(key, el)
    while (bubblesByKey.size > MAX_BUBBLES) {
      const oldest = bubblesByKey.keys().next().value
      bubblesByKey.get(oldest)?.remove()
      bubblesByKey.delete(oldest)
    }
  }
  el.textContent = text || '…'
  el.classList.toggle('partial', Boolean(partial))
  emptyEl.hidden = true
  logEl.scrollTop = logEl.scrollHeight
}

function clearTranscript() {
  transcript.reset()
  utterance.reset()
  bubblesByKey.clear()
  userBubble = null
  logEl.replaceChildren()
  emptyEl.hidden = false
}

function renderTasks() {
  if (!tasks.size) {
    tasksEl.hidden = true
    return
  }
  tasksEl.hidden = false
  tasksEl.replaceChildren(...Array.from(tasks.values()).map(task => {
    const row = document.createElement('div')
    row.className = 'task'
    const title = document.createElement('span')
    title.className = 'title'
    title.textContent = task.title || '后台任务'
    const state = document.createElement('span')
    const done = ['completed', 'returning'].includes(task.status)
    state.className = 'state' + (done ? ' done' : task.status === 'failed' ? ' failed' : '')
    state.textContent = done ? '完成' : task.status === 'failed' ? '失败' : '执行中'
    row.append(title, state)
    return row
  }))
}

function send(message) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message))
}

function socketUrl() {
  return `${relay || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`}/connect?token=${encodeURIComponent(token)}`
}

function makeSession() {
  session = new PublicSession(send)
  session.speaker = new Speaker({ ctx, ledger: session.ledger, onMessages: messages => session.messages(messages) })
  clearInterval(ticker)
  ticker = setInterval(() => session.speaker.tick(ctx.currentTime), 10)
}

function openSocket() {
  const socket = new WebSocket(socketUrl())
  const gen = ++transportGen
  const current = () => gen === transportGen
  socket.binaryType = 'arraybuffer'
  ws = socket
  socket.onopen = () => { if (current()) setState('connecting', '已连接，等待会话') }
  socket.onmessage = async event => {
    if (!current()) return
    if (typeof event.data !== 'string') {
      session.audio(event.data)
      return
    }
    const message = JSON.parse(event.data)
    if (message.type === 'demo.task') {
      tasks.set(message.id, message)
      renderTasks()
      return
    }
    // The relay reports a bad frame it chose to ignore. That is information,
    // not a reason to drop a live call.
    if (message.type === 'relay.notice') {
      notices += 1
      hint.textContent = (message.message || '本地中继忽略了这条消息。') + (notices > 1 ? `（第 ${notices} 次）` : '')
      return
    }
    if (message.type === 'relay.error') {
      fail(message.message || '本地中继报告连接失败：运行 npm run doctor 检查依赖、端口和 key。')
      return
    }
    session.text(message)
    handle(message)
  }
  socket.onclose = () => {
    if (!current()) return
    if (attachedResolve) { const resolve = attachedResolve; attachedResolve = null; resolve(false) }
    if (ending || fatal || reconnecting) return
    if (live) void reconnect()
    else fail('本地中继没有响应：先运行 npm run doctor 检查依赖、端口和 key，再重试。')
  }
  socket.onerror = () => {
    if (!current() || ending || fatal || reconnecting) return
    if (!live) fail('连不上本地中继：先运行 npm run doctor 检查依赖、端口和 key。')
  }
  return socket
}

async function start() {
  startBtn.disabled = true
  ending = false
  fatal = ''
  notices = 0
  clearTranscript()
  stopBtn.hidden = true
  hint.textContent = ''
  setState('connecting', '正在接通…')
  try {
    ctx = new AudioContext({ sampleRate: 48000 })
    await ctx.resume()
    makeSession()
    openSocket()
  } catch (error) {
    fail('无法开始通话：' + (error.message || String(error)) + '。运行 npm run doctor 可复检。')
  }
}

/**
 * A call that dies mid-conversation is usually a dropped socket, not a bad
 * setup: retry the transport twice before asking the user to restart. The
 * microphone and AudioContext stay alive, so the call resumes by itself.
 */
async function reconnect() {
  if (reconnecting) return
  reconnecting = true
  const wasLive = live
  setState('connecting', '连接断了，正在重连…')
  hint.textContent = '和 MOSS 的连接断开了，正在自动重连。'
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)))
    if (ending || fatal) break
    // The relay is started lazily by /speech/call/open. After a plugin reload
    // it is gone, so a reconnect that only opens the socket can never succeed;
    // this call brings it back and re-binds the conversation as well.
    if (sessionId) {
      try {
        await Promise.race([
          fetch(`/speech/call/open?embed=1&session=${encodeURIComponent(sessionId)}`, { method: 'POST' }),
          new Promise(resolve => setTimeout(resolve, 3000)),
        ])
      } catch { /* the socket attempt below reports the real failure */ }
    }
    const attached = new Promise(resolve => { attachedResolve = resolve })
    openSocket()
    const ok = await Promise.race([
      attached,
      new Promise(resolve => setTimeout(() => resolve(false), 6000)),
    ])
    if (ok) {
      reconnecting = false
      live = wasLive
      setState(live ? 'live' : 'connecting', live ? '在听' : '已重连')
      hint.textContent = '已重新接通（断开期间 MOSS 那边的上下文可能丢失，后台任务不受影响）。'
      return
    }
    try { ws?.close() } catch {}
  }
  reconnecting = false
  stop('连接断了，自动重连 3 次都没成功：检查网络后点「开始」。')
}


async function openMic() {
  if (mic) return
  const opened = await Microphone.open({
    ctx,
    onLevel: level => scaleDot(level),
    onFrame: frame => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      const pcm = new Uint8Array(frame)
      const tagged = new Uint8Array(pcm.length + 1)
      tagged.set(pcm, 1) // tagged-v1 PCM tag is zero
      ws.send(tagged)
    },
  })
  mic = opened
  await mic.start()
  send({ action: 'mic_state', enabled: true })
  live = true
  startBtn.hidden = true
  stopBtn.hidden = false
  muteBtn.hidden = false
  setState('live', '在听')
  hint.textContent = '说完了它会接话；你插话它会停。'
}

function handle(message) {
  const d = message.data || {}
  // `done` wins over any partial, including a partial that arrives later.
  const frame = transcript.accept(message.action, d)
  if (frame) renderTranscript(frame)
  switch (message.action) {
    case 'session_attached':
      // The relay installs the session policy and the dsh_task/dsh_tasks tools
      // itself right after attach; the page only selects the binary protocol.
      send({ action: 'media.mode', binary_protocol: 'tagged-v1' })
      if (attachedResolve) { const resolve = attachedResolve; attachedResolve = null; resolve(true) }
      break
    case 'session.updated':
      if (d.error) {
        fail('会话配置失败：' + (d.error.message || d.error) + '。检查插件配置 model/mossUrl，或运行 npm run doctor。')
        return
      }
      void openMic().catch(error => {
        const name = error && error.name ? error.name : 'Error'
        const text = name === 'NotAllowedError'
          ? '麦克风被拒绝：在浏览器或系统设置里允许本页使用麦克风，再点开始。'
          : name === 'NotFoundError'
            ? '没有找到麦克风：连接一个输入设备后重试。'
            : '麦克风不可用（' + name + '）：检查系统输入设备和权限后重试。'
        fail(text)
      })
      break
    case 'input.speech.started':
      setState('live', '你说')
      break
    case 'input.speech.stopped':
      setState('connecting', '在想…')
      break
    case 'response.audio.started':
      setState('speaking', '我在说')
      break
    case 'response.ended':
    case 'response.interrupted':
      if (live) setState('live', '在听')
      break
    case 'error': {
      const code = d.error?.code || 'unknown'
      const reason = d.error?.message ? '：' + d.error.message : ''
      hint.textContent = 'MOSS 返回错误 ' + code + reason + '。运行 npm run doctor 复检 key/model/网络。'
      break
    }
  }
}

function fail(text) {
  fatal = text
  hint.textContent = text
  setState('', '连接未完成')
  startBtn.disabled = false
  live = false
  try { ws?.close() } catch {}
}

function stop(text) {
  ending = true
  live = false
  clearInterval(ticker)
  try { ws?.close() } catch {}
  mic?.close()
  mic = null
  ctx?.close?.().catch?.(() => {})
  ctx = null
  ws = null
  startBtn.hidden = false
  startBtn.disabled = false
  stopBtn.hidden = true
  muteBtn.hidden = true
  setState('', text || '准备就绪')
  hint.textContent = text || '说完了直接停，它会接话；你插话它会停。'
}

startBtn.onclick = () => { tasks.clear(); renderTasks(); void start() }
stopBtn.onclick = () => stop()
muteBtn.onclick = () => {
  muted = !muted
  mic?.setMuted(muted)
  muteBtn.textContent = muted ? '取消静音' : '静音'
  send({ action: 'mic_state', enabled: !muted })
  setState('live', muted ? '已静音' : '在听')
}

setState('', '准备就绪')

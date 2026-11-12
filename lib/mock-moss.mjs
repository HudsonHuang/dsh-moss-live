/**
 * A stand-in for api.mosi.cn used by the tests and by `npm run selftest`.
 *
 * It speaks the small slice of the MOSS-Live realtime protocol the relay
 * actually consumes, so the whole audio-free path — attach, policy, function
 * call, tool result, response — can be exercised without a key, a network or
 * quota. Anything the relay sends is recorded in `frames` so a test can assert
 * on the exact wire traffic.
 */
import WebSocket, { WebSocketServer } from 'ws'

/** Ask the OS for a free loopback port, then give it back. */
export async function freePort() {
  const { createServer } = await import('node:net')
  const probe = createServer()
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve))
  const { port } = probe.address()
  await new Promise(resolve => probe.close(resolve))
  return port
}

export async function startMockMoss() {
  const server = new WebSocketServer({ host: '127.0.0.1', port: 0 })
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })

  const sockets = new Set()
  const frames = []
  const waiters = new Set()
  const state = {
    /** Answer `response.create` with a spoken line derived from the tool output. */
    speakToolResults: true,
    /** Refuse to answer `attach_session`, to exercise the attach timeout. */
    answerAttach: true,
    /** Close the socket on the first function call instead of answering. */
    dieOnFunctionCall: false,
  }

  const notify = () => {
    for (const waiter of [...waiters]) waiter()
  }

  function send(frame) {
    const payload = JSON.stringify(frame)
    for (const socket of sockets) {
      if (socket.readyState === socket.OPEN) socket.send(payload)
    }
    return payload
  }

  server.on('connection', socket => {
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
    socket.on('message', (bytes, isBinary) => {
      if (isBinary) {
        frames.push({ binary: true, bytes: bytes.length })
        notify()
        return
      }
      let frame
      try { frame = JSON.parse(bytes.toString()) } catch { frame = { action: 'INVALID_JSON' } }
      frames.push(frame)

      if (frame.action === 'attach_session' && state.answerAttach) {
        send({
          action: 'session_attached',
          data: { session_id: 'mock-session', memory_scope: 'session', delegation: 'client' },
        })
      }
      if (frame.action === 'conversation.item.create' && frame.item?.type === 'function_call_output') {
        // MOSS echoes the submitted item; the relay waits for this before it
        // asks for the spoken response.
        send({
          action: 'conversation.item.created',
          data: { item: { id: 'item_' + frame.item.call_id, type: 'function_call_output', call_id: frame.item.call_id } },
        })
      }
      if (frame.action === 'response.create' && state.speakToolResults) {
        const callIds = frame.response?.call_ids ?? []
        const output = frames
          .filter(entry => entry.action === 'conversation.item.create' && callIds.includes(entry.item?.call_id))
          .map(entry => entry.item.output)
          .join('\n')
        send({
          action: 'output.transcript.done',
          data: { text: output || '（空结果）', run_id: 'run_' + callIds.join('_'), turn_id: 'turn_mock' },
        })
        send({ action: 'response.ended', data: { status: 'completed', run_id: 'run_' + callIds.join('_'), turn_id: 'turn_mock' } })
      }
      notify()
    })
  })

  return {
    url: `ws://127.0.0.1:${server.address().port}`,
    frames,
    state,
    send,
    /** Send one function call as if the front model had decided to delegate. */
    callTool({ callId = 'call_test', name = 'dsh_task', objective = '查一下北京今天的天气', extra = {} }) {
      const args = name === 'dsh_task' ? { objective } : {}
      return send({
        action: 'response.function_call_arguments.done',
        data: {
          response_id: 'resp_test',
          item_id: 'item_' + callId,
          call_id: callId,
          name,
          output_index: 0,
          arguments: JSON.stringify({ ...args, ...extra }),
        },
      })
    },
    framesOf(action) {
      return frames.filter(frame => frame.action === action)
    },
    async waitFor(predicate, { timeoutMs = 4000, label = 'condition' } = {}) {
      const started = Date.now()
      while (Date.now() - started < timeoutMs) {
        const hit = predicate()
        if (hit) return hit
        await new Promise(resolve => {
          const timer = setTimeout(done, 50)
          function done() { clearTimeout(timer); waiters.delete(done); resolve() }
          waiters.add(done)
        })
      }
      throw new Error(`timed out waiting for ${label}`)
    },
    async close() {
      for (const socket of sockets) socket.terminate()
      await new Promise(resolve => server.close(resolve))
    },
  }
}

/**
 * Minimal browser stand-in: connects to the relay, keeps the frames it was
 * pushed, and can send exactly what the call page sends.
 */
export async function connectBrowser(relayUrl, { origin } = {}) {
  const url = new URL(relayUrl)
  const token = url.hash.slice(1)
  const authority = url.host
  // Let `ws` set Host from the URL; overriding it makes the relay's pinned-Host
  // check fail, and a rejected upgrade arrives as `unexpected-response` — not
  // as `error` — which would otherwise hang the promise forever.
  const socket = new WebSocket(`ws://${authority}/connect?token=${encodeURIComponent(token)}`, {
    headers: { Origin: origin || `http://${authority}` },
  })
  const received = []
  const waiters = new Set()
  const notify = () => { for (const waiter of [...waiters]) waiter() }

  socket.on('message', (bytes, isBinary) => {
    if (isBinary) {
      received.push({ binary: true, bytes: bytes.length })
      notify()
      return
    }
    try { received.push(JSON.parse(bytes.toString())) } catch { received.push({ action: 'INVALID_JSON' }) }
    notify()
  })

  await new Promise((resolve, reject) => {
    socket.once('open', resolve)
    socket.once('error', reject)
    socket.once('unexpected-response', (_request, response) => {
      reject(new Error(`relay rejected the upgrade with HTTP ${response.statusCode}`))
    })
  })

  return {
    socket,
    received,
    get closed() { return socket.readyState === socket.CLOSED },
    get open() { return socket.readyState === socket.OPEN },
    send(frame) { socket.send(JSON.stringify(frame)) },
    sendRaw(text) { socket.send(text) },
    framesOf(action) { return received.filter(frame => frame.action === action) },
    async waitFor(predicate, { timeoutMs = 4000, label = 'condition' } = {}) {
      const started = Date.now()
      while (Date.now() - started < timeoutMs) {
        const hit = predicate()
        if (hit) return hit
        await new Promise(resolve => {
          const timer = setTimeout(done, 50)
          function done() { clearTimeout(timer); waiters.delete(done); resolve() }
          waiters.add(done)
        })
      }
      throw new Error(`timed out waiting for ${label}`)
    },
    close() {
      return new Promise(resolve => {
        if (socket.readyState === socket.CLOSED) return resolve()
        socket.once('close', resolve)
        socket.close()
      })
    },
  }
}

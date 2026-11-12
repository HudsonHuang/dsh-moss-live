/**
 * Speech Agent — client half.
 *
 * The phone button beside the composer opens a compact in-app panel that hosts
 * the MOSS-Live call page (served by this bundle's Host half, which also holds
 * the API key and bridges delegations into the current DSH session). The panel
 * is an iframe, so duplex audio, interruptions and playback acknowledgements
 * stay exactly as MOSS ships them.
 *
 * The same panel can show the call history: the Host writes one record per
 * call, and this view lists them and renders a transcript. Browsing history
 * during a call keeps the iframe alive (it is hidden, not unmounted).
 */
window.__ModuleLoader__.load({
  id: 'dsh-moss-live',
  factory(require) {
    const React = require('react')
    const { useCallback, useRef, useState } = React
    const h = React.createElement

    let createPortal = null
    try {
      createPortal = require('react-dom').createPortal
    } catch {
      createPortal = null
    }

    const CSS = `
.dsa-trigger{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dsa-trigger:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsa-trigger:disabled{opacity:.4;cursor:default}
.dsa-trigger svg{width:17px;height:17px;display:block}
.dsa-trigger.dsa-busy svg{animation:dsa-pulse 1s ease-in-out infinite}
@keyframes dsa-pulse{0%,100%{opacity:.35}50%{opacity:1}}
.dsa-group{display:inline-flex;align-items:center;gap:1px}
.dsa-caret{display:inline-flex;align-items:center;justify-content:center;width:15px;height:30px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-tertiary,#999);cursor:pointer}
.dsa-caret:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsa-caret svg{width:13px;height:13px;display:block}

.dsa-panel{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:min(360px,calc(100vw - 40px));height:min(460px,calc(100vh - 40px));display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden}
.dsa-head{display:flex;align-items:center;gap:6px;padding:9px 10px 9px 13px;border-bottom:1px solid var(--dsw-alias-border-l2,#eee);flex:none}
.dsa-title{font-size:13px;font-weight:650;color:var(--dsw-alias-label-primary,#111);white-space:nowrap}
.dsa-sub{font-size:11px;color:var(--dsw-alias-label-tertiary,#999);margin-left:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px}
.dsa-head .spacer{flex:1}
.dsa-icon{width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary,#666);cursor:pointer;font-size:13px}
.dsa-icon:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2);color:var(--dsw-alias-label-primary,#111)}
.dsa-icon[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2);color:var(--dsw-alias-label-primary,#111)}
.dsa-body{flex:1;min-height:0;position:relative;background:transparent}
.dsa-body iframe{width:100%;height:100%;border:0;display:block;background:transparent}
.dsa-body.dsa-away iframe{position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none}
.dsa-state{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary,#666)}
.dsa-state.error{color:var(--dsw-alias-state-error-primary,#dc2626)}

.dsa-live{display:flex;align-items:center;gap:8px;flex:none;padding:7px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#eee);background:var(--dsw-alias-bg-layer-2,#f7f7f8);font-size:11px;color:var(--dsw-alias-label-secondary,#666)}
.dsa-live .dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#22c55e);flex:none}
.dsa-live .spacer{flex:1}
.dsa-link{border:0;background:transparent;color:var(--dsw-alias-label-primary,#111);font-size:11px;cursor:pointer;text-decoration:underline;padding:0}

.dsa-history{position:absolute;inset:0;display:flex;flex-direction:column;min-height:0;background:var(--dsw-alias-bg-layer-1,#fff)}
.dsa-scroll{flex:1;min-height:0;overflow:auto;padding:8px}
.dsa-call{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;padding:9px 10px;border:0;border-radius:10px;background:transparent;cursor:pointer;font:inherit}
.dsa-call:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2)}
.dsa-call-title{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary,#111);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsa-call-meta{font-size:11px;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-empty{padding:28px 18px;text-align:center;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-error{padding:18px;text-align:center;font-size:12px;line-height:1.6;color:var(--dsw-alias-state-error-primary,#dc2626)}
.dsa-back{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#666);font-size:11px;cursor:pointer;padding:2px 0 8px 2px}
.dsa-back:hover{color:var(--dsw-alias-label-primary,#111)}
.dsa-msg{display:flex;flex-direction:column;gap:2px;margin:0 0 9px}
.dsa-msg .who{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-msg .text{font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary,#111);white-space:pre-wrap;word-break:break-word}
.dsa-msg.user .text{color:var(--dsw-alias-label-primary,#111)}
.dsa-msg.result .text,.dsa-msg.task .text{font-size:11.5px;color:var(--dsw-alias-label-secondary,#666);border-left:2px solid var(--dsw-alias-border-l3,#ddd);padding-left:8px}
`

    const PHONE_PATH = 'M6.6 3.8c.9 0 1.7.6 1.9 1.5l.7 2.5c.2.8 0 1.6-.6 2.1l-1.2 1.1a13.8 13.8 0 0 0 5.6 5.6l1.1-1.2c.5-.6 1.3-.8 2.1-.6l2.5.7c.9.2 1.5 1 1.5 1.9v1.5c0 1.4-1.1 2.5-2.5 2.5C10.6 21.4 2.6 13.4 2.6 5.9c0-1.4 1.1-2.5 2.5-2.5h1.5Z'

    function formatWhen(value) {
      if (!value) return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return new Intl.DateTimeFormat('zh-CN', {
          month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleString()
      }
    }

    function summaryLine(item) {
      const parts = [formatWhen(item.startedAt)]
      if (item.turns) parts.push(`${item.turns} 轮对话`)
      if (item.tasks) parts.push(`${item.tasks} 个任务`)
      if (!item.turns && !item.tasks) parts.push(`${item.messages || 0} 条记录`)
      return parts.filter(Boolean).join(' · ')
    }

    const KIND_LABEL = { user: '你', assistant: '助手', task: '转给后台的任务', result: '后台结果' }

    function CallButton(props) {
      const { sessionId, locked } = props
      const [open, setOpen] = useState(false)
      const [busy, setBusy] = useState(false)
      const [src, setSrc] = useState('')
      const [view, setView] = useState('call')
      const [frameNote, setFrameNote] = useState('')
      const [micProbe, setMicProbe] = useState('')
      const [error, setError] = useState('')
      const [calls, setCalls] = useState(null)
      const [callsError, setCallsError] = useState('')
      const [selected, setSelected] = useState(null)
      const [detailError, setDetailError] = useState('')
      const [detailLoading, setDetailLoading] = useState(false)
      const streamRef = useRef(null)
      const frameRef = useRef(null)
      // Guards a slow transcript fetch from overwriting the record the user
      // clicked after it.
      const recordRequest = useRef(0)

      const loadCalls = useCallback(async () => {
        setCallsError('')
        try {
          const response = await fetch('/speech/calls', { method: 'POST' })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(payload?.error?.message || `读取失败（HTTP ${response.status}）`)
          setCalls(Array.isArray(payload.calls) ? payload.calls : [])
        } catch (cause) {
          setCalls([])
          setCallsError(String(cause && cause.message ? cause.message : cause))
        }
      }, [])

      const openCall = useCallback(async () => {
        if (!sessionId) return
        setBusy(true)
        setError('')
        setSrc('')
        setView('call')
        setSelected(null)
        setOpen(true)
        // Probe: can the harness page itself reach a microphone? The call page
        // runs in an iframe and may be denied by the shell's permissions policy.
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
          })
          streamRef.current = stream
          setMicProbe('麦克风已授权')
        } catch (cause) {
          setMicProbe('麦克风：' + (cause && cause.name ? cause.name : '失败'))
        }
        try {
          const response = await fetch(`/speech/call/open?embed=1&session=${encodeURIComponent(sessionId)}`, { method: 'POST' })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok || !payload.url) throw new Error(payload?.error?.message || `启动失败（HTTP ${response.status}）`)
          setSrc(payload.url)
        } catch (cause) {
          setError(String(cause && cause.message ? cause.message : cause))
        } finally {
          setBusy(false)
        }
      }, [sessionId])

      const endCall = useCallback(() => {
        setOpen(false)
        setSrc('')
        setError('')
        setView('call')
        setSelected(null)
        if (streamRef.current) {
          for (const track of streamRef.current.getTracks()) track.stop()
          streamRef.current = null
        }
      }, [])

      const showHistory = useCallback(() => {
        setView('history')
        setSelected(null)
        setDetailError('')
        void loadCalls()
      }, [loadCalls])

      const openRecord = useCallback(async item => {
        const request = recordRequest.current + 1
        recordRequest.current = request
        setSelected({ summary: item, entries: [] })
        setDetailLoading(true)
        setDetailError('')
        try {
          const response = await fetch(`/speech/calls?id=${encodeURIComponent(item.id)}`, { method: 'POST' })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(payload?.error?.message || `读取失败（HTTP ${response.status}）`)
          if (request !== recordRequest.current) return
          setSelected({ summary: { ...item, ...payload }, entries: payload.entries || [] })
        } catch (cause) {
          if (request !== recordRequest.current) return
          setDetailError(String(cause && cause.message ? cause.message : cause))
        } finally {
          if (request === recordRequest.current) setDetailLoading(false)
        }
      }, [])

      const handMicToFrame = useCallback(() => {
        const frame = frameRef.current
        const stream = streamRef.current
        if (!frame || !stream) return
        try {
          frame.contentWindow.__dshMicStream = stream
        } catch (cause) {
          setMicProbe('注入失败：' + (cause && cause.name ? cause.name : 'error'))
        }
      }, [])

      const inCall = Boolean(src) && view === 'call'
      const away = view === 'history' && Boolean(src)

      const historyView = h('div', { className: 'dsa-history' },
        h('div', { className: 'dsa-scroll' },
          selected
            ? h(React.Fragment, null,
              h('button', { type: 'button', className: 'dsa-back', onClick: () => { recordRequest.current += 1; setSelected(null); setDetailError('') } }, '‹ 返回列表'),
              detailError
                ? h('div', { className: 'dsa-error' }, detailError)
                : detailLoading
                  ? h('div', { className: 'dsa-empty' }, '正在读取…')
                  : h('div', null,
                    h('div', { className: 'dsa-call-title', style: { padding: '0 2px 2px' } }, selected.summary.title || '语音通话'),
                    h('div', { className: 'dsa-call-meta', style: { padding: '0 2px 10px' } }, summaryLine(selected.summary)),
                    ...selected.entries.map((entry, index) => h('div', { key: index, className: `dsa-msg ${entry.kind}` },
                      h('span', { className: 'who' }, KIND_LABEL[entry.kind] || entry.kind),
                      h('span', { className: 'text' }, entry.text))),
                    selected.entries.length ? null : h('div', { className: 'dsa-empty' }, '这次通话没有留下文字记录。')))
            : callsError
              ? h('div', { className: 'dsa-error' }, callsError)
              : calls === null
                ? h('div', { className: 'dsa-empty' }, '正在读取通话记录…')
                : calls.length
                  ? calls.map(item => h('button', {
                    key: item.id,
                    type: 'button',
                    className: 'dsa-call',
                    onClick: () => void openRecord(item),
                  },
                  h('span', { className: 'dsa-call-title' }, item.title || '语音通话'),
                  h('span', { className: 'dsa-call-meta' }, summaryLine(item))))
                  : h('div', { className: 'dsa-empty' },
                    '还没有通话记录。',
                    h('br'),
                    '结束一通电话后，这里会出现它的文字记录。')))

      const callView = error
        ? h('div', { className: 'dsa-state error' }, error)
        : src
          ? h('iframe', {
            ref: frameRef,
            src,
            title: 'MOSS-Live 语音通话',
            allow: 'microphone; autoplay; clipboard-write',
            referrerPolicy: 'no-referrer',
            onLoad: () => {
              setFrameNote('loaded')
              handMicToFrame()
            },
            onError: () => setFrameNote('error'),
          })
          : h('div', { className: 'dsa-state' }, busy ? '正在接通…' : '准备中…')

      const panel = open
        ? h('div', { className: 'dsa-panel', role: 'dialog', 'aria-label': '语音通话' },
          h('div', { className: 'dsa-head' },
            h('span', { className: 'dsa-title' }, view === 'history' ? '通话记录' : '语音通话'),
            h('span', { className: 'dsa-sub' }, view === 'history' ? '' : (frameNote === 'error' ? '加载失败' : (micProbe || 'MOSS-Live'))),
            h('span', { className: 'spacer' }),
            view === 'call'
              ? h('button', {
                type: 'button',
                className: 'dsa-icon',
                title: '通话记录',
                'aria-label': '通话记录',
                onClick: showHistory,
              }, '🕘')
              : src
                ? h('button', {
                  type: 'button',
                  className: 'dsa-icon',
                  title: '返回通话',
                  'aria-label': '返回通话',
                  'aria-pressed': true,
                  onClick: () => setView('call'),
                }, '‹')
                : null,
            view === 'call' && src
              ? h('button', {
                type: 'button', className: 'dsa-icon', title: '在新窗口打开',
                onClick: () => window.open(src, 'dsh-moss-call'),
              }, '⤢')
              : null,
            h('button', { type: 'button', className: 'dsa-icon', title: '结束通话', 'aria-label': '结束通话', onClick: endCall }, '✕')),
          away
            ? h('div', { className: 'dsa-live' },
              h('span', { className: 'dot' }),
              h('span', null, '通话进行中'),
              h('span', { className: 'spacer' }),
              h('button', { type: 'button', className: 'dsa-link', onClick: () => setView('call') }, '返回通话'))
            : null,
          h('div', { className: 'dsa-body' + (away ? ' dsa-away' : '') },
            callView,
            view === 'history' ? historyView : null))
        : null

      return h(React.Fragment, null,
        h('span', { className: 'dsa-group' },
          h('button', {
            type: 'button',
            className: 'dsa-trigger' + (busy || inCall ? ' dsa-busy' : ''),
            title: '语音通话（MOSS-Live 实时双讲）',
            'aria-label': '语音通话',
            disabled: !sessionId || locked || busy,
            onClick: () => void openCall(),
          }, h('svg', { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
            h('path', {
              d: PHONE_PATH,
              stroke: 'currentColor',
              strokeWidth: '1.7',
              strokeLinejoin: 'round',
            }))),
          h('button', {
            type: 'button',
            className: 'dsa-caret',
            title: '通话记录',
            'aria-label': '通话记录',
            disabled: !sessionId || locked,
            onClick: () => {
              setOpen(true)
              showHistory()
            },
          }, h('svg', { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
            h('circle', { cx: 12, cy: 12, r: 8.2, stroke: 'currentColor', strokeWidth: 1.8 }),
            h('path', { d: 'M12 7.6V12l3 1.8', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })))),
        panel ? (createPortal ? createPortal(panel, document.body) : panel) : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const style = document.createElement('style')
        style.dataset.dshSpeechAgent = 'true'
        style.textContent = CSS
        document.head.appendChild(style)

        console.info('[dsh-speech-agent] mounted')
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'speech-agent',
          order: 20,
        }, props => h(CallButton, props)))
      },
    }
  },
})

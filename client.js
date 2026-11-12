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
 * during a call keeps the iframe alive (it is hidden, not unloaded).
 */
window.__ModuleLoader__.load({
  id: 'dsh-moss-live',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useRef, useState } = React
    const h = React.createElement

    let createPortal = null
    try {
      createPortal = require('react-dom').createPortal
    } catch {
      createPortal = null
    }

    const CSS = `
.dsa-group{display:inline-flex;align-items:center;gap:2px}
.dsa-trigger{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dsa-trigger:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsa-trigger:disabled{opacity:.4;cursor:default}
.dsa-trigger:focus-visible,.dsa-caret:focus-visible,.dsa-icon:focus-visible,.dsa-call:focus-visible,.dsa-link:focus-visible{outline:2px solid var(--dsw-alias-border-selected,#2f6df6);outline-offset:1px}
.dsa-trigger svg{width:17px;height:17px;display:block}
.dsa-trigger.dsa-busy svg{animation:dsa-pulse 1s ease-in-out infinite}
.dsa-caret{display:inline-flex;align-items:center;justify-content:center;width:22px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dsa-caret:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsa-caret:disabled{opacity:.4;cursor:default}
.dsa-caret svg{width:14px;height:14px;display:block}
@keyframes dsa-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.dsa-trigger.dsa-busy svg{animation:none}}

.dsa-panel{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:min(360px,calc(100vw - 40px));height:min(460px,calc(100vh - 40px));display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden}
.dsa-head{display:flex;align-items:center;gap:4px;padding:8px 8px 8px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#eee);flex:none}
.dsa-title{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary,#111);white-space:nowrap}
.dsa-sub{font-size:12px;color:var(--dsw-alias-label-tertiary,#999);margin-left:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px}
.dsa-head .spacer{flex:1}
.dsa-icon{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary,#666);cursor:pointer}
.dsa-icon:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2);color:var(--dsw-alias-label-primary,#111)}
.dsa-icon svg{width:16px;height:16px;display:block}
.dsa-icon[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2);color:var(--dsw-alias-label-primary,#111)}
.dsa-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;background:transparent}
.dsa-body iframe{width:100%;height:100%;border:0;display:block;background:transparent}
.dsa-body.dsa-away iframe{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}
.dsa-state{flex:1;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary,#666)}
.dsa-state.error{color:var(--dsw-alias-state-error-primary,#dc2626)}
.dsa-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.dsa-button{height:28px;padding:0 12px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#111);font-size:12px;line-height:26px;cursor:pointer}
.dsa-button:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2)}
.dsa-button.primary{background:var(--dsw-alias-label-primary,#111);border-color:transparent;color:var(--dsw-alias-bg-layer-1,#fff)}
.dsa-button.primary:hover{opacity:.9}

.dsa-live{display:flex;align-items:center;gap:8px;flex:none;padding:6px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#eee);background:var(--dsw-alias-bg-layer-2,#f7f7f8);font-size:12px;color:var(--dsw-alias-label-secondary,#666)}
.dsa-live .dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#22c55e);flex:none}
.dsa-live .spacer{flex:1}
.dsa-link{border:0;background:transparent;color:var(--dsw-alias-label-primary,#111);font-size:12px;cursor:pointer;text-decoration:underline;padding:0}

.dsa-history{position:absolute;inset:0;display:flex;flex-direction:column;min-height:0;background:var(--dsw-alias-bg-layer-1,#fff)}
.dsa-scroll{flex:1;min-height:0;overflow:auto;padding:8px}
.dsa-call{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;padding:8px 10px;border:0;border-radius:var(--dsw-radius-md,12px);background:transparent;cursor:pointer;font:inherit}
.dsa-call:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f2f2)}
.dsa-call-title{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary,#111);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsa-call-meta{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-empty{padding:28px 18px;text-align:center;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-empty .dsa-actions{margin-top:12px}
.dsa-error{padding:18px;text-align:center;font-size:12px;line-height:1.6;color:var(--dsw-alias-state-error-primary,#dc2626)}
.dsa-back{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#666);font-size:12px;cursor:pointer;padding:2px 0 8px 2px}
.dsa-back:hover{color:var(--dsw-alias-label-primary,#111)}
.dsa-msg{display:flex;flex-direction:column;gap:2px;margin:0 0 9px}
.dsa-msg .who{font-size:11px;color:var(--dsw-alias-label-tertiary,#999)}
.dsa-msg .text{font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary,#111);white-space:pre-wrap;word-break:break-word}
.dsa-msg.result .text,.dsa-msg.task .text{color:var(--dsw-alias-label-secondary,#666);border-left:2px solid var(--dsw-alias-border-l3,#ddd);padding-left:8px}
.dsa-msg.task .text{border-left-color:var(--dsw-alias-state-warning-primary,#f59e0b)}
.dsa-note{padding:6px 10px 2px;font-size:11px;color:var(--dsw-alias-label-tertiary,#999);text-align:center}
`

    const PATHS = {
      phone: 'M6.6 3.8c.9 0 1.7.6 1.9 1.5l.7 2.5c.2.8 0 1.6-.6 2.1l-1.2 1.1a13.8 13.8 0 0 0 5.6 5.6l1.1-1.2c.5-.6 1.3-.8 2.1-.6l2.5.7c.9.2 1.5 1 1.5 1.9v1.5c0 1.4-1.1 2.5-2.5 2.5C10.6 21.4 2.6 13.4 2.6 5.9c0-1.4 1.1-2.5 2.5-2.5h1.5Z',
      close: 'M7 7l10 10M17 7L7 17',
      external: 'M9 5h10v10M19 5l-8 8M15 19H5V9',
      back: 'M14 6l-6 6 6 6',
    }

    function icon(name, size = 16, strokeWidth = 1.7) {
      return h('svg', { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', width: size, height: size },
        h('path', { d: PATHS[name], stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    const HISTORY_ICON = size => h('svg', { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', width: size, height: size },
      h('circle', { cx: 12, cy: 12, r: 8.2, stroke: 'currentColor', strokeWidth: 1.7 }),
      h('path', { d: 'M12 7.6V12l3 1.8', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }))

    /** Older records only have their `YYYYMMDD-HHMMSS` id to date them. */
    function parseStamp(id) {
      const match = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})$/.exec(String(id || ''))
      if (!match) return null
      const [, year, month, day, hour, minute, second] = match.map(Number)
      return new Date(year, month - 1, day, hour, minute, second)
    }

    function whenOf(item) {
      const raw = item.startedAt || item.endedAt
      const date = raw ? new Date(raw) : parseStamp(item.id)
      return date && !Number.isNaN(date.getTime()) ? date : null
    }

    function formatWhen(item) {
      const date = whenOf(item)
      if (!date) return ''
      try {
        return new Intl.DateTimeFormat('zh-CN', {
          month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleString()
      }
    }

    function summaryLine(item) {
      const parts = [formatWhen(item)]
      if (item.turns) parts.push(`${item.turns} 轮对话`)
      if (item.tasks) parts.push(`${item.tasks} 个任务`)
      if (!item.turns && !item.tasks) parts.push(`${item.messages || 0} 条记录`)
      return parts.filter(Boolean).join(' · ')
    }

    const KIND_LABEL = { user: '你', assistant: '助手', task: '转给后台的任务', result: '后台结果' }
    const LIST_LIMIT = 50

    function CallButton(props) {
      const { sessionId } = props
      const [open, setOpen] = useState(false)
      const [busy, setBusy] = useState(false)
      const [src, setSrc] = useState('')
      const [view, setView] = useState('call')
      const [micError, setMicError] = useState('')
      const [micReady, setMicReady] = useState(false)
      const [error, setError] = useState('')
      const [frameFailed, setFrameFailed] = useState(false)
      const [calls, setCalls] = useState(null)
      const [callsLoading, setCallsLoading] = useState(false)
      const [callsError, setCallsError] = useState('')
      const [selected, setSelected] = useState(null)
      const [detailError, setDetailError] = useState('')
      const [detailLoading, setDetailLoading] = useState(false)

      const streamRef = useRef(null)
      const frameRef = useRef(null)
      const panelRef = useRef(null)
      const triggerRef = useRef(null)
      // Every start/stop bumps this; an await that resumes afterwards is stale
      // and must clean up instead of mutating state (or holding the microphone).
      const runRef = useRef(0)
      const recordRequest = useRef(0)
      const listRequest = useRef(0)
      const prevSession = useRef(sessionId)

      const stopMic = useCallback(() => {
        if (streamRef.current) {
          for (const track of streamRef.current.getTracks()) track.stop()
          streamRef.current = null
        }
      }, [])

      const endCall = useCallback(() => {
        runRef.current += 1
        stopMic()
        setOpen(false)
        setSrc('')
        setError('')
        setMicError('')
        setMicReady(false)
        setFrameFailed(false)
        setView('call')
        setSelected(null)
        setDetailError('')
        setDetailLoading(false)
        recordRequest.current += 1
        setBusy(false)
        try { triggerRef.current?.focus?.() } catch { /* unmounted */ }
      }, [stopMic])

      // A panel that unmounts (session switch, plugin reload) must not leave the
      // microphone open: the call page never owns the capture stream.
      useEffect(() => () => {
        runRef.current += 1
        stopMic()
      }, [stopMic])

      useEffect(() => {
        if (prevSession.current === sessionId) return
        prevSession.current = sessionId
        endCall()
      }, [sessionId, endCall])

      useEffect(() => {
        if (!open) return
        const timer = setTimeout(() => {
          const target = panelRef.current?.querySelector('button')
          if (target) target.focus()
          else panelRef.current?.focus?.()
        }, 0)
        return () => clearTimeout(timer)
      }, [open])

      const loadCalls = useCallback(async () => {
        const request = listRequest.current + 1
        listRequest.current = request
        setCallsLoading(true)
        setCallsError('')
        try {
          const response = await fetch(`/speech/calls?limit=${LIST_LIMIT}`, { method: 'POST' })
          const payload = await response.json().catch(() => ({}))
          if (request !== listRequest.current) return
          if (!response.ok) throw new Error(payload?.error?.message || `读取失败（HTTP ${response.status}）`)
          setCalls(Array.isArray(payload.calls) ? payload.calls : [])
        } catch (cause) {
          if (request !== listRequest.current) return
          setCallsError('读取通话记录失败：' + String(cause && cause.message ? cause.message : cause))
        } finally {
          if (request === listRequest.current) setCallsLoading(false)
        }
      }, [])

      const beginCall = useCallback(async ({ skipMic = false } = {}) => {
        const run = runRef.current + 1
        runRef.current = run
        setBusy(true)
        setError('')
        setMicError('')
        setFrameFailed(false)
        setSrc('')
        setView('call')
        setOpen(true)
        setSelected(null)

        if (!skipMic) {
          let stream = null
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
            })
          } catch (cause) {
            if (run !== runRef.current) return
            const name = cause && cause.name ? cause.name : 'Error'
            setMicError(name === 'NotAllowedError'
              ? 'DSH 没有麦克风权限：在系统设置（隐私与安全性 → 麦克风）或浏览器的站点权限里允许后重试。'
              : name === 'NotFoundError'
                ? '没有找到麦克风：接上输入设备后重试。'
                : `麦克风不可用（${name}）：检查系统输入设备与权限后重试。`)
            setMicReady(false)
            setBusy(false)
            return
          }
          if (run !== runRef.current) {
            for (const track of stream.getTracks()) track.stop()
            return
          }
          stopMic()
          streamRef.current = stream
          setMicReady(true)
        } else {
          stopMic()
          setMicReady(false)
        }

        try {
          const response = await fetch(`/speech/call/open?embed=1&session=${encodeURIComponent(sessionId)}`, { method: 'POST' })
          const payload = await response.json().catch(() => ({}))
          if (run !== runRef.current) return
          if (!response.ok || !payload.url) throw new Error(payload?.error?.message || `启动失败（HTTP ${response.status}）`)
          setSrc(payload.url)
        } catch (cause) {
          if (run !== runRef.current) return
          setError(String(cause && cause.message ? cause.message : cause))
          // A call that never opened must not keep the microphone.
          stopMic()
          setMicReady(false)
        } finally {
          if (run === runRef.current) setBusy(false)
        }
      }, [sessionId, stopMic])

      const openCall = useCallback(() => {
        // Already in a call: reopen the panel instead of hanging up and
        // starting a second one, which also used to leak the old stream.
        if (src) {
          setOpen(true)
          setView('call')
          return
        }
        void beginCall()
      }, [src, beginCall])

      const showHistory = useCallback(() => {
        recordRequest.current += 1
        setSelected(null)
        setDetailError('')
        setDetailLoading(false)
        setView('history')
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
          if (request !== recordRequest.current) return
          if (!response.ok) throw new Error(payload?.error?.message || `读取失败（HTTP ${response.status}）`)
          setSelected({ summary: { ...item, ...payload }, entries: payload.entries || [] })
        } catch (cause) {
          if (request !== recordRequest.current) return
          setDetailError('读取这次通话失败：' + String(cause && cause.message ? cause.message : cause))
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
        } catch { /* the page falls back to its own capture */ }
      }, [])

      const away = view === 'history' && Boolean(src)
      const inCall = Boolean(src)

      const callView = frameFailed
        ? h('div', { className: 'dsa-state error', role: 'alert' },
          h('span', null, '通话页加载失败：检查本地中继是否在运行（npm run doctor），然后重试。'),
          h('div', { className: 'dsa-actions' },
            h('button', {
              type: 'button',
              className: 'dsa-button',
              onClick: () => { setFrameFailed(false); void beginCall() },
            }, '重试')))
        : error
        ? h('div', { className: 'dsa-state error', role: 'alert' },
          h('span', null, error),
          h('div', { className: 'dsa-actions' },
            h('button', { type: 'button', className: 'dsa-button', onClick: () => void beginCall() }, '重试')))
        : micError
          ? h('div', { className: 'dsa-state error', role: 'alert' },
            h('span', null, micError),
            h('div', { className: 'dsa-actions' },
              h('button', { type: 'button', className: 'dsa-button primary', onClick: () => void beginCall() }, '重试'),
              h('button', { type: 'button', className: 'dsa-button', onClick: () => void beginCall({ skipMic: true }) }, '仍然打开（页面内申请）')))
          : src
            ? h('iframe', {
              ref: frameRef,
              src,
              title: 'MOSS-Live 语音通话',
              allow: 'microphone; autoplay; clipboard-write',
              referrerPolicy: 'no-referrer',
              tabIndex: away ? -1 : 0,
              'aria-hidden': away ? 'true' : undefined,
              onLoad: () => {
                setFrameFailed(false)
                handMicToFrame()
              },
              onError: () => setFrameFailed(true),
            })
            : h('div', { className: 'dsa-state', role: 'status' }, busy ? '正在接通…' : '准备中…')

      // Kept as plain branches: the nested ternary this replaced was unreadable
      // and easy to break when adding a state.
      let historyBody
      if (selected) {
        historyBody = h(React.Fragment, null,
          h('button', {
            type: 'button',
            className: 'dsa-back',
            onClick: () => { recordRequest.current += 1; setSelected(null); setDetailError('') },
          }, icon('back', 14), '返回列表'),
          detailError
            ? h('div', { className: 'dsa-error', role: 'alert' }, detailError)
            : detailLoading
              ? h('div', { className: 'dsa-empty', role: 'status' }, '正在读取…')
              : h('div', null,
                h('div', { className: 'dsa-call-title', style: { padding: '0 2px 2px' } }, selected.summary.title || '语音通话'),
                h('div', { className: 'dsa-call-meta', style: { padding: '0 2px 10px' } }, summaryLine(selected.summary)),
                ...selected.entries.map((entry, index) => h('div', { key: index, className: `dsa-msg ${entry.kind}` },
                  h('span', { className: 'who' }, KIND_LABEL[entry.kind] || entry.kind),
                  h('span', { className: 'text' }, entry.text))),
                selected.entries.length ? null : h('div', { className: 'dsa-empty' }, '这次通话没有留下文字记录。')))
      } else if (callsError) {
        historyBody = h('div', { className: 'dsa-error', role: 'alert' },
          h('div', null, callsError),
          h('div', { className: 'dsa-actions' },
            h('button', { type: 'button', className: 'dsa-button', onClick: () => void loadCalls() }, '重试')))
      } else if (callsLoading) {
        historyBody = h('div', { className: 'dsa-empty', role: 'status' }, '正在读取通话记录…')
      } else if (calls && calls.length) {
        historyBody = h(React.Fragment, null,
          calls.map(item => h('button', {
            key: item.id,
            type: 'button',
            className: 'dsa-call',
            onClick: () => void openRecord(item),
          },
          h('span', { className: 'dsa-call-title' }, item.title || '语音通话'),
          h('span', { className: 'dsa-call-meta' }, summaryLine(item)))),
          calls.length >= LIST_LIMIT ? h('div', { className: 'dsa-note' }, `只显示最近 ${LIST_LIMIT} 次通话`) : null)
      } else {
        historyBody = h('div', { className: 'dsa-empty' },
          '还没有通话记录。',
          h('br'),
          '结束一通电话后，这里会出现它的文字记录。',
          h('div', { className: 'dsa-actions' },
            h('button', {
              type: 'button',
              className: 'dsa-button primary',
              disabled: busy,
              onClick: () => void beginCall(),
            }, '开始通话')))
      }

      const historyView = h('div', { className: 'dsa-history' },
        h('div', { className: 'dsa-scroll' }, historyBody))

      const headerClose = busy && !src
        ? () => {
          runRef.current += 1
          setBusy(false)
          setMicError('')
          setOpen(false)
          stopMic()
          try { triggerRef.current?.focus?.() } catch { /* unmounted */ }
        }
        : endCall

      const panel = open
        ? h('div', {
          className: 'dsa-panel',
          role: 'dialog',
          'aria-modal': 'false',
          'aria-label': view === 'history' ? '通话记录' : '语音通话',
          ref: panelRef,
          tabIndex: -1,
          onKeyDown: event => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              headerClose()
            }
          },
        },
        h('div', { className: 'dsa-head' },
          h('span', { className: 'dsa-title' }, view === 'history' ? '通话记录' : '语音通话'),
          h('span', { className: 'dsa-sub' }, view === 'history' ? '' : (micReady ? '' : (micError ? '麦克风不可用' : 'MOSS-Live'))),
          h('span', { className: 'spacer' }),
          view === 'call'
            ? h('button', {
              type: 'button',
              className: 'dsa-icon',
              title: '通话记录',
              'aria-label': '通话记录',
              onClick: showHistory,
            }, HISTORY_ICON(16))
            : src
              ? h('button', {
                type: 'button',
                className: 'dsa-icon',
                title: '返回通话',
                'aria-label': '返回通话',
                onClick: () => setView('call'),
              }, icon('back', 16))
              : null,
          view === 'call' && src
            ? h('button', {
              type: 'button', className: 'dsa-icon', title: '在新窗口打开', 'aria-label': '在新窗口打开',
              onClick: () => window.open(src, 'dsh-moss-call'),
            }, icon('external', 15))
            : null,
          h('button', {
            type: 'button',
            className: 'dsa-icon',
            title: busy && !src ? '取消接通' : (src ? '结束通话并关闭面板' : '关闭'),
            'aria-label': busy && !src ? '取消接通' : (src ? '结束通话并关闭面板' : '关闭'),
            onClick: headerClose,
          }, icon('close', 15))),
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
            ref: triggerRef,
            type: 'button',
            className: 'dsa-trigger' + (busy || inCall ? ' dsa-busy' : ''),
            title: inCall ? '返回通话面板' : '语音通话（MOSS-Live 实时双讲）',
            'aria-label': inCall ? '返回通话面板' : '语音通话',
            disabled: (!sessionId && !src) || busy,
            onClick: openCall,
          }, icon('phone', 17)),
          h('button', {
            type: 'button',
            className: 'dsa-caret',
            title: '通话记录',
            'aria-label': '通话记录',
            disabled: busy,
            onClick: () => {
              setOpen(true)
              showHistory()
            },
          }, HISTORY_ICON(14))),
        panel ? (createPortal ? createPortal(panel, document.body) : panel) : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.dshSpeechAgent = 'true'
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        })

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

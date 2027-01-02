import React, { useEffect, useId, useMemo, useRef, useState } from 'react'

import styles from './styles.css'
import { parseMxml } from './mxml.js'
import { summarizeProgram } from './authoring.js'
import { generateCode } from './generator.js'
import { highlightCode } from './highlight.js'
import { BlockMark, Icon } from './icons.jsx'
import { BlockTreeView } from './SnapshotView.jsx'
import { BlocklyTreeView } from './BlocklyView.jsx'
import { OfficialMpythonFrame } from './OfficialMpythonFrame.jsx'

const POLL_MS = 1000

const TABS = [
  { id: 'blocks', label: '积木', icon: 'stack' },
  { id: 'code', label: 'MicroPython', icon: 'code' },
  { id: 'xml', label: 'MXML 源码', icon: 'file' },
]

const KIND_META = {
  open: { label: '打开工程', icon: 'folderOpen' },
  create: { label: '新建工程', icon: 'plus' },
  edit: { label: '修改', icon: 'pencil' },
  finish: { label: '完成', icon: 'check' },
  launch: { label: 'mPython', icon: 'external' },
  shortcut: { label: '快捷方式', icon: 'target' },
}

async function callApi(payload) {
  const response = await fetch('/mpython-blocks/api', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  let data = null
  try { data = await response.json() } catch { /* handled below */ }
  if (!response.ok || !data || data.ok === false) {
    const message = data?.message || `创作台暂时没有响应（HTTP ${response.status}）。`
    throw new Error(message)
  }
  return data
}

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browser engines / restricted clipboard contexts.
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    area.style.top = '0'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, area.value.length)
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy')
    area.remove()
    return Boolean(ok)
  } catch {
    return false
  }
}

function timeLabel(iso) {
  try {
    return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date(iso))
  } catch {
    return ''
  }
}

function dateTimeLabel(iso) {
  try { return new Date(iso).toLocaleString('zh-CN', { hour12: false }) } catch { return iso }
}

function projectTimeLabel(iso) {
  try {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    const now = new Date()
    const time = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
    if (date.toDateString() === now.toDateString()) return `今天 ${time}`
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (date.toDateString() === yesterday.toDateString()) return `昨天 ${time}`
    return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' }).format(date)
  } catch {
    return ''
  }
}

/* ── shared pieces ───────────────────────────────────────────────────── */

function ToastView({ toast, onClose }) {
  const icon = toast.kind === 'success' ? 'check' : toast.kind === 'error' ? 'alert' : 'info'
  return (
    <div className="mx-toast" data-kind={toast.kind} role={toast.kind === 'error' ? 'alert' : 'status'} aria-live={toast.kind === 'error' ? 'assertive' : 'polite'}>
      <span className="mx-toast-icon"><Icon name={icon} size={15} /></span>
      <span className="mx-toast-msg">{toast.message}</span>
      <button type="button" className="mx-toast-close" aria-label="关闭提示" onClick={onClose}><Icon name="close" size={13} /></button>
    </div>
  )
}

function ModalFrame({ title, onClose, children, narrow = false }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    previousFocus.current = document.activeElement
    const frame = window.requestAnimationFrame(() => dialogRef.current?.focus())
    return () => {
      window.cancelAnimationFrame(frame)
      const previous = previousFocus.current
      if (previous instanceof HTMLElement && previous.isConnected && !previous.disabled) {
        try { previous.focus({ preventScroll: true }) } catch { /* opener is gone */ }
      }
    }
  }, [])

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (!dialog) return
    const focusable = [...dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(element => element.getClientRects().length > 0)
    if (focusable.length === 0) { event.preventDefault(); return }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault(); last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus()
    }
  }

  return (
    <div
      className="mx-modal-backdrop"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div
        ref={dialogRef}
        className={`mx-modal${narrow ? ' mx-modal-narrow' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <div className="mx-modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="mx-iconbtn" aria-label="关闭对话框" onClick={onClose}><Icon name="close" size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function EmptyTraceArt() {
  return (
    <div className="mx-empty-art" aria-hidden="true">
      <BlockMark size={62} />
      <span className="mx-empty-orbit" />
      <span className="mx-empty-orbit mx-empty-orbit-two" />
    </div>
  )
}

function EmptyState() {
  return (
    <section className="mx-empty" aria-label="还没有创作记录">
      <EmptyTraceArt />
      <p className="mx-empty-kicker">本鱼的 mPython 创作台</p>
      <h2>还没有代写记录，<br />先跟本鱼说一句吧。</h2>
      <p className="mx-empty-lead">
        在对话里直接告诉本鱼想写什么，例如：「帮我写一个从网络同步时间的 mPython 程序，Wi-Fi 改成家里的网络。」
        本鱼会读取、改写并校验真正的 <code>.mxml</code> 工程；它每动一步，这里就会出现一条带前后快照的记录。
      </p>
      <div className="mx-empty-grid">
        <div className="mx-empty-card">
          <span className="mx-empty-num">01</span>
          <strong>本鱼动手</strong>
          <span>读懂官方示例、改字段、加积木，不是你手动拖。</span>
        </div>
        <div className="mx-empty-card">
          <span className="mx-empty-num">02</span>
          <strong>过程直播</strong>
          <span>每步都有中文说明、改动清单和完整快照。</span>
        </div>
        <div className="mx-empty-card">
          <span className="mx-empty-num">03</span>
          <strong>成品可用</strong>
          <span>写回真正的 mPython 工程，可直接交给 mPython。</span>
        </div>
      </div>
    </section>
  )
}

function ConnectingState({ error, onRetry }) {
  return (
    <div className="mx-state" role={error ? 'alert' : 'status'}>
      {error ? <span className="mx-state-icon"><Icon name="alert" size={22} /></span> : <span className="mx-spinner" aria-hidden="true" />}
      <strong>{error ? '还没连上创作台' : '正在连接创作台…'}</strong>
      {error ? <p>{error}</p> : null}
      {error ? (
        <button type="button" className="mx-btn" onClick={onRetry}>再试一次</button>
      ) : null}
    </div>
  )
}

/* ── main page ────────────────────────────────────────────────────────── */

export function MpythonStudioPage({ sessionId = null }) {
  const [payload, setPayload] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [selectedSeq, setSelectedSeq] = useState(null)
  const [tab, setTab] = useState('blocks')
  const [helpOpen, setHelpOpen] = useState(false)
  const [busy, setBusy] = useState(null)
  const [toast, setToast] = useState(null)
  const [official, setOfficial] = useState(null)
  const [officialError, setOfficialError] = useState(null)
  const [projectsOpen, setProjectsOpen] = useState(false)

  const revRef = useRef(-1)
  const pollingRef = useRef(false)
  const projectRef = useRef(null)
  const timelineRef = useRef(null)
  const projectMenuRef = useRef(null)

  async function refreshState({ force = false } = {}) {
    if (pollingRef.current) {
      if (!force) return null
      // A mutation just finished while the periodic read was in flight.
      // Wait for it to settle, then read again instead of dropping the refresh.
      const started = Date.now()
      while (pollingRef.current && Date.now() - started < 5000) {
        await new Promise(resolve => window.setTimeout(resolve, 30))
      }
      if (pollingRef.current) return null
    }
    pollingRef.current = true
    try {
      const data = await callApi({
        op: 'studio.get',
        sessionId,
        ...(revRef.current >= 0 ? { sinceRev: revRef.current } : {}),
      })
      if (data.unchanged) {
        setLoadError(null)
        return data
      }
      revRef.current = data.rev
      setPayload(data)
      setLoadError(null)
      return data
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error))
      return null
    } finally {
      pollingRef.current = false
    }
  }

  useEffect(() => {
    let disposed = false
    let timer = null
    const tick = async () => {
      if (disposed) return
      if (!document.hidden) await refreshState()
      if (!disposed) timer = window.setTimeout(tick, POLL_MS)
    }
    tick()
    const onVisible = () => { if (!document.hidden) refreshState() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      disposed = true
      if (timer) window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [sessionId])

  const active = payload?.active ?? null
  const projects = payload?.projects ?? []
  const events = active?.events ?? []
  const latestEvent = events.length > 0 ? events[events.length - 1] : null
  const selectedEvent = selectedSeq === null ? latestEvent : (events.find(event => event.seq === selectedSeq) ?? latestEvent)
  const isLatest = !selectedEvent || selectedEvent === latestEvent
  const snapshotXml = selectedEvent?.afterXml ?? active?.xml ?? ''

  const parsedSnapshot = useMemo(() => (snapshotXml ? parseMxml(snapshotXml) : null), [snapshotXml])
  const currentParsed = useMemo(() => (active?.xml ? parseMxml(active.xml) : null), [active?.xml])
  const snapshotSummary = useMemo(() => (parsedSnapshot?.ok ? summarizeProgram(parsedSnapshot.program) : null), [parsedSnapshot])
  const currentSummary = useMemo(() => (currentParsed?.ok ? summarizeProgram(currentParsed.program) : null), [currentParsed])
  const preview = useMemo(() => {
    if (!parsedSnapshot?.ok) return null
    try { return generateCode(parsedSnapshot.program) } catch (error) {
      return { code: '', ok: false, warnings: [], error: error instanceof Error ? error.message : String(error) }
    }
  }, [parsedSnapshot])
  const mpythonWeb = payload?.mpythonWeb ?? null
  const officialAvailable = Boolean(mpythonWeb?.available && mpythonWeb?.entryUrl)
  const officialEngineOn = officialAvailable && !!parsedSnapshot?.ok && !officialError
  const officialCurrent = officialEngineOn && official && official.xml === snapshotXml ? official : null
  const useBlockly = !officialEngineOn && tab === 'blocks' && !!parsedSnapshot?.ok && !snapshotSummary?.unsupported?.length
  const displayCode = officialEngineOn ? (officialCurrent?.code ?? '') : (preview?.code || '')
  const codeLines = useMemo(() => (displayCode ? highlightCode(displayCode) : []), [displayCode])

  useEffect(() => {
    if (!active) {
      projectRef.current = null
      setSelectedSeq(null)
      return
    }
    if (projectRef.current !== active.id) {
      projectRef.current = active.id
      setSelectedSeq(null)
      setTab('blocks')
      return
    }
    if (selectedSeq !== null && !events.some(event => event.seq === selectedSeq)) setSelectedSeq(null)
  }, [active?.id, events, selectedSeq])

  useEffect(() => {
    if (selectedSeq === null && timelineRef.current) timelineRef.current.scrollTop = timelineRef.current.scrollHeight
  }, [latestEvent?.seq, selectedSeq, active?.id])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => {
      setToast(current => (current?.id === toast.id ? null : current))
    }, toast.kind === 'error' ? 7000 : 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!projectsOpen) return undefined
    const onPointerDown = event => {
      if (projectMenuRef.current && !projectMenuRef.current.contains(event.target)) setProjectsOpen(false)
    }
    const onKeyDown = event => {
      if (event.key === 'Escape') setProjectsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [projectsOpen])

  useEffect(() => {
    setProjectsOpen(false)
  }, [active?.id])

  useEffect(() => {
    setOfficial(null)
    setOfficialError(null)
  }, [active?.id, mpythonWeb?.entryUrl])

  const showToast = (kind, message) => setToast({ id: `${Date.now()}-${Math.random()}`, kind, message })

  async function handleLaunch() {
    if (busy) return
    setBusy('launch')
    try {
      const data = await callApi({ op: 'studio.launch', sessionId })
      const result = data.result
      if (result?.ok) {
        showToast('success', result.note || '已交给 mPython 打开成品。')
      } else {
        showToast('error', result?.message || '没能打开 mPython；成品仍然安全保存着。')
      }
      await refreshState({ force: true })
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(null)
    }
  }

  async function handleReveal() {
    if (busy) return
    setBusy('reveal')
    try {
      await callApi({ op: 'studio.reveal', sessionId })
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(null)
    }
  }

  async function handleSelectProject(projectId) {
    if (busy) return
    setProjectsOpen(false)
    if (active && projectId === active.id) return
    setBusy('select')
    try {
      const data = await callApi({ op: 'studio.select', projectId, sessionId })
      if (data?.result?.ok === false) throw new Error(data.result.message || '切换项目失败。')
      await refreshState({ force: true })
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(null)
    }
  }

  async function handleCopy() {
    let text = ''
    let label = ''
    if (tab === 'code') { text = displayCode; label = officialEngineOn ? 'mPython 原版 MicroPython' : 'MicroPython 预览' }
    else if (tab === 'xml') { text = snapshotXml; label = 'MXML 源码' }
    if (!text) {
      showToast('info', tab === 'code' ? '还没有可复制的代码（原版引擎可能还在生成，或这个工程没有语句）。' : '还没有可复制的 XML。')
      return
    }
    const ok = await copyTextToClipboard(text)
    if (ok) showToast('success', `${label}已复制。`)
    else showToast('error', '复制失败，请在内容区里手动选择再复制。')
  }

  function handleOfficialResult(result) {
    if (!result || result.ok !== true) {
      setOfficial(null)
      setOfficialError(result?.error || 'mPython 原版引擎没有返回结果。')
      return
    }
    setOfficial(result)
  }

  function handleOfficialError(message) {
    setOfficial(null)
    setOfficialError(message || 'mPython 原版引擎没有载入。')
  }

  function selectTab(next) {
    setTab(next)
  }

  const runtime = payload?.mpython
  const launcherText = runtime?.shortcutExists
    ? `mPython.lnk → ${runtime.exe || runtime.shortcutTarget || '（目标未解析）'}`
    : `mPython：${runtime?.exe || '（未找到）'}`
  const paths = payload?.paths
  const copyAvailable = tab === 'code' ? Boolean(displayCode.trim()) : tab === 'xml' ? Boolean(snapshotXml.trim()) : false

  if (!payload) {
    return (
      <div className="mx-page" role="region" aria-label="mPython 创作台">
        <style>{styles}</style>
        <header className="mx-topbar">
          <div className="mx-brand">
            <BlockMark size={34} className="mx-brand-mark" />
            <div className="mx-brand-text">
              <div className="mx-brand-title-row"><h1>mPython 创作台</h1><span className="mx-badge">MXML</span></div>
              <p className="mx-brand-sub">本鱼代写 · 每一步都看得见</p>
            </div>
          </div>
        </header>
        <ConnectingState error={loadError} onRetry={() => { refreshState({ force: true }) }} />
        {helpOpen ? <HelpModal paths={paths} runtime={runtime} onClose={() => setHelpOpen(false)} /> : null}
      </div>
    )
  }

  return (
    <div className="mx-page" role="region" aria-label="mPython 创作台：本鱼的编写过程">
      <style>{styles}</style>

      <header className="mx-topbar">
        <div className="mx-brand">
          <BlockMark size={34} className="mx-brand-mark" />
          <div className="mx-brand-text">
            <div className="mx-brand-title-row">
              <h1>mPython 创作台</h1>
              <span className="mx-badge">MXML</span>
              <span className="mx-viewer-badge">观景台 · 只读</span>
            </div>
            <p className="mx-brand-sub">本鱼代写 mPython 工程 · 每一步都看得见</p>
          </div>
        </div>
        <div className="mx-topbar-right">
          <span className="mx-sync-pill" title="创作台每秒自动同步一次本机的创作记录"><span className="mx-sync-dot" aria-hidden="true" />过程直播</span>
          <button type="button" className="mx-iconbtn" aria-label="使用说明" title="使用说明" onClick={() => setHelpOpen(true)}>
            <Icon name="help" size={18} />
          </button>
        </div>
      </header>

      {loadError ? (
        <div className="mx-connection-banner" role="status">
          <Icon name="alert" size={14} />
          <span>与创作台的连接暂时不稳：{loadError}。页面会自动重试。</span>
        </div>
      ) : null}

      {!active ? (
        <EmptyState />
      ) : (
        <>
          <section className="mx-project" aria-label="当前工程">
            <div className="mx-project-main">
              <div className="mx-project-title-row">
                <span className="mx-file-glyph" aria-hidden="true"><Icon name="file" size={15} /></span>
                <h2 className="mx-project-title" title={active.path}>{active.title}</h2>
                <span className="mx-status" data-status={active.status === 'done' ? 'done' : 'writing'}>
                  <span className="mx-status-dot" aria-hidden="true" />
                  {active.status === 'done' ? '已完成' : '本鱼正在编写'}
                </span>
              </div>
              <div className="mx-project-sub">
                <span className="mx-project-path" title={active.path}>{active.path}</span>
                <span className="mx-dot-sep" aria-hidden="true">·</span>
                <span>{currentSummary?.activeBlockCount ?? '—'} 个积木</span>
                <span className="mx-dot-sep" aria-hidden="true">·</span>
                <span>{events.length} 步记录</span>
              </div>
              <div className="mx-launch-hint" title={launcherText}>
                <span className="mx-launch-label">启动器</span>
                <code>mPython.lnk</code>
                <span className="mx-launch-arrow" aria-hidden="true">→</span>
                <code>{runtime?.exe || runtime?.shortcutTarget || '（未找到 mPython）'}</code>
              </div>
            </div>
            <div className="mx-project-actions">
              <div className="mx-project-switcher" ref={projectMenuRef}>
                <button
                  type="button"
                  className="mx-btn mx-btn-quiet mx-project-picker"
                  aria-haspopup="menu"
                  aria-expanded={projectsOpen}
                  aria-label={`历史项目：这个对话里共 ${projects.length} 个工程`}
                  title="切换这个对话里之前的工程"
                  onClick={() => setProjectsOpen(open => !open)}
                  disabled={Boolean(busy)}
                >
                  <Icon name="stack" size={14} />
                  <span>历史项目</span>
                  <span className="mx-picker-count" aria-hidden="true">{projects.length}</span>
                  <Icon name="chevronDown" size={12} className="mx-picker-chevron" />
                </button>
                {projectsOpen ? (
                  <div className="mx-project-menu" role="menu" aria-label="这个对话里的历史项目">
                    <div className="mx-project-menu-head">
                      <strong>这个对话里的项目</strong>
                      <span>切过去后，左侧会显示它的全部步骤</span>
                    </div>
                    {projects.length === 0 ? (
                      <p className="mx-project-menu-empty">这个对话还没有保存的工程。</p>
                    ) : (
                      <ul className="mx-project-menu-list">
                        {projects.map(project => {
                          const current = project.id === active.id
                          const stamp = projectTimeLabel(project.updatedAt)
                          return (
                            <li key={project.id}>
                              <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={current}
                                aria-label={`切换到《${project.title}》：${project.status === 'done' ? '已完成' : '编写中'}，${project.stepCount} 步`}
                                className="mx-project-option"
                                data-active={current ? 'true' : 'false'}
                                title={project.path}
                                onClick={() => handleSelectProject(project.id)}
                                disabled={Boolean(busy)}
                              >
                                <span className="mx-project-option-main">
                                  <span className="mx-project-option-title">{project.title}</span>
                                  <span className="mx-project-option-meta">
                                    <span className="mx-project-option-state" data-status={project.status}>
                                      {project.status === 'done' ? '已完成' : '编写中'}
                                    </span>
                                    <span className="mx-dot-sep" aria-hidden="true">·</span>
                                    <span>{project.stepCount} 步</span>
                                    {stamp ? (
                                      <>
                                        <span className="mx-dot-sep" aria-hidden="true">·</span>
                                        <span title={dateTimeLabel(project.updatedAt)}>{stamp}</span>
                                      </>
                                    ) : null}
                                  </span>
                                </span>
                                {current ? (
                                  <span className="mx-project-option-current"><Icon name="check" size={13} /><span>当前</span></span>
                                ) : (
                                  <span className="mx-project-option-go">查看</span>
                                )}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                    <p className="mx-project-menu-foot">只列出这个对话保存过的工程；新对话不会带入这里的历史。</p>
                  </div>
                ) : null}
              </div>
              <button type="button" className="mx-btn mx-btn-quiet" onClick={handleReveal} disabled={Boolean(busy)}>
                <Icon name="folderOpen" size={14} /><span>打开文件夹</span>
              </button>
              <button type="button" className="mx-btn mx-btn-primary" onClick={handleLaunch} disabled={Boolean(busy)} aria-busy={busy === 'launch' ? 'true' : undefined}>
                {busy === 'launch' ? <span className="mx-spin" aria-hidden="true" /> : <Icon name="external" size={14} />}
                <span>{busy === 'launch' ? '正在请求打开…' : '在 mPython 中打开'}</span>
              </button>
            </div>
          </section>

          <div className="mx-workspace">
            <aside className="mx-timeline-pane" aria-label="本鱼的编写步骤">
              <div className="mx-pane-head">
                <div>
                  <h2 className="mx-pane-title">本鱼写到了哪</h2>
                  <p className="mx-pane-sub">点任意一步，右侧切到它之后的成品</p>
                </div>
                <span className="mx-pane-count">{events.length} 步</span>
              </div>
              <ol className="mx-timeline" ref={timelineRef}>
                {events.length === 0 ? <li className="mx-timeline-empty">还没有步骤记录。</li> : events.map(event => {
                  const meta = KIND_META[event.kind] ?? { label: event.kind, icon: 'info' }
                  const selected = selectedEvent?.seq === event.seq
                  const last = event === latestEvent
                  return (
                    <li key={event.id}>
                      <button
                        type="button"
                        className="mx-step"
                        data-selected={selected ? 'true' : 'false'}
                        data-kind={event.kind}
                        aria-current={selected ? 'step' : undefined}
                        aria-label={`第 ${event.seq + 1} 步，${meta.label}：${event.title}${event.changes?.length ? `，${event.changes.length} 处改动` : ''}`}
                        onClick={() => setSelectedSeq(last ? null : event.seq)}
                      >
                        <span className="mx-step-marker" aria-hidden="true"><Icon name={meta.icon} size={13} /></span>
                        <span className="mx-step-content">
                          <span className="mx-step-top">
                            <span className="mx-step-kind">{meta.label}</span>
                            <span className="mx-step-no">第 {event.seq + 1} 步</span>
                            <time className="mx-step-time" dateTime={event.at} title={dateTimeLabel(event.at)}>{timeLabel(event.at)}</time>
                            {last ? <span className="mx-step-latest">最新</span> : null}
                          </span>
                          <span className="mx-step-title">{event.title}</span>
                          {event.changes?.length ? <span className="mx-step-sub">{event.changes.length} 处改动</span> : null}
                          {!event.changes?.length && event.kind === 'finish' && event.detail ? <span className="mx-step-sub mx-step-excerpt">{event.detail}</span> : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
              <p className="mx-timeline-foot">过程记录保存在本机；刷新或重开页面不会丢。</p>
            </aside>

            <main className="mx-detail-pane" aria-label="所选步骤之后的工程快照">
              <div className="mx-detail-head">
                <div className="mx-detail-heading">
                  <div className="mx-detail-eyebrow">
                    <span>{selectedEvent ? `第 ${(selectedEvent.seq ?? 0) + 1} 步之后` : '当前快照'}</span>
                    {selectedEvent ? <><span className="mx-dot-sep" aria-hidden="true">·</span><span>{KIND_META[selectedEvent.kind]?.label ?? selectedEvent.kind}</span></> : null}
                    {isLatest ? <><span className="mx-dot-sep" aria-hidden="true">·</span><span className="mx-now-tag">{active.status === 'done' ? '最终成品' : '当前成品'}</span></> : <><span className="mx-dot-sep" aria-hidden="true">·</span><span>历史快照</span></>}
                  </div>
                  <h2 className="mx-detail-title">{selectedEvent?.title ?? active.title}</h2>
                  {selectedEvent?.detail ? <p className="mx-detail-desc">{selectedEvent.detail}</p> : null}
                  {selectedEvent?.changes?.length ? (
                    <ul className="mx-change-list" aria-label="本步改动">
                      {selectedEvent.changes.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  ) : null}
                </div>
                <div className="mx-detail-actions">
                  {!isLatest ? (
                    <button type="button" className="mx-btn mx-btn-quiet mx-btn-small" onClick={() => setSelectedSeq(null)}>
                      <Icon name="arrowDown" size={13} /><span>回到最新</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="mx-viewbar">
                <div className="mx-tabs" role="tablist" aria-label="快照视图">
                  {TABS.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      className="mx-tab"
                      aria-selected={tab === item.id}
                      onClick={() => selectTab(item.id)}
                    >
                      <Icon name={item.icon} size={14} /><span>{item.label}</span>
                    </button>
                  ))}
                </div>
                <div className="mx-viewbar-right">
                  {snapshotSummary ? (
                    <span className="mx-view-meta" title={officialEngineOn ? `由 mPython 原版引擎提供：${mpythonWeb?.version || 'mPython 0.8.8'}` : undefined}>
                      {officialCurrent?.blockCount ?? snapshotSummary.activeBlockCount} 个积木
                      {officialEngineOn ? ' · mPython 原版引擎' : useBlockly ? ' · Blockly 只读' : ''}
                    </span>
                  ) : null}
                  {tab !== 'blocks' && snapshotXml ? (
                    <button type="button" className="mx-copy-btn" onClick={handleCopy} disabled={!copyAvailable} title={copyAvailable ? undefined : '当前还没有可复制的内容'}>
                      <Icon name="copy" size={13} /><span>{tab === 'code' ? '复制代码' : '复制 XML'}</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <div
                className={`mx-view-body${officialEngineOn && tab === 'blocks' ? ' mx-view-body-official' : ''}${useBlockly ? ' mx-view-body-blockly' : ''}`}
                role="tabpanel"
                aria-label={`${TABS.find(item => item.id === tab)?.label ?? ''}快照`}
              >
                {officialEngineOn ? (
                  <OfficialMpythonFrame
                    entryUrl={mpythonWeb.entryUrl}
                    snapshotXml={snapshotXml}
                    title={active.title}
                    visible={tab === 'blocks'}
                    onResult={handleOfficialResult}
                    onError={handleOfficialError}
                  />
                ) : null}

                {!parsedSnapshot?.ok ? (
                  <div className="mx-parse-error" role="alert">
                    <Icon name="alert" size={16} />
                    <div>
                      <strong>这个快照没有通过 XML 解析</strong>
                      <p>{parsedSnapshot?.error?.message ?? '快照为空。'}</p>
                    </div>
                  </div>
                ) : null}

                {officialError ? (
                  <div className="mx-notice" role="note">
                    <Icon name="alert" size={14} />
                    <span>mPython 原版引擎没能载入：{officialError} 已回退为内置常用积木 / 参考预览。</span>
                    <button
                      type="button"
                      className="mx-btn mx-btn-quiet mx-btn-small mx-notice-action"
                      onClick={() => { setOfficialError(null); setOfficial(null) }}
                    >重试</button>
                  </div>
                ) : null}

                {!officialAvailable && !officialError ? (
                  <div className="mx-notice" role="note">
                    <Icon name="info" size={14} />
                    <span>内置的 mPython 原版 Web 引擎不可用{mpythonWeb?.reason ? `（${mpythonWeb.reason}）` : ''}，当前用内置常用积木视图与参考预览。可重载插件或检查插件包中的 assets/mpython-web。</span>
                  </div>
                ) : null}

                {parsedSnapshot?.ok && !officialEngineOn && snapshotSummary?.unsupported?.length ? (
                  <div className="mx-notice" role="note">
                    <Icon name="alert" size={14} />
                    <span>
                      {tab === 'blocks'
                        ? `包含尚未适配为 Blockly 积木的类型：${snapshotSummary.unsupported.join('、')}。这份快照的积木区暂以卡片视图显示；它们会原样保留在 .mxml 中，MicroPython 预览可能不完整。`
                        : `包含本创作台尚未适配显示的积木：${snapshotSummary.unsupported.join('、')}。它们会原样保留在 .mxml 中，MicroPython 预览可能不完整。`}
                    </span>
                  </div>
                ) : null}

                {tab === 'blocks' ? (
                  parsedSnapshot?.ok ? (
                    officialEngineOn ? null : (
                      useBlockly
                        ? <BlocklyTreeView snapshotXml={snapshotXml} program={parsedSnapshot.program} />
                        : <BlockTreeView program={parsedSnapshot.program} />
                    )
                  ) : null
                ) : null}

                {tab === 'code' ? (
                  parsedSnapshot?.ok ? (
                    officialEngineOn && !officialCurrent ? (
                      <div className="mx-view-empty mx-official-wait" role="status">
                        <span className="mx-spin" aria-hidden="true" /><span>正在从 mPython 原版引擎取生成代码…</span>
                      </div>
                    ) : (!officialEngineOn && preview?.error) ? (
                      <div className="mx-parse-error" role="alert"><Icon name="alert" size={16} /><div><strong>预览生成失败</strong><p>{preview.error}</p></div></div>
                    ) : (
                      <>
                        {!officialEngineOn && preview && preview.ok === false ? <div className="mx-notice" role="note"><Icon name="alert" size={14} /><span>含未适配积木，下面的 MicroPython 预览并不完整；请以 mPython 自己生成的代码为准。</span></div> : null}
                        <div className="mx-code-shell">
                          {displayCode.trim() ? (
                            <div className="mx-code-inner">
                              <div className="mx-code-gutter" aria-hidden="true">
                                {codeLines.map((_, index) => <div key={index}>{index + 1}</div>)}
                              </div>
                              <pre className="mx-code-pre" aria-label={officialEngineOn ? 'MicroPython 代码（mPython 原版生成）' : 'MicroPython 参考预览'} tabIndex={0}>
                                <code>
                                  {codeLines.map((tokens, index) => (
                                    <span className="mx-code-line" key={index}>
                                      {tokens.map((token, tokenIndex) => (
                                        <span key={tokenIndex} className={`mx-tok-${token.type}`}>{token.text}</span>
                                      ))}
                                    </span>
                                  ))}
                                </code>
                              </pre>
                            </div>
                          ) : <div className="mx-view-empty">{officialEngineOn ? 'mPython 原版引擎没有为这个快照生成语句。' : '这个快照里还没有可生成的 MicroPython 语句。'}</div>}
                        </div>
                        <p className="mx-footnote">
                          <Icon name="info" size={12} />
                          <span>
                            {officialEngineOn
                              ? `由 mPython 原版引擎（${mpythonWeb?.version || 'mPython 0.8.8'}，内置）按该步快照生成，与 mPython 的「代码」结果一致；只读预览，不会运行或烧录掌控板。`
                              : '参考预览：按本机 mPython 0.8.8 的生成规则计算，最终以 mPython 自己生成的代码为准；本创作台不会连接或烧录掌控板。'}
                          </span>
                        </p>
                      </>
                    )
                  ) : null
                ) : null}

                {tab === 'xml' ? (
                  <>
                    <div className="mx-xml-shell">
                      <pre className="mx-xml" tabIndex={0} aria-label="MXML 源码快照">{snapshotXml}</pre>
                    </div>
                    <p className="mx-footnote"><Icon name="info" size={12} /><span>这是该步之后的完整 .mxml 快照，带 mPythonType 标记和 Blockly XML，可直接交给 mPython。</span></p>
                  </>
                ) : null}
              </div>
            </main>
          </div>
        </>
      )}

      {helpOpen ? <HelpModal paths={paths} runtime={runtime} onClose={() => setHelpOpen(false)} /> : null}
      {toast ? <ToastView toast={toast} onClose={() => setToast(null)} /> : null}
    </div>
  )
}

function HelpModal({ paths, runtime, onClose }) {
  return (
    <ModalFrame title="这个创作台怎么用" onClose={onClose}>
      <div className="mx-help">
        <p className="mx-help-lead">
          这里不是让你自己搭积木的编辑器，而是<strong>本鱼代写 mPython 工程时的实时过程记录</strong>。
          你只要在对话里说需求，本鱼会调用 mPython 工具去读写真正的 <code>.mxml</code>，每一步都会出现在左边。
        </p>
        <section className="mx-help-section">
          <h3>1 · 你说话，本鱼动手</h3>
          <p>例如：「帮我写一个从网络同步时间的 mPython 程序，Wi-Fi 是『家里的网络』，时区东 8 区，再显示一行 Wi-Fi 状态。」本鱼会先打开官方示例或新建工程，再逐步改字段、加积木、校验并保存。</p>
        </section>
        <section className="mx-help-section">
          <h3>2 · 左边是过程，右边是成品</h3>
          <p>每个步骤都记录了中文说明、改动清单和修改前后快照。点任意一步，右侧的「积木 / MicroPython / MXML 源码」就会切到<strong>那一步之后</strong>的版本；想看最终版就回到最新一步。过程保存在本机，刷新页面也在。</p>
          <p>每个对话各自保存一套工程与过程：新开对话时创作台是空白的，不会带入上一个对话的工程；切回旧对话，它的记录和成品还会回来。</p>
          <p>同一个对话写过的工程不会互相覆盖。工程多起来以后，点工程栏的「历史项目」按钮，就能切换回这个对话里之前的工程，回看它自己的每一步记录和成品。</p>
          <p>「积木」区直接嵌入 mPython 0.8.8 的原版 Web 引擎（已内置在插件里）：全部积木类型与 MicroPython 代码都由 mPython 自己提供，与本机 mPython 一致；只读，可拖动平移、滚轮或右下角按钮缩放。若原版引擎未能载入，才回退到内置的常用积木视图与参考预览。</p>
        </section>
        <section className="mx-help-section">
          <h3>3 · 写的是真的 mPython 工程</h3>
          <p>保存的文件是 Blockly XML 加 <code>mPythonType</code> 标记的 <code>.mxml</code>，mPython 可以直接打开、继续编辑或烧录。MicroPython 标签由内置的 mPython 原版引擎按该步快照生成，与 mPython 的「代码」结果一致；本创作台只读展示，不会运行或烧录。</p>
        </section>
        <section className="mx-help-section">
          <h3>4 · 文件、备份与 mPython</h3>
          <p>工程目录：<code>{paths?.projectDir || 'D:\\work\\mpython-projects'}</code><br />过程与快照：<code>{paths?.studioFile || 'D:\\work\\mpython-studio\\studio.json'}</code><br />旧文件备份：<code>{paths?.backupDir || 'D:\\work\\mpython-studio\\backups'}</code></p>
          <p>本机 mPython 是通过 <code>mPython.lnk</code> 定位的：{runtime?.shortcutExists ? <><code>{runtime.shortcutPath}</code> → <code>{runtime.exe || runtime.shortcutTarget || '未解析'}</code></> : <code>{runtime?.exe || '尚未找到 mPython'}</code>}。点「在 mPython 中打开」时，如果 Windows 弹出 UAC 管理员权限确认，请点「是」；取消或失败不会丢文件。mPython 是单实例程序，如果它已经开着，请先关闭旧窗口再点。</p>
        </section>
        <section className="mx-help-section">
          <h3>小提醒</h3>
          <ul className="mx-help-list">
            <li>本面板是只读观景台，不会误改你的工程；修改只来自对话里本鱼的 mPython 工具调用。</li>
            <li>每次保存都会把旧的 <code>.mxml</code> 备份到上面的备份目录，并把快照写进过程文件。</li>
            <li>全量积木与 Python 代码由 mPython 原版引擎提供；只有引擎不可用时才回退到内置常用积木视图与参考预览，未适配积木在回退模式下仍原样保留。</li>
            <li>没有连接真实掌控板时，本创作台只负责编写工程；烧录请在 mPython 中完成。</li>
          </ul>
        </section>
        <div className="mx-modal-foot">
          <button type="button" className="mx-btn mx-btn-primary" onClick={onClose}>知道了，去看本鱼写</button>
        </div>
      </div>
    </ModalFrame>
  )
}

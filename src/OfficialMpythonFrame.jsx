import React, { useCallback, useEffect, useRef, useState } from 'react'
import { DFROBOT_EXTENSION_JS } from './dfrobot-extension.js'

/**
 * Embeds the mPython 0.8.8 Web application that ships inside the locally
 * installed mPython (the same renderer + Python generator as mPython.lnk) and
 * uses its official store API:
 *
 *   store.commit('loadXMLCode', { title, xmlCode, notClear: false })
 *   store.state.workspace.getAllBlocks(false)
 *   store.state.teachPyCode
 *
 * The frame is same-origin (served by our owner-only route), so we can hide
 * mPython's surrounding chrome, lock the workspace read-only and refit it.
 * It is mounted once and kept alive while the studio page is open; switching
 * between the 积木 / MicroPython / MXML tabs only toggles its visibility.
 */

const READY_TIMEOUT_MS = 12000
const LOAD_TIMEOUT_MS = 4000
const APPLY_POLL_MS = 60
const APPLY_MAX_POLLS = 55
const READY_POLL_MS = 120

const sleep = ms => new Promise(resolve => { window.setTimeout(resolve, ms) })

const EMBED_CSS = `
  html, body { overflow: hidden !important; }
  .header, .content-right, .blocklyToolboxDiv, .blocklyFlyout,
  .blocklyWidgetDiv, .blocklyDropDownDiv, .blocklyTooltipDiv,
  .workspace-extensions-btn, .assistant-container, .drag_closeRight,
  .drag-up, .needMod, .extensionsBox, .exampleBoxCase, .customMadBox {
    display: none !important;
  }
  #app, #app.container, .content { height: 100vh !important; }
  .content { width: 100% !important; min-width: 0 !important; }
  .content-left {
    width: 100% !important; max-width: none !important;
    flex: 1 1 auto !important; height: 100% !important;
  }
  #blockly2, #blocklyDiv, #blockly2 .injectionDiv, .blocklySvg {
    width: 100% !important; height: 100% !important;
  }
`

function readFrame(iframe) {
  try {
    const win = iframe?.contentWindow
    const store = win?.vm?.$store
    if (!store?.state?.workspace) return null
    return { win, store }
  } catch {
    return null
  }
}

/** Hide mPython's own header/right panel/toolbox and make the graph read-only. */
function prepareEmbed(win) {
  const doc = win.document
  let style = doc.getElementById('mx-mpython-embed-style')
  if (!style) {
    style = doc.createElement('style')
    style.id = 'mx-mpython-embed-style'
    doc.head.appendChild(style)
  }
  style.textContent = EMBED_CSS
  try {
    // Blockly's readOnly option is checked by gestures/fields on every action;
    // toggling it here reliably disables dragging, inline field editing and
    // the mutator/trash interactions while keeping pan/zoom available.
    win.vm.$store.state.workspace.options.readOnly = true
  } catch { /* the next apply will retry after the workspace exists */ }
}

function fitEmbed(win) {
  try {
    const ws = win.vm.$store.state.workspace
    win.dispatchEvent(new win.Event('resize'))
    ws.resize?.()
    if (ws.getAllBlocks?.(false)?.length) ws.zoomToFit?.()
    ws.scrollCenter?.()
  } catch { /* never let a resize break code generation */ }
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

export function OfficialMpythonFrame({ entryUrl, snapshotXml, title, visible, onResult, onError }) {
  const iframeRef = useRef(null)
  const [phase, setPhase] = useState('loading')
  const readyRef = useRef(false)
  const appliedRef = useRef({ xml: null, request: 0 })
  const extensionsRef = useRef({ loaded: false })
  const latestRef = useRef({ snapshotXml, title })
  latestRef.current = { snapshotXml, title }
  const callbacksRef = useRef({ onResult, onError })
  callbacksRef.current = { onResult, onError }

  const fail = useCallback(message => {
    try { callbacksRef.current.onError?.(message) } catch { /* parent gone */ }
  }, [])

  const applyCurrent = useCallback(async () => {
    const iframe = iframeRef.current
    const found = readFrame(iframe)
    const { snapshotXml: xml, title: fileTitle } = latestRef.current
    if (!found || !xml || !readyRef.current) return
    if (appliedRef.current.xml === xml) return

    const { win, store } = found
    const request = ++appliedRef.current.request
    const previousXml = appliedRef.current.xml
    appliedRef.current.xml = xml
    prepareEmbed(win)

    // Register the bundled DFRobot custom blocks through mPython's own
    // custom-extension hook (the same store field Block Factory uses on the
    // desktop).  Wait one Vue tick so its watcher has evaluated the block and
    // generator definitions before a snapshot that references them is loaded.
    if (!extensionsRef.current.loaded) {
      try {
        if (store.state.otherBlockly !== DFROBOT_EXTENSION_JS) {
          store.commit('updateExtensionsFn', DFROBOT_EXTENSION_JS)
        }
        extensionsRef.current.loaded = true
        await sleep(180)
        if (appliedRef.current.request !== request || !readyRef.current) return
      } catch { /* built-in projects keep working even if the hook is missing */ }
    }

    // mPython's loadXMLCode mutation swallows its own load errors and leaves
    // teachPyCode untouched, so "code stopped changing" alone can be the OLD
    // snapshot's code.  A unique title is only committed after a successful
    // load; wait for that marker before trusting teachPyCode / block counts.
    const expectedTitle = `${fileTitle || 'mPython 快照'} · #${request}`
    try {
      store.commit('loadXMLCode', { title: expectedTitle, xmlCode: xml, notClear: false })
    } catch (error) {
      if (appliedRef.current.request === request) {
        appliedRef.current.xml = previousXml
        fail(`mPython 原版引擎拒绝载入这个快照：${messageOf(error)}`)
      }
      return
    }
    let loaded = false
    for (let i = 0; i < Math.ceil(LOAD_TIMEOUT_MS / APPLY_POLL_MS); i += 1) {
      await sleep(APPLY_POLL_MS)
      if (appliedRef.current.request !== request || !readyRef.current) return
      try {
        if (store.state.xmlFileName === expectedTitle) { loaded = true; break }
      } catch { break }
    }
    if (!loaded) {
      if (appliedRef.current.request === request) {
        appliedRef.current.xml = previousXml
        fail('mPython 原版引擎没有接受这个快照（可能含不支持的积木或 XML 结构）。已回退到内置常用积木视图与参考预览。')
      }
      return
    }

    // The code watcher fires asynchronously after the commit. Wait for the
    // generated code and block count to stabilise (usually well under 150 ms).
    let lastCode = null
    let lastCount = null
    let stable = 0
    let settled = false
    for (let i = 0; i < APPLY_MAX_POLLS; i++) {
      await sleep(APPLY_POLL_MS)
      if (appliedRef.current.request !== request || !readyRef.current) return
      let code
      let count
      try {
        code = String(store.state.teachPyCode ?? '')
        count = store.state.workspace?.getAllBlocks?.(false)?.length ?? null
      } catch {
        break
      }
      if (code === lastCode && count === lastCount) stable += 1
      else { stable = 0; lastCode = code; lastCount = count }
      if (i >= 3 && stable >= 2) { settled = true; break }
    }
    if (appliedRef.current.request !== request) return

    try {
      const code = String(store.state.teachPyCode ?? '')
      const blockCount = store.state.workspace?.getAllBlocks?.(false)?.length ?? null
      fitEmbed(win)
      callbacksRef.current.onResult?.({
        xml,
        ok: settled,
        code,
        blockCount,
        ...(settled ? {} : { error: 'mPython 原版引擎的代码生成超时，结果可能不完整。' }),
      })
    } catch (error) {
      fail(`读取 mPython 原版引擎的结果失败：${messageOf(error)}`)
    }
  }, [fail])

  // Boot / discover window.vm.$store once per iframe load.
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe || !entryUrl) return undefined
    let cancelled = false
    let timer = 0
    readyRef.current = false
    appliedRef.current = { xml: null, request: 0 }
    extensionsRef.current = { loaded: false }
    setPhase('loading')
    const deadline = performance.now() + READY_TIMEOUT_MS

    const tryReady = () => {
      if (cancelled || readyRef.current) return
      const found = readFrame(iframe)
      if (found) {
        readyRef.current = true
        if (timer) window.clearInterval(timer)
        timer = 0
        try { prepareEmbed(found.win); fitEmbed(found.win) } catch { /* retry before apply */ }
        setPhase('ready')
        void applyCurrent()
        return
      }
      if (performance.now() > deadline) {
        if (timer) window.clearInterval(timer)
        timer = 0
        setPhase('error')
        fail('mPython 原版引擎加载超时：没有等到原版工作区。')
      }
    }

    const onLoad = () => {
      if (cancelled || timer || readyRef.current) return
      timer = window.setInterval(tryReady, READY_POLL_MS)
      tryReady()
    }
    const onError = () => {
      if (cancelled) return
      if (timer) window.clearInterval(timer)
      timer = 0
      setPhase('error')
      fail('mPython 原版引擎 iframe 无法加载。')
    }
    iframe.addEventListener('load', onLoad)
    iframe.addEventListener('error', onError)
    // Fail fast on an unavailable/forbidden entry instead of waiting for the
    // full readiness timeout.  The iframe itself still loads normally on 200.
    if (typeof fetch === 'function') {
      fetch(entryUrl, { method: 'HEAD', credentials: 'same-origin' }).then(response => {
        if (cancelled || response.ok) return
        setPhase('error')
        fail(`mPython 原版引擎入口不可用（HTTP ${response.status}）。`)
      }).catch(() => { /* let the iframe's own load/error path decide */ })
    }
    // A cached iframe can finish before this effect attaches; poll once now.
    tryReady()
    if (!timer && !readyRef.current) timer = window.setInterval(tryReady, READY_POLL_MS)

    return () => {
      cancelled = true
      readyRef.current = false
      appliedRef.current.request += 1
      if (timer) window.clearInterval(timer)
      iframe.removeEventListener('load', onLoad)
      iframe.removeEventListener('error', onError)
    }
  }, [entryUrl, applyCurrent, fail])

  useEffect(() => {
    if (phase === 'ready') void applyCurrent()
  }, [snapshotXml, phase, applyCurrent])

  useEffect(() => {
    if (!visible || phase !== 'ready') return undefined
    const id = window.setTimeout(() => {
      const found = readFrame(iframeRef.current)
      if (found) fitEmbed(found.win)
    }, 70)
    return () => window.clearTimeout(id)
  }, [visible, phase])

  return (
    <div className={`mx-official-layer${visible ? ' is-visible' : ''}`} aria-hidden={visible ? undefined : 'true'}>
      <iframe
        ref={iframeRef}
        className="mx-official-frame"
        src={entryUrl}
        title="mPython 0.8.8 原版 Blockly 工作区（只读）"
        tabIndex={visible ? 0 : -1}
      />
      {visible && phase !== 'ready' ? (
        <div className="mx-official-loading" role="status" aria-live="polite">
          <span className="mx-spin" aria-hidden="true" />
          <strong>{phase === 'error' ? 'mPython 原版引擎没有载入' : '正在载入 mPython 原版引擎…'}</strong>
          <span>首次打开需要几秒钟；积木与 Python 代码都由 mPython 原版引擎亲自提供。</span>
        </div>
      ) : null}
      {visible && phase === 'ready' ? (
        <div className="mx-official-hint" aria-hidden="true">mPython 原版引擎 · 只读 · 拖动平移 / 滚轮缩放</div>
      ) : null}
    </div>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import { BlockTreeView } from './SnapshotView.jsx'
import {
  setupMpythonBlockly, MPYTHON_THEME_NAME, MPYTHON_BLOCKLY_MEDIA,
} from './blockly-defs.js'

/**
 * Read-only Blockly workspace rendered with the same renderer and palette as
 * mPython 0.8.8.  The source of truth is still the step's `.mxml` snapshot:
 * the XML is loaded straight into Blockly, so statement nesting, shadows,
 * variables and if/else-if/else mutations come from the real project.
 *
 * A snapshot with block types outside our palette falls back to the card view
 * (handled by the caller).  If Blockly itself fails to load a snapshot, the
 * card view is shown here as a safety net instead of silently dropping data.
 */
export function BlocklyTreeView({ snapshotXml, program }) {
  const hostRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    let workspace = null
    let resizeObserver = null
    let frame = 0
    let settle = 0
    let disposed = false
    setError(null)

    try {
      const Blockly = setupMpythonBlockly()
      workspace = Blockly.inject(host, {
        readOnly: true,
        renderer: 'geras',
        theme: MPYTHON_THEME_NAME,
        media: MPYTHON_BLOCKLY_MEDIA,
        sounds: false,
        trashcan: false,
        comments: false,
        collapse: false,
        disable: false,
        grid: { spacing: 20, length: 3, colour: '#dce6f3', snap: false },
        zoom: { controls: true, wheel: true, startScale: 0.78, maxScale: 1.5, minScale: 0.35 },
        move: { scrollbars: true, drag: true, wheel: true },
      })
      if (!workspace) throw new Error('Blockly.inject 没有返回工作区')

      const doc = new DOMParser().parseFromString(snapshotXml, 'text/xml')
      if (doc.getElementsByTagName('parsererror').length > 0 || doc.documentElement?.nodeName.toLowerCase() !== 'xml') {
        throw new Error('快照不是可加载的 Blockly XML')
      }
      Blockly.Xml.domToWorkspace(doc.documentElement, workspace)

      const fit = () => {
        if (disposed || !workspace) return
        try {
          workspace.resize()
          workspace.zoomToFit()
          workspace.scrollCenter()
        } catch { /* a disposed workspace is harmless here */ }
      }
      frame = window.requestAnimationFrame(() => {
        fit()
        settle = window.setTimeout(fit, 120)
      })

      if (typeof ResizeObserver === 'function') {
        let resizeFrame = 0
        resizeObserver = new ResizeObserver(() => {
          if (disposed || resizeFrame) return
          resizeFrame = window.requestAnimationFrame(() => {
            resizeFrame = 0
            if (disposed || !workspace) return
            // Keep the whole tree visible when the DSH window or sidebar
            // changes size (for example when the user maximizes the window).
            fit()
          })
        })
        resizeObserver.observe(host)
      }
    } catch (reason) {
      try { workspace?.dispose() } catch { /* nothing to clean */ }
      workspace = null
      setError(reason instanceof Error ? reason.message : String(reason))
    }

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      if (settle) window.clearTimeout(settle)
      resizeObserver?.disconnect()
      try { workspace?.dispose() } catch { /* already disposed */ }
    }
  }, [snapshotXml])

  return (
    <div className="mx-blockly-shell">
      <div
        ref={hostRef}
        className="mx-blockly-host"
        role="region"
        aria-label="mPython 同款 Blockly 积木快照（只读）"
        style={error ? { display: 'none' } : undefined}
      />
      {error ? (
        <div className="mx-blockly-fallback">
          <div className="mx-notice" role="note">
            <span>Blockly 工作区没能载入这份快照，已回退为卡片视图：{error}</span>
          </div>
          <BlockTreeView program={program} />
        </div>
      ) : (
        <div className="mx-blockly-hint" aria-hidden="true">同款 Blockly · 只读 · 拖动平移 / 滚轮缩放</div>
      )}
    </div>
  )
}

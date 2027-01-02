import React from 'react'

import { MpythonStudioPage } from './app.jsx'
import { dictionaries, NS } from './locales.js'
import { BlockMark } from './icons.jsx'

/** Client services required by the studio panel. */
export const inject = ['slots', 'locale']

const PANEL_ID = 'mpython-blocks'

function selectMainSessionId(list) {
  try {
    let current = Object.values(list?.byId ?? {}).find(row => (row?.retainedBy?.mainView ?? 0) > 0)
    const seen = new Set()
    while (current && (current.origin === 'subagent' || current.origin === 'side') && current.parentId && !seen.has(current.id)) {
      seen.add(current.id)
      const parent = list?.byId?.[current.parentId]
      if (!parent) break
      current = parent
    }
    return current?.id ?? null
  } catch {
    return null
  }
}

/**
 * The main slot is rendered from the shell's root scope.  The shell's root
 * standard kit exposes `useSessions`, whose snapshot lets us follow the
 * conversation actually displayed in the main view (including a brand-new
 * blank session).  Keying the page by that id makes a new conversation start
 * with a clean studio immediately and disposes the previous engine frame.
 */
function StudioPanelWithSessions(props) {
  const sessionId = props.useSessions(selectMainSessionId)
  return <MpythonStudioPage key={sessionId ?? '__unbound__'} sessionId={sessionId ?? null} />
}

function StudioPanelHost(props) {
  if (typeof props.useSessions === 'function') return <StudioPanelWithSessions {...props} />
  return <MpythonStudioPage key="__unbound__" sessionId={null} />
}

function SidebarPanelIcon({ size = 18 }) {
  return <BlockMark size={size} />
}

/**
 * Register the read-only "watch the agent write" studio as a main panel and an
 * always-available sidebar entry.  Both contributions are effects on the
 * plugin context and unregister when the client plugin unloads.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'mpython-blocks: dictionaries')
  const t = ctx.locale.bind(NS)

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: PANEL_ID,
    locale: NS,
    inject: () => ({ fallbackT: (key, params) => t(key, params) }),
  }, StudioPanelHost))

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: PANEL_ID,
    order: 15,
    locale: NS,
    label: () => t('panel.label'),
  }, SidebarPanelIcon))
}

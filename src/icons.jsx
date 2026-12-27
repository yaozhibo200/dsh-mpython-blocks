import React, { useId } from 'react'

/**
 * Small, dependency-free icon set (24-unit grid, stroke currentColor). Keeping
 * these local avoids importing any Harness Client package into the plugin.
 */
const PATHS = {
  undo: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></>,
  redo: <><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.4 9.1a2.7 2.7 0 1 1 4.2 2.2c-.9.6-1.6 1.2-1.6 2.5" /><circle cx="12" cy="17.2" r=".8" fill="currentColor" stroke="none" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.6" /><path d="m15.7 15.7 4.4 4.4" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2.2" /><path d="M5 15H4a1.8 1.8 0 0 1-1.8-1.8V4.8A1.8 1.8 0 0 1 4 3h8.4A1.8 1.8 0 0 1 14.2 4.8V5" /></>,
  download: <><path d="M12 3v12m0 0 4.2-4.2M12 15l-4.2-4.2" /><path d="M5 20.5h14" /></>,
  external: <><path d="M14 4h6v6" /><path d="m20 4-8.2 8.2" /><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4" /></>,
  check: <path d="m5 12.2 4.3 4.3L19 6.8" />,
  alert: <><path d="M12 3.8 3.2 19.2h17.6L12 3.8Z" /><path d="M12 9.3v4.9" /><circle cx="12" cy="16.6" r=".85" fill="currentColor" stroke="none" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><circle cx="12" cy="7.7" r=".85" fill="currentColor" stroke="none" /></>,
  trash: <><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="m6 7 1 13h10l1-13" /><path d="M9 7V4.2h6V7" /></>,
  arrowUp: <><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></>,
  arrowDown: <><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></>,
  grip: <><circle cx="9" cy="6" r="1.25" fill="currentColor" stroke="none" /><circle cx="15" cy="6" r="1.25" fill="currentColor" stroke="none" /><circle cx="9" cy="12" r="1.25" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.25" fill="currentColor" stroke="none" /><circle cx="9" cy="18" r="1.25" fill="currentColor" stroke="none" /><circle cx="15" cy="18" r="1.25" fill="currentColor" stroke="none" /></>,
  target: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" /></>,
  code: <><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /><path d="m13.7 4.5-3.4 15" /></>,
  stack: <><rect x="3" y="4" width="8" height="7" rx="2" /><rect x="13" y="4" width="8" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /></>,
  wand: <><path d="m4 20 10.5-10.5" /><path d="m12.8 5.8 5.4 5.4" /><path d="M5 4v3M3.5 5.5h3M19 3v3M17.5 4.5h3M18 13v2M17 14h2" /></>,
  folderOpen: <><path d="M3.5 7.5V6.2a1.7 1.7 0 0 1 1.7-1.7h4l1.8 2h7.3a1.7 1.7 0 0 1 1.7 1.7v1.3" /><path d="M4.5 8.5h15.2l-1.8 9.8a1.7 1.7 0 0 1-1.7 1.3H5.2a1.7 1.7 0 0 1-1.7-1.5l-1-4.5a1.8 1.8 0 0 1 1.8-2.2Z" /></>,
  file: <><path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V4a.5.5 0 0 1 .5-.5Z" /><path d="M13 3.5V9h5" /></>,
  pencil: <><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="m13.5 7.5 3 3" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
}

/** Render one 24-unit icon. */
export function Icon({ name, size = 16, strokeWidth = 1.8, className, style }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name] ?? PATHS.info}
    </svg>
  )
}

/**
 * The plugin's original mark: three pale blocks on a blue→teal tile with an
 * amber LED dot. Used in the page header, empty state and the sidebar entry.
 */
export function BlockMark({ size = 32, className }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`mpy-mark-${id}`} x1="5" y1="2" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#mpy-mark-${id})`} />
      <rect x="8.5" y="8" width="23" height="7" rx="2.6" fill="#fff7e6" />
      <rect x="8.5" y="17" width="12.5" height="7" rx="2.6" fill="#fde68a" />
      <rect x="23" y="17" width="8.5" height="7" rx="2.6" fill="#fff7e6" />
      <rect x="8.5" y="26" width="17" height="7" rx="2.6" fill="#fff7e6" />
      <circle cx="31.2" cy="29.5" r="3.1" fill="#fbbf24" stroke="#fff7e6" strokeWidth="1.3" />
    </svg>
  )
}

/** Decorative stack used by the empty-canvas state. */
export function EmptyBlocksArt() {
  return (
    <svg viewBox="0 0 180 132" width="180" height="132" aria-hidden="true">
      <circle cx="90" cy="66" r="56" fill="var(--dsw-alias-brand-primary)" opacity=".07" />
      <circle cx="90" cy="66" r="38" fill="var(--dsw-alias-brand-primary)" opacity=".06" />
      <g transform="rotate(-5 90 66)">
        <rect x="30" y="24" width="120" height="27" rx="9" fill="#bfdbfe" />
        <circle cx="43" cy="37.5" r="4" fill="#2563eb" />
        <rect x="54" y="33" width="48" height="9" rx="4.5" fill="#fff" opacity=".95" />
        <rect x="113" y="33" width="24" height="9" rx="4.5" fill="#2563eb" opacity=".26" />
      </g>
      <g transform="rotate(3 90 66)">
        <rect x="48" y="58" width="110" height="27" rx="9" fill="#a7f3d0" />
        <circle cx="61" cy="71.5" r="4" fill="#0f766e" />
        <rect x="72" y="67" width="38" height="9" rx="4.5" fill="#fff" opacity=".95" />
        <rect x="120" y="67" width="26" height="9" rx="4.5" fill="#0f766e" opacity=".26" />
      </g>
      <g transform="rotate(-2 90 66)">
        <rect x="25" y="92" width="110" height="27" rx="9" fill="#fde68a" />
        <circle cx="38" cy="105.5" r="4" fill="#b45309" />
        <rect x="49" y="101" width="52" height="9" rx="4.5" fill="#fff" opacity=".95" />
        <rect x="108" y="101" width="18" height="9" rx="4.5" fill="#b45309" opacity=".26" />
      </g>
      <path d="M148 24v10M143 29h10" stroke="var(--dsw-alias-brand-primary)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="160" cy="84" r="4.5" fill="none" stroke="var(--dsw-alias-state-warn-primary)" strokeWidth="2.2" />
    </svg>
  )
}

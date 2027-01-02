import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { KNOWN_TYPES } from '../src/blockdefs.js'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(here, '..', 'src', 'styles.css'), 'utf8')

test('generic button reset cannot outrank the primary button foreground', () => {
  // Regression: `.mx-page button { color: inherit }` beat `.mx-btn-primary`
  // (class + element beats one class), so the primary button rendered as a
  // dark rectangle with invisible text in the DSH light theme.  The reset must
  // stay zero-specificity.
  assert.doesNotMatch(css, /\.mx-page\s+button\s*(?:,[^{]*)?\{[^}]*\bcolor\s*:/)
  assert.match(css, /\.mx-page\s+:where\(button\)\s*\{[^}]*color\s*:/)
  assert.match(css, /\.mx-btn-primary\s*\{[^}]*color:\s*#fff\s*;/)
  // The reset and primary rule still exist in the same stylesheet, in that order.
  const resetAt = css.search(/\.mx-page\s+:where\(button\)\s*\{/)
  const primaryAt = css.search(/\.mx-btn-primary\s*\{[^}]*color:\s*#fff\s*;/)
  assert.ok(resetAt >= 0 && primaryAt > resetAt)
})

test('every adapted mPython block is covered by a Blockly definition or a stock Blockly block', () => {
  const defs = readFileSync(join(here, '..', 'src', 'blockly-defs.js'), 'utf8')
  const custom = new Set([...defs.matchAll(/^ {4}type: '([^']+)',$/gm)].map(match => match[1]))
  const stock = new Set([
    'controls_if', 'controls_repeat_ext', 'text', 'text_print',
    'math_number', 'math_arithmetic', 'math_change',
    'logic_compare', 'logic_operation', 'logic_boolean', 'logic_negate',
    'variables_set', 'variables_get',
  ])
  // DFRobot blocks (one extension per device) are generated from
  // src/dfrobot/ at load time and spread into CUSTOM_BLOCKS.
  assert.match(defs, /\.\.\.Object\.entries\(DFR_BLOCK_DEFS\)\.map/)
  const missing = [...KNOWN_TYPES].filter(type => !custom.has(type) && !stock.has(type) && !type.startsWith('dfr_'))
  assert.deepEqual(missing, [])
  // Catch stale custom definitions too (a renamed block type would otherwise
  // linger in blockly-defs.js without ever being rendered).
  assert.deepEqual([...custom].filter(type => !KNOWN_TYPES.has(type)), [])
  for (const type of stock) assert.ok(!custom.has(type), `stock block ${type} is not redefined`)
})

test('official mPython engine results are verified against the loaded snapshot before use', () => {
  const frame = readFileSync(join(here, '..', 'src', 'OfficialMpythonFrame.jsx'), 'utf8')
  const app = readFileSync(join(here, '..', 'src', 'app.jsx'), 'utf8')
  // mPython's loadXMLCode swallows errors and leaves teachPyCode stale, so the
  // frame must confirm the unique title marker reached state.xmlFileName first.
  assert.match(frame, /xmlFileName === expectedTitle/)
  assert.match(frame, /appliedRef\.current\.xml = previousXml/)
  // Unmounting must also invalidate an in-flight apply loop.
  assert.match(frame, /readyRef\.current = false/)
  assert.match(frame, /appliedRef\.current\.request \+= 1/)
  // Mutating actions force a fresh read even when a poll is in flight; empty
  // content disables the copy action instead of silently doing nothing.
  assert.match(app, /refreshState\(\{ force: true \}\)/)
  assert.match(app, /disabled=\{!copyAvailable\}/)
})

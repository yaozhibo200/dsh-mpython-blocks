/**
 * Semantic editing operations and human-readable outlines for the mPython
 * authoring studio.  This layer is used by the Host-side agent tools; it does
 * not depend on React or the browser.
 */

import {
  BLOCK_DEFS, CATEGORY_META, createBlock, optionLabel, shortBlockName,
} from './blockdefs.js'
import {
  cloneProgram, locateBlock, walkBlocks, fieldOf, findBlock, countBlocks,
  sanitizeXmlChars,
} from './mxml.js'
import {
  addStatement, deleteStatement, duplicateStatement, moveStatement, defaultTarget,
  getIfBranches, addIfBranch, removeIfBranch, toggleIfElse, switchInput, setBlockField,
  removeInputBlock, addVariable, renameVariable,
} from './model.js'

/* ── active block traversal & refs ────────────────────────────────────── */

/** Visit statement blocks and the active expression in every value input. */
export function walkActiveBlocks(program, visit) {
  function visitBlock(block) {
    visit(block)
    for (const value of Object.values(block.values ?? {})) {
      const active = value.block ?? value.shadow
      if (active) visitBlock(active)
    }
    for (const sequence of Object.values(block.statements ?? {})) {
      for (const child of sequence ?? []) visitBlock(child)
    }
  }
  for (const chain of program.chains ?? []) {
    for (const block of chain) visitBlock(block)
  }
}

function activeIds(program) {
  const ids = []
  walkActiveBlocks(program, block => ids.push(block.id))
  return ids
}

/**
 * Keep refs stable for blocks the user has already seen; assign `bN` to newly
 * active blocks.  Refs of removed / hidden blocks are dropped.
 */
export function refreshRefs(program, previousRefs = {}, nextRef = 1) {
  const ids = activeIds(program)
  const live = new Set(ids)
  const refs = {}
  for (const [id, ref] of Object.entries(previousRefs ?? {})) {
    if (live.has(id) && !Object.values(refs).includes(ref)) refs[id] = ref
  }
  let next = Math.max(1, Number.isFinite(nextRef) ? nextRef : 1)
  for (const id of ids) {
    if (refs[id]) continue
    refs[id] = `b${next}`
    next += 1
  }
  return { refs, nextRef: next }
}

/* ── value description helpers ───────────────────────────────────────── */

export function clip(value, max = 72) {
  const text = String(value ?? '').replace(/\\/g, '\\\\').replace(/\r/g, '\\r').replace(/\n/g, '\\n')
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function quoteValue(value) {
  if (value === '') return '（空）'
  return `“${clip(value)}”`
}

function fieldSummary(block) {
  const def = BLOCK_DEFS[block.type]
  const parts = []
  for (const field of block.fields ?? []) {
    const fieldDef = def?.fields?.[field.name]
    const label = fieldDef?.label ?? field.name
    let value = field.value
    if (fieldDef?.kind === 'variable') value = value || '（未设置）'
    else value = field.value === '' ? '（空）' : clip(field.value, 48)
    parts.push(`${label}(${field.name})=${value}`)
  }
  return parts.join(' · ')
}

/** One-line description of an expression block. */
export function describeValueBlock(block) {
  const def = BLOCK_DEFS[block.type]
  if (block.type === 'text') return `文本 ${quoteValue(fieldOf(block, 'TEXT') ?? '')}`
  if (block.type === 'math_number') return `数字 ${fieldOf(block, 'NUM') ?? '0'}`
  if (block.type === 'logic_boolean') return `布尔 ${fieldOf(block, 'BOOL') === 'FALSE' ? '假（FALSE）' : '真（TRUE）'}`
  if (block.type === 'mpython_4_lines') return `${def?.title ?? block.type} · 行号=${fieldOf(block, 'mpython_4_lines') ?? ''}`
  if (block.type === 'mpython_ntp_server') return `${def?.title ?? block.type} · ${clip(fieldOf(block, 'SERVER') ?? '', 60)}`
  if (block.type === 'variables_get') return `${def?.title ?? block.type} · ${fieldOf(block, 'VAR') ?? ''}`
  const fields = fieldSummary(block)
  return `${def?.title ?? block.type}${fields ? ` · ${fields}` : ''}`
}

function blockTitle(block) {
  return shortBlockName(block.type)
}

function inputLabel(block, inputName) {
  const def = BLOCK_DEFS[block.type]
  return def?.inputs?.[inputName]?.label ?? inputName
}

/** Find the value input that currently displays `targetId` (block or shadow). */
function findActiveParent(program, targetId) {
  let found = null
  function visitBlock(block) {
    for (const [inputName, value] of Object.entries(block.values ?? {})) {
      const active = value.block ?? value.shadow
      if (!active) continue
      if (active.id === targetId) { found = { owner: block, inputName, active }; return true }
      if (visitBlock(active)) return true
    }
    for (const sequence of Object.values(block.statements ?? {})) {
      for (const child of sequence ?? []) if (visitBlock(child)) return true
    }
    return false
  }
  for (const chain of program.chains ?? []) {
    for (const block of chain) if (visitBlock(block)) break
    if (found) break
  }
  return found
}

/* ── outline ──────────────────────────────────────────────────────────── */

/**
 * Human/model-readable outline, with stable `ref` labels used by the edit
 * tool.  It is a nested plain-text tree rather than JSON, so both people and
 * models can scan it.
 */
export function outlineProgram(program, refs) {
  const lines = []
  const labelOf = id => refs[id] ?? '?'

  const push = (depth, text) => lines.push(`${'  '.repeat(depth)}${text}`)

  function emitValue(block, depth, tag) {
    push(depth, `${labelOf(block.id)}  [${tag}] ${describeValueBlock(block)}`)
    for (const [name, value] of Object.entries(block.values ?? {})) {
      const active = value.block ?? value.shadow
      if (!active) continue
      emitValue(active, depth + 1, `${inputLabel(block, name)} ${name}`)
    }
  }

  function emitHead(block, depth) {
    const fields = fieldSummary(block)
    push(depth, `${labelOf(block.id)}  ${blockTitle(block)}${fields ? ` · ${fields}` : ''}`)
  }

  function emitIf(block, depth) {
    const info = getIfBranches(block)
    emitHead(block, depth)
    for (const branch of info.branches) {
      push(depth + 1, `[分支 ${branch.index + 1} · 条件 ${branch.conditionKey} · 执行 ${branch.slot}]`)
      const condition = block.values?.[branch.conditionKey]
      const active = condition?.block ?? condition?.shadow
      if (active) emitValue(active, depth + 2, `条件 ${branch.conditionKey}`)
      else push(depth + 2, '（未设置条件）')
      if (branch.body.length > 0) for (const child of branch.body) emitStatement(child, depth + 2)
      else push(depth + 2, '（空）')
    }
    if (info.hasElse) {
      push(depth + 1, '[否则 · ELSE]')
      if (info.elseBody.length > 0) for (const child of info.elseBody) emitStatement(child, depth + 2)
      else push(depth + 2, '（空）')
    }
  }

  function emitSlot(block, slot, depth) {
    const sequence = block.statements?.[slot] ?? []
    const def = BLOCK_DEFS[block.type]
    const label = def?.slots?.[slot]?.label
    push(depth, `[${label ? `${label} · ` : ''}${slot}]`)
    if (sequence.length > 0) for (const child of sequence) emitStatement(child, depth + 1)
    else push(depth + 1, '（空）')
  }

  function emitStatement(block, depth) {
    if (block.type === 'controls_if') {
      emitIf(block, depth)
      return
    }
    emitHead(block, depth)
    for (const [name, value] of Object.entries(block.values ?? {})) {
      const active = value.block ?? value.shadow
      if (!active) continue
      emitValue(active, depth + 1, `${inputLabel(block, name)} ${name}`)
    }
    const def = BLOCK_DEFS[block.type]
    const slots = new Set([...Object.keys(def?.slots ?? {}), ...Object.keys(block.statements ?? {})])
    for (const slot of slots) emitSlot(block, slot, depth + 1)
  }

  for (const chain of program.chains ?? []) {
    for (const block of chain) emitStatement(block, 0)
  }
  if (lines.length === 0) lines.push('（空工程：还没有积木）')
  return lines
}

/* ── summary / field help ─────────────────────────────────────────────── */

export function summarizeProgram(program) {
  let activeCount = 0
  let statementCount = 0
  const types = new Map()
  let hasMain = false
  let mainCount = 0
  const fieldChoices = {}
  walkActiveBlocks(program, block => {
    activeCount += 1
    types.set(block.type, (types.get(block.type) ?? 0) + 1)
    if (block.type === 'mpython_main') { hasMain = true; mainCount += 1 }
    if (BLOCK_DEFS[block.type]?.role !== 'expression') statementCount += 1
    const def = BLOCK_DEFS[block.type]
    for (const field of block.fields ?? []) {
      const fd = def?.fields?.[field.name]
      if (fd?.options?.length) {
        const values = fd.options.map(option => option.value)
        fieldChoices[field.name] = values.length > 12 ? `${values[0]} … ${values[values.length - 1]}` : values
      }
    }
  })
  return {
    activeBlockCount: activeCount,
    totalBlockCount: countBlocks(program),
    statementCount,
    types: [...types.entries()].sort((a, b) => b[1] - a[1]),
    hasMain,
    mainCount,
    variables: (program.variables ?? []).map(variable => variable.name),
    unsupported: [...types.keys()].filter(type => !BLOCK_DEFS[type]),
    fieldChoices,
  }
}

/** Add field option hints for fields the current project actually contains. */
export function fieldHints(program) {
  const summary = summarizeProgram(program)
  const present = new Set()
  walkActiveBlocks(program, block => {
    for (const field of block.fields ?? []) present.add(field.name)
  })
  const parts = []
  for (const [name, values] of Object.entries(summary.fieldChoices)) {
    if (!present.has(name)) continue
    parts.push(`${name}=[${Array.isArray(values) ? values.join(' / ') : values}]`)
  }
  return parts.join(' · ')
}

/* ── selector resolution ──────────────────────────────────────────────── */

function refError(message) {
  const error = new Error(message)
  error.code = 'mpython_bad_ref'
  return error
}

function resolveSelector(program, refs, op, { label = 'ref' } = {}) {
  if (typeof op.ref === 'string' && op.ref !== '') {
    const entry = Object.entries(refs).find(([, ref]) => ref === op.ref)
    const block = entry ? findBlock(program, entry[0]) : null
    if (!block) throw refError(`找不到 ${label}=${op.ref} 对应的有效积木；请先调用 mpython_open（不带参数）刷新积木目录。`)
    return block
  }
  if (typeof op.block_id === 'string' && op.block_id !== '') {
    const block = findBlock(program, op.block_id)
    if (!block) throw refError(`找不到 block_id=${op.block_id} 的积木。`)
    return block
  }
  if (typeof op.block_type === 'string' && op.block_type !== '') {
    const nth = Number.isInteger(op.nth) ? op.nth : 0
    if (nth < 0) throw refError('nth 必须是非负整数。')
    const matches = []
    walkActiveBlocks(program, block => { if (block.type === op.block_type) matches.push(block) })
    if (!matches[nth]) {
      throw refError(`找不到第 ${nth + 1} 个类型为 ${op.block_type} 的有效积木（共 ${matches.length} 个）；请改用 ref。`)
    }
    return matches[nth]
  }
  throw refError('缺少目标积木：请提供 ref（推荐，来自积木目录）或 block_type + nth。')
}

/* ── field application ────────────────────────────────────────────────── */

function applyField(program, blockId, fieldName, rawValue) {
  const block = findBlock(program, blockId)
  if (!block) throw refError('要修改的积木已不存在。')
  if (rawValue === undefined || rawValue === null) throw new Error(`字段 ${fieldName} 缺少 value。`)
  const value = String(rawValue)
  if (sanitizeXmlChars(value) !== value) {
    throw new Error(`字段 ${fieldName} 包含 XML 不允许的字符（控制字符或孤立代理项），无法写入 .mxml。`)
  }
  const def = BLOCK_DEFS[block.type]
  const fieldDef = def?.fields?.[fieldName]
  const exists = (block.fields ?? []).some(field => field.name === fieldName)
  if (!exists) {
    const names = (block.fields ?? []).map(field => field.name)
    throw new Error(`积木 ${block.type} 没有字段 ${fieldName}${names.length ? `；可用字段：${names.join(', ')}` : ''}。`)
  }
  const oldValue = fieldOf(block, fieldName) ?? ''
  if (fieldDef?.kind === 'variable') {
    const variable = (program.variables ?? []).find(item => item.name === value || item.id === value)
    if (!variable) {
      const names = (program.variables ?? []).map(item => item.name)
      throw new Error(`找不到变量 ${value}${names.length ? `；已有变量：${names.join(', ')}` : '（当前没有变量）'}。`)
    }
    if (oldValue === variable.name) return { program, changed: false }
    return {
      program: setBlockField(program, blockId, fieldName, variable.id),
      changed: true,
      oldValue,
      newValue: variable.name,
    }
  }
  if (fieldDef?.options?.length && !fieldDef.options.some(option => option.value === value)) {
    throw new Error(`字段 ${fieldName} 的可选值：${fieldDef.options.map(option => option.value).join(' / ')}。`)
  }
  if (fieldDef?.kind === 'number' && !Number.isFinite(Number(value))) {
    throw new Error(`字段 ${fieldName} 需要数字，收到 ${JSON.stringify(value)}。`)
  }
  if (oldValue === value) return { program, changed: false }
  return { program: setBlockField(program, blockId, fieldName, value), changed: true, oldValue, newValue: value }
}

function inputNamesFor(block) {
  if (block.type === 'controls_if') {
    const info = getIfBranches(block)
    return info.branches.map(branch => branch.conditionKey)
  }
  return Object.keys(block.values ?? {})
}

function canTargetSlot(block, slot) {
  if (block.type === 'controls_if') {
    const info = getIfBranches(block)
    if (slot === 'ELSE') return info.hasElse
    const match = /^DO(\d+)$/.exec(slot)
    return Boolean(match && Number(match[1]) < info.branchCount)
  }
  if (Object.prototype.hasOwnProperty.call(block.statements ?? {}, slot)) return true
  return Boolean(BLOCK_DEFS[block.type]?.slots && Object.prototype.hasOwnProperty.call(BLOCK_DEFS[block.type].slots, slot))
}

function slotNamesFor(block) {
  if (block.type === 'controls_if') {
    const info = getIfBranches(block)
    return [...info.branches.map(branch => branch.slot), ...(info.hasElse ? ['ELSE'] : [])]
  }
  const def = BLOCK_DEFS[block.type]
  return [...new Set([...Object.keys(def?.slots ?? {}), ...Object.keys(block.statements ?? {})])]
}

function makeBlockDescription(block) {
  return blockTitle(block)
}

function changeFieldLabel(block, fieldName) {
  const fd = BLOCK_DEFS[block.type]?.fields?.[fieldName]
  return fd?.label ? `${fd.label}(${fieldName})` : fieldName
}

/* ── operations ───────────────────────────────────────────────────────── */

function addBlockOperation(program, refsState, op) {
  let p = program
  let { refs, nextRef } = refsState
  const def = BLOCK_DEFS[op.type]
  if (!def) {
    const known = Object.keys(BLOCK_DEFS).filter(type => BLOCK_DEFS[type].role === 'statement' && BLOCK_DEFS[type].palette !== false)
    throw new Error(`未知的积木类型 ${op.type}。可添加的类型：${known.join(', ')}。`)
  }
  if (def.role !== 'statement') throw new Error(`积木 ${op.type} 是表达式，不能作为语句添加；请用 set_input 把它放进输入槽。`)
  if (def.palette === false || def.role === 'hat') throw new Error('主程序积木不能重复添加。')

  let target
  if (op.parent_ref !== undefined && op.parent_ref !== null) {
    const parent = resolveSelector(p, refs, { ref: op.parent_ref }, { label: 'parent_ref' })
    const slot = String(op.slot ?? '')
    if (slot === '') throw new Error('使用 parent_ref 时必须提供 slot（积木目录的槽名，如 DO、DO0、ELSE）。')
    if (!canTargetSlot(parent, slot)) {
      const slots = slotNamesFor(parent)
      throw new Error(`积木「${blockTitle(parent)}」没有 statement 槽 ${slot}。可用槽：${slots.length ? slots.join(', ') : '（无）'}。`)
    }
    if (!Object.prototype.hasOwnProperty.call(parent.statements ?? {}, slot)) {
      // Loaded XML omits empty statements; create the key on our working copy so
      // model.addStatement can see a valid target.
      p = cloneProgram(p)
      const parentCopy = findBlock(p, parent.id)
      parentCopy.statements = parentCopy.statements ?? {}
      parentCopy.statements[slot] = []
    }
    target = { kind: 'statement', ownerId: parent.id, slot }
  } else {
    if (op.slot !== undefined && op.slot !== null && op.slot !== '') {
      throw new Error('slot 只能和 parent_ref 一起使用；添加到主程序末尾请不要传 slot。')
    }
    target = defaultTarget(p)
  }

  const result = addStatement(p, target, op.type)
  p = result.program
  let newBlock = result.block

  if (op.fields !== undefined) {
    if (!op.fields || typeof op.fields !== 'object' || Array.isArray(op.fields)) {
      throw new Error('fields 应该是 {字段名: 值} 的对象。')
    }
    for (const [fieldName, value] of Object.entries(op.fields)) {
      const applied = applyField(p, newBlock.id, fieldName, value)
      p = applied.program
    }
  }
  ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
  newBlock = findBlock(p, newBlock.id)
  return {
    program: p, refs, nextRef,
    changes: [`添加「${blockTitle(newBlock)}」（新 ref ${refs[newBlock.id]}）`],
  }
}

function setInputOperation(program, refsState, op) {
  let { refs, nextRef } = refsState
  const owner = resolveSelector(program, refs, op)
  const input = String(op.input ?? '')
  if (!input) throw new Error('set_input 需要 input（输入槽名，例如 message、ssid、duration、IF0）。')
  const names = inputNamesFor(owner)
  if (!names.includes(input)) {
    throw new Error(`积木「${blockTitle(owner)}」没有可用输入 ${input}。可用输入：${names.length ? names.join(', ') : '（无）'}。`)
  }
  const nextType = String(op.type ?? '')
  if (!nextType) throw new Error('set_input 需要 type（例如 text、math_number、mpython_wifi_get_time）。')
  if (!BLOCK_DEFS[nextType] || BLOCK_DEFS[nextType].role !== 'expression') {
    throw new Error(`未知或不可用作表达式的类型 ${nextType}。`)
  }
  if (op.value !== undefined && !['text', 'math_number'].includes(nextType)) {
    throw new Error('set_input 的 value 只适用于 text / math_number；其它类型请用 fields，或再用 set_field 修改新表达式。')
  }
  const oldValue = owner.values?.[input]
  const oldActive = oldValue?.block ?? oldValue?.shadow ?? null
  const oldDescription = oldActive ? describeValueBlock(oldActive) : '（空）'

  let p = program
  let result = switchInput(p, owner.id, input, nextType)
  p = result.program
  let ownerCopy = findBlock(p, owner.id)
  let active = ownerCopy.values?.[input]?.block ?? ownerCopy.values?.[input]?.shadow ?? null
  if (!active || active.type !== nextType) {
    throw new Error(`无法把「${blockTitle(owner)}」的 ${input} 改成 ${nextType}。`)
  }
  let changed = result.changed

  if (op.value !== undefined && ['text', 'math_number'].includes(nextType)) {
    const fieldName = nextType === 'text' ? 'TEXT' : 'NUM'
    const applied = applyField(p, active.id, fieldName, op.value)
    p = applied.program
    changed = changed || applied.changed
  }
  if (op.fields !== undefined) {
    if (!op.fields || typeof op.fields !== 'object' || Array.isArray(op.fields)) {
      throw new Error('fields 应该是 {字段名: 值} 的对象。')
    }
    for (const [fieldName, value] of Object.entries(op.fields)) {
      const applied = applyField(p, active.id, fieldName, value)
      p = applied.program
      changed = changed || applied.changed
    }
  }
  if (changed) {
    ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
    ownerCopy = findBlock(p, owner.id)
    active = ownerCopy.values[input]?.block ?? ownerCopy.values[input]?.shadow ?? active
    const newRef = refs[active.id]
    return {
      program: p, refs, nextRef,
      changes: [`把「${blockTitle(ownerCopy)}」的「${inputLabel(ownerCopy, input)}」${newRef ? `（${newRef}）` : ''}从 ${oldDescription} 换成 ${describeValueBlock(active)}`],
    }
  }
  return { program, refs, nextRef, changes: [] }
}

/**
 * Apply an array of semantic operations.  Throws an Error with a Chinese
 * explanation on invalid input; the caller should not persist the partial
 * `program` when this throws (it returns nothing).
 */
export function applyOps(startProgram, refsState, ops) {
  if (!Array.isArray(ops) || ops.length === 0) throw new Error('ops 必须是非空数组。')
  if (ops.length > 20) throw new Error('一次 mpython_edit 最多 20 个 op；可以把工作拆成几步，用户也能看到过程。')
  let p = cloneProgram(startProgram)
  let { refs, nextRef } = refreshRefs(p, refsState?.refs ?? {}, refsState?.nextRef ?? 1)
  const changes = []
  const addChange = text => { changes.push(text) }

  for (let index = 0; index < ops.length; index += 1) {
    const op = ops[index]
    if (!op || typeof op !== 'object' || Array.isArray(op)) throw new Error(`ops[${index}] 应该是对象。`)
    const kind = op.kind
    try {
      if (kind === 'set_field') {
        const block = resolveSelector(p, refs, op)
        const fieldName = String(op.field ?? '')
        if (!fieldName) throw new Error('set_field 需要 field（字段名，例如 ssid、TEXT、timezone）。')
        if (!('value' in op)) throw new Error('set_field 需要 value。')
        const oldBlock = findBlock(p, block.id)
        const applied = applyField(p, block.id, fieldName, op.value)
        if (!applied.changed) continue
        const context = findActiveParent(p, block.id)
        p = applied.program
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        if (context && ['text', 'math_number'].includes(oldBlock.type) && ['TEXT', 'NUM'].includes(fieldName)) {
          const oldText = oldBlock.type === 'text' ? quoteValue(applied.oldValue) : applied.oldValue
          const newText = oldBlock.type === 'text' ? quoteValue(applied.newValue) : applied.newValue
          addChange(`「${blockTitle(context.owner)}」的「${inputLabel(context.owner, context.inputName)}」：${oldText} → ${newText}`)
        } else {
          addChange(`「${blockTitle(oldBlock)}」的 ${changeFieldLabel(oldBlock, fieldName)}：${quoteValue(applied.oldValue)} → ${quoteValue(applied.newValue)}`)
        }
      } else if (kind === 'set_input') {
        const result = setInputOperation(p, { refs, nextRef }, op)
        p = result.program
        refs = result.refs
        nextRef = result.nextRef
        for (const text of result.changes) addChange(text)
      } else if (kind === 'add_block') {
        const result = addBlockOperation(p, { refs, nextRef }, op)
        p = result.program
        refs = result.refs
        nextRef = result.nextRef
        for (const text of result.changes) addChange(text)
      } else if (kind === 'delete_block') {
        const block = resolveSelector(p, refs, op)
        if (block.type === 'mpython_main') throw new Error('主程序积木不能删除。')
        const located = locateBlock(p, block.id)
        if (located?.place?.sequence) {
          const result = deleteStatement(p, block.id)
          if (!result.removed) throw new Error('删除失败：该积木不在语句序列中。')
          p = result.program
        } else if (located?.place?.input?.kind === 'block') {
          p = removeInputBlock(p, located.place.input.ownerId, located.place.input.inputName)
        } else {
          throw new Error('不能删除输入里的默认值（shadow）；可以用 set_input 换成其它内容，或 set_field 修改它。')
        }
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        addChange(`删除「${blockTitle(block)}」（${op.ref ?? block.type}）`)
      } else if (kind === 'duplicate_block') {
        const block = resolveSelector(p, refs, op)
        if (!locateBlock(p, block.id)?.place?.sequence) throw new Error('只有语句积木可以复制；表达式请用 set_input 新建。')
        const result = duplicateStatement(p, block.id)
        if (!result.newId) throw new Error('复制失败。')
        p = result.program
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        addChange(`复制「${blockTitle(block)}」（新 ref ${refs[result.newId]}）`)
      } else if (kind === 'move_block') {
        const block = resolveSelector(p, refs, op)
        if (!locateBlock(p, block.id)?.place?.sequence) throw new Error('只有同级语句块可以移动。')
        const delta = Number(op.delta)
        if (delta !== 1 && delta !== -1) throw new Error('move_block 的 delta 只能是 -1（上移）或 1（下移）。')
        const moved = moveStatement(p, block.id, delta)
        if (moved === p) throw new Error('已经到边界，无法继续移动。')
        p = moved
        addChange(`${delta < 0 ? '上移' : '下移'}「${blockTitle(block)}」`)
      } else if (kind === 'add_if_branch') {
        const block = resolveSelector(p, refs, op)
        if (block.type !== 'controls_if') throw new Error('add_if_branch 只能用于 controls_if 积木。')
        p = addIfBranch(p, block.id)
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        addChange(`为「如果…那么」添加一个「否则如果」分支`)
      } else if (kind === 'remove_if_branch') {
        const block = resolveSelector(p, refs, op)
        if (block.type !== 'controls_if') throw new Error('remove_if_branch 只能用于 controls_if 积木。')
        const info = getIfBranches(block)
        if (info.branchCount <= 1) throw new Error('至少要保留一个 if 分支。')
        const branch = op.branch === undefined ? info.branchCount - 1 : Number(op.branch)
        if (!Number.isInteger(branch) || branch < 0 || branch >= info.branchCount) {
          throw new Error(`branch 必须是 0 到 ${info.branchCount - 1} 的整数。`)
        }
        p = removeIfBranch(p, block.id, branch)
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        addChange(`删除「如果…那么」的分支 ${branch + 1}`)
      } else if (kind === 'toggle_if_else') {
        const block = resolveSelector(p, refs, op)
        if (block.type !== 'controls_if') throw new Error('toggle_if_else 只能用于 controls_if 积木。')
        const before = getIfBranches(block).hasElse
        p = toggleIfElse(p, block.id)
        ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
        addChange(before ? '移除「否则」分支' : '添加「否则」分支')
      } else if (kind === 'rename_variable') {
        const from = String(op.variable ?? '')
        if (!from) throw new Error('rename_variable 需要 variable（旧变量名）。')
        const variable = (p.variables ?? []).find(item => item.name === from || item.id === from)
        if (!variable) throw new Error(`找不到变量 ${from}。`)
        const target = String(op.value ?? '').trim()
        if (!target) throw new Error('rename_variable 需要非空 value（新变量名）。')
        if ((p.variables ?? []).some(item => item.id !== variable.id && item.name === target)) {
          throw new Error(`变量 ${target} 已存在。`)
        }
        const renamed = renameVariable(p, variable.id, target)
        if (renamed.error) throw new Error(renamed.error)
        p = renamed.program
        addChange(`变量「${from}」重命名为「${target}」`)
      } else if (kind === 'add_variable') {
        const name = String(op.value ?? '').trim()
        if (!name) throw new Error('add_variable 需要 value（变量名）。')
        if ((p.variables ?? []).some(item => item.name === name)) throw new Error(`变量 ${name} 已存在。`)
        const added = addVariable(p, name)
        p = added.program
        addChange(`新建变量「${added.variable.name}」`)
      } else {
        throw new Error(`未知的 op.kind ${kind}。`)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new Error(`ops[${index}]（${kind ?? '未知'}）失败：${message}`)
    }
  }
  if (changes.length === 0) throw new Error('这次 ops 没有产生任何修改（字段值可能原本就相同）。')
  ;({ refs, nextRef } = refreshRefs(p, refs, nextRef))
  return { program: p, refs, nextRef, changes }
}

/**
 * Compute a small set of field-level changes between two program snapshots.
 * Used when a whole XML replacement is written; structured ops describe their
 * own changes directly.
 */
export function describeSnapshotChanges(before, after) {
  const collect = (program) => {
    const map = new Map()
    walkActiveBlocks(program, block => {
      map.set(block.id, {
        type: block.type,
        label: blockTitle(block),
        fields: new Map((block.fields ?? []).map(field => [field.name, field.value])),
      })
    })
    return map
  }
  const a = collect(before)
  const b = collect(after)
  const changes = []
  for (const [id, next] of b) {
    const previous = a.get(id)
    if (!previous) {
      changes.push(`新增积木：${next.label}`)
      continue
    }
    for (const [field, value] of next.fields) {
      if (!previous.fields.has(field)) changes.push(`新增字段：${next.label} · ${field}=${quoteValue(value)}`)
      else if (previous.fields.get(field) !== value) {
        changes.push(`${next.label} · ${field}：${quoteValue(previous.fields.get(field))} → ${quoteValue(value)}`)
      }
    }
    for (const field of previous.fields.keys()) {
      if (!next.fields.has(field)) changes.push(`移除字段：${previous.label} · ${field}`)
    }
  }
  for (const [id, previous] of a) if (!b.has(id)) changes.push(`移除积木：${previous.label}`)
  if (changes.length === 0) changes.push('整份 XML 已替换')
  return changes.slice(0, 12)
}

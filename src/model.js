/**
 * Editing operations for mxml programs.
 *
 * All exported functions are pure: they take the previous program and return
 * either the same object (no-op) or a new deep-cloned program.  Keeping this
 * layer separate from React makes every structural rule (if/elseif/else
 * renumbering, variable references, if-body focus) directly testable in Node.
 */

import {
  cloneProgram, locateBlock, walkBlocks, cloneBlockWithFreshIds, fieldOf, setFieldInPlace,
  addToSequenceInPlace, newId,
} from './mxml.js'
import { BLOCK_DEFS, createBlock, KNOWN_TYPES, shortBlockName } from './blockdefs.js'

/* ── locating / targeting ─────────────────────────────────────────────── */

export function findMainChainIndex(program) {
  for (let index = 0; index < (program.chains ?? []).length; index += 1) {
    if (program.chains[index][0]?.type === 'mpython_main') return index
  }
  return -1
}

export function findMainBlock(program) {
  for (let index = 0; index < (program.chains ?? []).length; index += 1) {
    const block = program.chains[index].find(item => item.type === 'mpython_main')
    if (block) return { block, chainIndex: index }
  }
  return null
}

/**
 * The default destination for a palette click: the tail of the main chain.
 * Files with a newer/unknown `*_main` hat get inserted into its DO body when
 * that is its main statement container.
 */
export function defaultTarget(program) {
  const main = findMainChainIndex(program)
  if (main >= 0) return { kind: 'chain', chainIndex: main }
  if ((program.chains ?? []).length > 0) {
    const first = program.chains[0][0]
    if (first?.type?.endsWith('_main') && first.statements?.DO) {
      return { kind: 'statement', ownerId: first.id, slot: 'DO' }
    }
    return { kind: 'chain', chainIndex: 0 }
  }
  return { kind: 'chain', chainIndex: 0 }
}

/** Returns the target when it still exists in the program, otherwise null. */
export function resolveTarget(program, target) {
  if (!target) return null
  if (target.kind === 'chain') {
    if (!program.chains?.[target.chainIndex]) {
      // A missing empty chain is allowed: adding to index 0 creates the chain.
      return target.chainIndex === 0 && (program.chains ?? []).length === 0 ? target : null
    }
    return target
  }
  if (target.kind === 'statement') {
    const owner = locateBlock(program, target.ownerId)?.block
    if (!owner) return null
    if (!(target.slot in (owner.statements ?? {}))) return null
    return target
  }
  return null
}

export function normalizeTarget(program, target) {
  return resolveTarget(program, target) ?? defaultTarget(program)
}

export function describeTarget(program, target) {
  const effective = normalizeTarget(program, target)
  if (effective.kind === 'chain') {
    const chain = program.chains?.[effective.chainIndex] ?? []
    const main = chain.find(block => block.type === 'mpython_main')
    if (main) return '主程序末尾'
    const first = chain[0]
    return first ? `「${shortBlockName(first.type)}」所在的程序链末尾` : '主程序末尾（空）'
  }
  const owner = locateBlock(program, effective.ownerId)?.block
  if (!owner) return '主程序末尾'
  const def = BLOCK_DEFS[owner.type]
  const slotLabel = owner.type === 'controls_if' && effective.slot.startsWith('DO')
    ? ifSlotLabel(owner, effective.slot)
    : def?.slots?.[effective.slot]?.label
  return `「${shortBlockName(owner.type)}」${slotLabel ? ` › ${slotLabel}` : ''}末尾`
}

function ifSlotLabel(owner, slot) {
  const info = getIfBranches(owner)
  if (slot === 'ELSE' && info.hasElse) return '否则分支'
  const match = /^DO(\d+)$/.exec(slot)
  if (match) {
    const index = Number(match[1])
    return index === 0 ? '那么分支' : `否则如果分支 ${index}`
  }
  return '内部'
}

/* ── generic sequence edits ───────────────────────────────────────────── */

function validTargetOrThrow(program, target) {
  const effective = normalizeTarget(program, target)
  if (effective.kind === 'chain' && effective.chainIndex >= (program.chains ?? []).length) {
    return { ...effective, needsChain: true }
  }
  return effective
}

/**
 * Add a palette block at a target.  Returns `{program, block, target}` where
 * `target` points at the new block's body for containers (so repeated palette
 * clicks naturally nest), and otherwise stays where it was.
 */
export function addStatement(program, target, type) {
  const def = BLOCK_DEFS[type]
  if (!def || def.role !== 'statement') throw new Error(`not an addable statement block: ${type}`)
  let next = program
  let context = { variables: next.variables ?? [] }
  let focusVariableId = undefined

  if (type === 'controls_repeat_forever' || type === 'controls_repeat_ext') {
    // no variable fields
  }
  if (type === 'variables_set' || type === 'math_change') {
    if (!(next.variables ?? []).length) {
      next = cloneProgram(next)
      next.variables = next.variables ?? []
      next.variables.push({ id: newId('v'), name: '变量1' })
      next.hadVariables = true
      context = { variables: next.variables }
    }
    focusVariableId = context.variables[0]?.id
  }
  const effective = validTargetOrThrow(next, target)
  if (effective.kind === 'statement' && !locateBlock(next, effective.ownerId)) {
    throw new Error('target owner no longer exists')
  }
  if (effective.needsChain) {
    if (effective.chainIndex !== 0) throw new Error('cannot create a chain at this index')
    if (!next.chains?.length) {
      if (next === program) next = cloneProgram(program)
      next.chains = next.chains ?? []
      const main = createBlock('mpython_main', context)
      main.x = '40'
      main.y = '40'
      next.chains.push([main])
    }
  }
  const block = createBlock(type, { ...context, variableId: focusVariableId })
  if (next === program) next = cloneProgram(program)
  const resolved = normalizeTarget(next, target)
  if (resolved.kind === 'chain') {
    if (!next.chains[resolved.chainIndex]) next.chains.push([])
    addToSequenceInPlace(next.chains[resolved.chainIndex], block)
  } else {
    const owner = locateBlock(next, resolved.ownerId)?.block
    if (!owner) throw new Error('target owner no longer exists')
    if (!owner.statements[resolved.slot]) owner.statements[resolved.slot] = []
    addToSequenceInPlace(owner.statements[resolved.slot], block)
  }
  const focusSlot = def.focusSlot
  return {
    program: next,
    block,
    target: focusSlot ? { kind: 'statement', ownerId: block.id, slot: focusSlot } : resolved,
  }
}

export function moveStatement(program, blockId, delta) {
  const found = locateBlock(program, blockId)
  if (!found?.place?.sequence) return program
  const { sequence, index } = found.place
  const nextIndex = index + delta
  if (nextIndex < 0 || nextIndex >= sequence.length) return program
  const next = cloneProgram(program)
  const clone = locateBlock(next, blockId)
  const list = clone.place.sequence
  const [item] = list.splice(clone.place.index, 1)
  list.splice(nextIndex, 0, item)
  return next
}

export function deleteStatement(program, blockId) {
  const found = locateBlock(program, blockId)
  if (!found?.place?.sequence) return { program, removed: false }
  if (found.block.type === 'mpython_main') return { program, removed: false, reason: 'main' }
  const next = cloneProgram(program)
  const clone = locateBlock(next, blockId)
  clone.place.sequence.splice(clone.place.index, 1)
  return { program: next, removed: true }
}

export function duplicateStatement(program, blockId) {
  const found = locateBlock(program, blockId)
  if (!found?.place?.sequence) return { program, newId: null }
  if (found.block.type === 'mpython_main') return { program, newId: null }
  const next = cloneProgram(program)
  const clone = locateBlock(next, blockId)
  const copy = cloneBlockWithFreshIds(clone.block)
  clone.place.sequence.splice(clone.place.index + 1, 0, copy)
  if (copy.type === 'controls_if') syncIfMutation(copy)
  return { program: next, newId: copy.id }
}

/* ── values ───────────────────────────────────────────────────────────── */

/** Make sure variable fields have a valid variable reference. */
function ensureVariableReference(program, block) {
  const def = BLOCK_DEFS[block.type]
  if (!def) return { program }
  let varField = null
  for (const [name, fieldDef] of Object.entries(def.fields ?? {})) {
    if (fieldDef.kind === 'variable') { varField = name; break }
  }
  if (!varField) return { program }
  const existing = block.fields.find(field => field.name === varField)
  if (existing?.attrs?.id && program.variables.some(variable => variable.id === existing.attrs.id)) {
    return { program }
  }
  let next = program
  if (!next.variables?.length) {
    next = cloneProgram(next)
    next.variables = [{ id: newId('v'), name: '变量1' }]
    next.hadVariables = true
  }
  const variable = next.variables[0]
  return { program: next, variableId: variable.id, variableName: variable.name }
}

/** Add a new variable and return the new program plus the variable. */
export function addVariable(program, rawName = '') {
  const next = cloneProgram(program)
  next.variables = next.variables ?? []
  const base = String(rawName ?? '').trim() || '变量'
  const names = new Set(next.variables.map(item => item.name))
  let name = base
  let suffix = 2
  while (names.has(name)) { name = `${base}${suffix}`; suffix += 1 }
  const variable = { id: newId('v'), name }
  next.variables.push(variable)
  next.hadVariables = true
  return { program: next, variable }
}

export function renameVariable(program, variableId, rawName) {
  const name = String(rawName ?? '').trim()
  if (name === '') return { program, error: '变量名不能为空' }
  const existing = program.variables?.find(variable => variable.id === variableId)
  if (!existing) return { program, error: '找不到这个变量' }
  if (existing.name === name) return { program }
  const next = cloneProgram(program)
  const variable = next.variables.find(item => item.id === variableId)
  const oldName = variable.name
  variable.name = name
  walkBlocks(next, block => {
    for (const field of block.fields ?? []) {
      if (field.attrs?.id === variableId) {
        field.value = name
      } else if (field.name === 'VAR' && !field.attrs?.id && field.value === oldName) {
        // Some hand-edited files omit the id; keep those references intact too.
        field.value = name
      }
    }
  })
  return { program: next }
}

/**
 * Set a field.  Variable fields take a variable id rather than display text.
 * Returns the same program if nothing changed.
 */
export function setBlockField(program, blockId, fieldName, value) {
  const found = locateBlock(program, blockId)
  if (!found) return program
  const def = BLOCK_DEFS[found.block.type]
  const fieldDef = def?.fields?.[fieldName]
  const current = fieldOf(found.block, fieldName)
  if (fieldDef?.kind === 'variable') {
    const variable = program.variables?.find(item => item.id === value)
    if (!variable) return program
    if (current === variable.name && found.block.fields.find(field => field.name === fieldName)?.attrs?.id === variable.id) return program
    const next = cloneProgram(program)
    const target = locateBlock(next, blockId)?.block
    const field = target.fields.find(item => item.name === fieldName)
    if (field) {
      field.value = variable.name
      field.attrs = { ...(field.attrs ?? {}), id: variable.id }
    } else {
      setFieldInPlace(target, fieldName, variable.name, { id: variable.id })
    }
    return next
  }
  if (current === String(value ?? '')) return program
  const next = cloneProgram(program)
  const target = locateBlock(next, blockId)?.block
  setFieldInPlace(target, fieldName, value)
  return next
}

function isLiteralType(type) {
  return type === 'text' || type === 'math_number'
}

/**
 * Change which expression fills an input.  Literal text/numbers stay as
 * Blockly shadows when the input already had one (so the hidden default is
 * preserved); smarter blocks become real `<block>` children.  Existing shadows
 * are kept when switching to a non-literal expression.
 */
export function switchInput(program, ownerId, inputName, nextType) {
  const owner = locateBlock(program, ownerId)?.block
  if (!owner) return { program, changed: false }
  const value = owner.values?.[inputName] ?? {}
  const activeType = value.block?.type ?? value.shadow?.type ?? null
  if (activeType === nextType) return { program, changed: false }

  let context = { variables: program.variables ?? [] }
  let base = program
  let block
  if (nextType === 'variables_get') {
    let working = program
    let vars = working.variables ?? []
    if (vars.length === 0) {
      const added = addVariable(working, '变量1')
      working = added.program
      vars = working.variables
      base = working
      context = { variables: vars }
      block = createBlock('variables_get', { variables: vars, variableId: vars[0].id })
    } else {
      block = createBlock('variables_get', { variables: vars, variableId: vars[0].id })
    }
  } else if (KNOWN_TYPES.has(nextType)) {
    block = createBlock(nextType, context)
  } else {
    return { program, changed: false }
  }

  const next = base === program ? cloneProgram(program) : base
  const targetOwner = locateBlock(next, ownerId)?.block
  const targetValue = targetOwner.values[inputName] ?? (targetOwner.values[inputName] = {})
  if (isLiteralType(nextType)) {
    if (targetValue.shadow) {
      if (targetValue.shadow.type === nextType) {
        delete targetValue.block
      } else {
        delete targetValue.block
        targetValue.shadow = block
      }
    } else {
      targetValue.block = block
    }
  } else {
    targetValue.block = block
  }
  return { program: next, changed: true }
}

export function removeInputBlock(program, ownerId, inputName) {
  const owner = locateBlock(program, ownerId)?.block
  if (!owner?.values?.[inputName]?.block) return program
  const next = cloneProgram(program)
  const target = locateBlock(next, ownerId)?.block
  delete target.values[inputName].block
  return next
}

/* ── controls_if ──────────────────────────────────────────────────────── */

function rebuildIfMutation(block, branchCount, hasElse) {
  const attrs = { ...(block.mutation?.attrs ?? {}) }
  delete attrs.elseif
  delete attrs.else
  if (branchCount > 1) attrs.elseif = String(branchCount - 1)
  if (hasElse) attrs.else = '1'
  const children = block.mutation?.children ?? []
  if (Object.keys(attrs).length === 0 && children.length === 0) block.mutation = null
  else block.mutation = { attrs, children }
}

function orderedIfKeys(block, branchCount, hasElse) {
  const values = {}
  for (let index = 0; index < branchCount; index += 1) {
    const key = `IF${index}`
    if (block.values[key]) values[key] = block.values[key]
  }
  for (const [key, value] of Object.entries(block.values)) {
    if (!/^IF\d+$/.test(key)) values[key] = value
  }
  block.values = values
  const statements = {}
  for (let index = 0; index < branchCount; index += 1) {
    const key = `DO${index}`
    if (block.statements[key]) statements[key] = block.statements[key]
  }
  if (hasElse) statements.ELSE = block.statements.ELSE ?? []
  for (const [key, value] of Object.entries(block.statements)) {
    if (!/^DO\d+$/.test(key) && key !== 'ELSE') statements[key] = value
  }
  block.statements = statements
}

/** Read branch structure from mutation attributes and existing IF/DO inputs. */
export function getIfBranches(block) {
  const attrs = block.mutation?.attrs ?? {}
  const hasElse = attrs.else === '1'
  let maxIf = 0
  let maxDo = -1
  for (const key of Object.keys(block.values ?? {})) {
    const match = /^IF(\d+)$/.exec(key)
    if (match) maxIf = Math.max(maxIf, Number(match[1]) + 1)
  }
  for (const key of Object.keys(block.statements ?? {})) {
    const match = /^DO(\d+)$/.exec(key)
    if (match) maxDo = Math.max(maxDo, Number(match[1]))
  }
  const declared = Number.parseInt(attrs.elseif ?? '0', 10)
  const branchCount = Math.max(
    1,
    maxIf,
    Number.isFinite(declared) ? declared + 1 : 1,
    maxDo + 1,
  )
  const branches = Array.from({ length: branchCount }, (_, index) => ({
    index,
    conditionKey: `IF${index}`,
    slot: `DO${index}`,
    condition: block.values?.[`IF${index}`],
    body: block.statements?.[`DO${index}`] ?? [],
  }))
  return {
    branches,
    branchCount,
    hasElse,
    elseSlot: 'ELSE',
    elseBody: block.statements?.ELSE ?? [],
  }
}

function syncIfMutation(block) {
  const info = getIfBranches(block)
  rebuildIfMutation(block, info.branchCount, info.hasElse)
  orderedIfKeys(block, info.branchCount, info.hasElse)
}

export function addIfBranch(program, blockId) {
  const next = cloneProgram(program)
  const block = locateBlock(next, blockId)?.block
  if (!block || block.type !== 'controls_if') return program
  const info = getIfBranches(block)
  const { branchCount, hasElse } = info
  const condition = createBlock('logic_boolean', { variables: next.variables ?? [] })
  block.values[`IF${branchCount}`] = { block: condition }
  block.statements[`DO${branchCount}`] = []
  const newCount = branchCount + 1
  rebuildIfMutation(block, newCount, hasElse)
  orderedIfKeys(block, newCount, hasElse)
  return next
}

export function removeIfBranch(program, blockId, branchIndex) {
  const next = cloneProgram(program)
  const block = locateBlock(next, blockId)?.block
  if (!block || block.type !== 'controls_if') return program
  const info = getIfBranches(block)
  if (info.branchCount <= 1 || branchIndex < 0 || branchIndex >= info.branchCount) return program
  const { branchCount, hasElse } = info

  delete block.values[`IF${branchIndex}`]
  delete block.statements[`DO${branchIndex}`]
  for (let index = branchIndex + 1; index < branchCount; index += 1) {
    if (block.values[`IF${index}`]) {
      block.values[`IF${index - 1}`] = block.values[`IF${index}`]
      delete block.values[`IF${index}`]
    }
    if (block.statements[`DO${index}`]) {
      block.statements[`DO${index - 1}`] = block.statements[`DO${index}`]
      delete block.statements[`DO${index}`]
    }
  }
  const newCount = branchCount - 1
  rebuildIfMutation(block, newCount, hasElse)
  orderedIfKeys(block, newCount, hasElse)
  return next
}

export function toggleIfElse(program, blockId) {
  const next = cloneProgram(program)
  const block = locateBlock(next, blockId)?.block
  if (!block || block.type !== 'controls_if') return program
  const info = getIfBranches(block)
  const nextHasElse = !info.hasElse
  if (nextHasElse) {
    block.statements[info.elseSlot] = block.statements[info.elseSlot] ?? []
  } else {
    delete block.statements[info.elseSlot]
  }
  rebuildIfMutation(block, info.branchCount, nextHasElse)
  orderedIfKeys(block, info.branchCount, nextHasElse)
  return next
}

/* ── serialization helpers for generated ids ──────────────────────────── */

/** Build a small block for an expression slot without changing the target. */
export { createBlock }

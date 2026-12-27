/**
 * Read-only, faithful rendering of a parsed mxml snapshot.  This is the
 * "product" side of the authoring studio: the user watches the blocks evolve;
 * the agent, not the user, performs the edits through tools.
 */

import React from 'react'
import { BLOCK_DEFS, categoryOf, optionLabel, shortBlockName } from './blockdefs.js'
import { getIfBranches } from './model.js'

function fieldValue(block, name) {
  return block.fields?.find(field => field.name === name)?.value ?? ''
}

function Row({ label, children }) {
  return (
    <div className="mx-row">
      <span className="mx-row-label">{label}</span>
      <span className="mx-row-value">{children}</span>
    </div>
  )
}

function displayField(fieldDef, value) {
  if (fieldDef?.options?.length) return optionLabel(fieldDef, value)
  if (value === '') return <span className="mx-empty-val">（空）</span>
  return value
}

const OP_SYMBOL = {
  EQ: '=', NEQ: '≠', LT: '<', LTE: '≤', GT: '>', GTE: '≥',
  ADD: '+', MINUS: '−', MULTIPLY: '×', DIVIDE: '÷', POWER: '**',
  AND: '并且', OR: '或者',
}

function ValueView({ value }) {
  if (!value) return <span className="mx-empty-val">（未设置）</span>
  const active = value.block ?? value.shadow
  if (!active) return <span className="mx-empty-val">（未设置）</span>
  return <ExprView block={active} />
}

function ExprView({ block }) {
  const def = BLOCK_DEFS[block.type]
  switch (block.type) {
    case 'text': {
      const text = fieldValue(block, 'TEXT')
      return <span className="mx-literal mx-literal-text">“{text === '' ? '' : text}”</span>
    }
    case 'math_number':
      return <span className="mx-literal mx-literal-num">{fieldValue(block, 'NUM') || '0'}</span>
    case 'logic_boolean':
      return <span className="mx-literal mx-literal-bool">{fieldValue(block, 'BOOL') === 'FALSE' ? '假' : '真'}</span>
    case 'mpython_4_lines':
      return <span className="mx-expr-pill">第 {fieldValue(block, 'mpython_4_lines')} 行</span>
    case 'mpython_ntp_server': {
      const server = fieldValue(block, 'SERVER').replace(/^"|"$/g, '')
      return <span className="mx-expr-pill">服务器 {server}</span>
    }
    case 'variables_get':
      return <span className="mx-var-token">变量 {fieldValue(block, 'VAR') || '（未设置）'}</span>
    case 'mpython_wifi_isconnected':
      return <span className="mx-expr-pill mx-expr-wifi">Wi-Fi 已连接？</span>
    case 'mpython_wifi_get_date':
      return <span className="mx-expr-pill">获取当前日期</span>
    case 'mpython_wifi_get_time':
      return <span className="mx-expr-pill">获取当前时间</span>
    case 'logic_compare':
    case 'math_arithmetic':
    case 'logic_operation': {
      const op = OP_SYMBOL[fieldValue(block, 'OP')] ?? fieldValue(block, 'OP')
      return (
        <span className="mx-inline-expr">
          <span className="mx-paren">(</span>
          <ValueView value={block.values?.A} />
          <span className="mx-op">{op}</span>
          <ValueView value={block.values?.B} />
          <span className="mx-paren">)</span>
        </span>
      )
    }
    case 'logic_negate':
      return (
        <span className="mx-inline-expr">
          <span className="mx-op">非</span>
          <span className="mx-paren">(</span>
          <ValueView value={block.values?.BOOL} />
          <span className="mx-paren">)</span>
        </span>
      )
    default: {
      if (def) return <span className="mx-expr-pill">{def.title}</span>
      return <span className="mx-expr-pill mx-expr-unknown">{block.type}</span>
    }
  }
}

function BlockHead({ block }) {
  const def = BLOCK_DEFS[block.type]
  const category = categoryOf(block.type)
  return (
    <header className="mx-block-head">
      <span className="mx-block-dot" style={{ background: category.color }} aria-hidden="true" />
      <span className="mx-block-name">{def?.title ?? block.type}</span>
      {!def ? <span className="mx-unknown-tag">未适配</span> : null}
      <code className="mx-block-type">{block.type}</code>
    </header>
  )
}

function SlotBody({ block, slot, label, children }) {
  return (
    <div className="mx-slot">
      <div className="mx-slot-title">{label ?? slot}</div>
      {children}
    </div>
  )
}

function IfBody({ block }) {
  const info = getIfBranches(block)
  return (
    <div className="mx-if-branches">
      {info.branches.map(branch => (
        <div className="mx-branch" key={branch.slot}>
          <div className="mx-branch-head">
            <span className="mx-branch-label">{branch.index === 0 ? '如果' : '否则如果'}</span>
            <ValueView value={block.values?.[branch.conditionKey]} />
          </div>
          <div className="mx-branch-body">
            {branch.body.length > 0
              ? <BlockSequence blocks={branch.body} />
              : <div className="mx-slot-empty">（这个分支还没有积木）</div>}
          </div>
        </div>
      ))}
      {info.hasElse ? (
        <div className="mx-branch mx-branch-else">
          <div className="mx-branch-head"><span className="mx-branch-label">否则</span></div>
          <div className="mx-branch-body">
            {info.elseBody.length > 0
              ? <BlockSequence blocks={info.elseBody} />
              : <div className="mx-slot-empty">（否则分支还没有积木）</div>}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function buildRows(block, def) {
  const rows = []
  const seen = new Set()
  function addFields() {
    for (const field of block.fields ?? []) {
      const token = `field:${field.name}`
      if (!seen.has(token)) { rows.push(token); seen.add(token) }
    }
  }
  function addInputs() {
    for (const name of Object.keys(block.values ?? {})) {
      const token = `input:${name}`
      if (!seen.has(token)) { rows.push(token); seen.add(token) }
    }
  }
  if (def?.rows?.length) {
    for (const token of def.rows) {
      if (token.startsWith('slot:')) continue
      if (token.startsWith('field:') || token.startsWith('input:')) {
        // Only add tokens that exist on this particular block.
        const kind = token.slice(0, token.indexOf(':'))
        const name = token.slice(token.indexOf(':') + 1)
        if (kind === 'field' && !(block.fields ?? []).some(field => field.name === name)) continue
        if (kind === 'input' && !(name in (block.values ?? {}))) continue
        if (!seen.has(token)) { rows.push(token); seen.add(token) }
      }
    }
  }
  if (!def?.fields || Object.keys(def.fields).length === 0) addFields()
  else {
    for (const name of Object.keys(def.fields)) {
      if ((block.fields ?? []).some(field => field.name === name)) { const token = `field:${name}`; if (!seen.has(token)) { rows.push(token); seen.add(token) } }
    }
    // Unknown/extra fields that aren't in the catalogue still show up (and are preserved).
    for (const field of block.fields ?? []) {
      if (!(field.name in (def.fields ?? {})) && !seen.has(`field:${field.name}`)) { rows.push(`field:${field.name}`); seen.add(`field:${field.name}`) }
    }
  }
  for (const name of Object.keys(def?.inputs ?? {})) {
    if (name in (block.values ?? {})) { const token = `input:${name}`; if (!seen.has(token)) { rows.push(token); seen.add(token) } }
  }
  addInputs()
  return rows
}

function StatementCard({ block }) {
  const def = BLOCK_DEFS[block.type]
  const category = categoryOf(block.type)
  const rows = buildRows(block, def)
  const slots = []
  const slotOrder = [...new Set([
    ...(def?.rows ?? []).filter(token => token.startsWith('slot:')).map(token => token.slice(5)),
    ...Object.keys(def?.slots ?? {}),
    ...Object.keys(block.statements ?? {}),
  ])]
  for (const slot of slotOrder) {
    if (def?.slots?.[slot] || Object.prototype.hasOwnProperty.call(block.statements ?? {}, slot)) slots.push(slot)
  }

  return (
    <article className="mx-block" style={{ '--mx-cat': category.color }} data-cat={category.id}>
      <BlockHead block={block} />
      {rows.length > 0 ? (
        <div className="mx-rows">
          {rows.map(token => {
            const kind = token.slice(0, token.indexOf(':'))
            const name = token.slice(token.indexOf(':') + 1)
            if (kind === 'field') {
              const fieldDef = def?.fields?.[name]
              const field = (block.fields ?? []).find(item => item.name === name)
              const raw = field?.value ?? ''
              return (
                <Row key={token} label={fieldDef?.label ?? name}>
                  <span className="mx-field-val">{displayField(fieldDef, raw)}</span>
                </Row>
              )
            }
            return (
              <Row key={token} label={def?.inputs?.[name]?.label ?? name}>
                <ValueView value={block.values?.[name]} />
              </Row>
            )
          })}
        </div>
      ) : null}
      {slots.map(slot => (
        <SlotBody key={slot} block={block} slot={slot} label={def?.slots?.[slot]?.label ?? slot}>
          {(block.statements?.[slot]?.length ?? 0) > 0
            ? <BlockSequence blocks={block.statements[slot]} />
            : <div className="mx-slot-empty">（还没有积木）</div>}
        </SlotBody>
      ))}
    </article>
  )
}

function MainCard({ block }) {
  return (
    <article className="mx-main" data-cat="program">
      <span className="mx-main-mark" aria-hidden="true"><span /></span>
      <div className="mx-main-text">
        <div className="mx-main-title">主程序</div>
        <div className="mx-main-sub">当掌控板开机时，从这里开始执行</div>
      </div>
      <code className="mx-block-type">{block.type}</code>
    </article>
  )
}

export function BlockSequence({ blocks }) {
  if (!blocks || blocks.length === 0) {
    return <div className="mx-slot-empty">（还没有积木）</div>
  }
  return (
    <div className="mx-seq">
      {blocks.map(block => {
        if (block.type === 'mpython_main') return <MainCard key={block.id} block={block} />
        if (block.type === 'controls_if') {
          return (
            <article className="mx-block mx-block-if" style={{ '--mx-cat': '#7c3aed' }} key={block.id}>
              <BlockHead block={block} />
              <IfBody block={block} />
            </article>
          )
        }
        return <StatementCard key={block.id} block={block} />
      })}
    </div>
  )
}

export function BlockTreeView({ program }) {
  const chains = program.chains ?? []
  if (chains.length === 0 || chains.every(chain => chain.length === 0)) {
    return (
      <div className="mx-tree-empty">
        <strong>这个工程还没有积木。</strong>
        <span>让本鱼从空白或官方示例开始写，就能在这里看到它逐步长出来。</span>
      </div>
    )
  }
  return (
    <div className="mx-tree">
      {program.variables?.length ? (
        <div className="mx-tree-vars">
          <span className="mx-tree-vars-label">变量</span>
          {program.variables.map(variable => (
            <span className="mx-var-token" key={variable.id}>{variable.name}</span>
          ))}
        </div>
      ) : null}
      {chains.map((chain, index) => (
        <BlockSequence key={chain[0]?.id ?? `chain-${index}`} blocks={chain} />
      ))}
    </div>
  )
}

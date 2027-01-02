/**
 * mPython .mxml — parser, loss-minimising serializer and block-tree helpers.
 *
 * mPython projects are Google Blockly XML with an extra `<!--mPythonType:N-->`
 * marker.  We model the XML as chains of blocks so the editor can add, remove,
 * move and re-arrange real Blockly statements without touching block type /
 * field names.  Unknown block types round-trip through the same generic shape,
 * and unknown child elements (comments, mutations, future Blockly data) are
 * kept as generic XML nodes.
 *
 * This module is pure JavaScript and runs both in the browser bundle and in
 * Node tests.  It has no dependency on React or on the DOM.
 */

const BLOCKLY_XMLNS = 'https://developers.google.com/blockly/xml'

/* ── ids ──────────────────────────────────────────────────────────────── */

let idCounter = 0
export function newId(prefix = 'mpy') {
  idCounter = (idCounter + 1) % 0x100000
  const random = Math.floor(Math.random() * 0x1000000).toString(36).padStart(4, '0')
  const time = Date.now().toString(36)
  return `${prefix}_${time}_${idCounter.toString(36)}_${random}`
}

/* ── xml primitives ───────────────────────────────────────────────────── */

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

export function decodeXmlEntities(text) {
  return String(text).replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const hex = entity[1] === 'x' || entity[1] === 'X'
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10)
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try { return String.fromCodePoint(code) } catch { return match }
      }
      return match
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, entity) ? NAMED_ENTITIES[entity] : match
  })
}

/**
 * XML 1.0 cannot represent most C0 control characters, lone surrogates or
 * U+FFFE/U+FFFF, even as character references.  Replace them with U+FFFD so a
 * generated .mxml file always stays well-formed for mPython/Blockly.
 */
export function sanitizeXmlChars(value) {
  const text = String(value ?? '')
  let out = ''
  for (const char of text) {
    const code = char.codePointAt(0)
    const allowed = code === 0x9 || code === 0xa || code === 0xd
      || (code >= 0x20 && code <= 0xd7ff)
      || (code >= 0xe000 && code <= 0xfffd)
      || (code >= 0x10000 && code <= 0x10ffff)
    out += allowed ? char : '\uFFFD'
  }
  return out
}

export function escapeXmlText(value) {
  return sanitizeXmlChars(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r\n/g, '&#10;')
    .replace(/\r/g, '&#13;')
    .replace(/\n/g, '&#10;')
}

export function escapeXmlAttr(value) {
  return sanitizeXmlChars(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\r/g, '&#13;')
    .replace(/\n/g, '&#10;')
    .replace(/\t/g, '&#9;')
}

/* ── error type ───────────────────────────────────────────────────────── */

export class MxmlError extends Error {
  constructor(detail, index = 0, source = '') {
    const before = source.slice(0, Math.max(0, index))
    const line = before.split('\n').length
    const column = index - before.lastIndexOf('\n')
    super(`第 ${line} 行第 ${column} 列：${detail}`)
    this.name = 'MxmlError'
    this.detail = detail
    this.line = line
    this.column = column
  }
}

/* ── XML parser ───────────────────────────────────────────────────────── */

function readXmlDocument(source) {
  const src = source
  const len = src.length
  let i = 0
  const fail = (detail, at = i) => { throw new MxmlError(detail, at, src) }

  const skipWhitespace = () => {
    while (i < len && /\s/.test(src[i])) i += 1
  }

  const readName = () => {
    const start = i
    while (i < len && !/[\s/>=]/.test(src[i])) i += 1
    if (i === start) fail('这里需要一个标签或属性名。')
    return src.slice(start, i)
  }

  const readEntityText = (raw) => decodeXmlEntities(raw)

  const readCommentNode = () => {
    // current position is at '<!--'
    const start = i
    i += 4
    const end = src.indexOf('-->', i)
    if (end < 0) fail('注释没有闭合的 -->。', start)
    const text = src.slice(i, end)
    i = end + 3
    return { kind: 'comment', text }
  }

  const skipProcessingInstruction = () => {
    const start = i
    i += 2
    const end = src.indexOf('?>', i)
    if (end < 0) fail('处理指令没有闭合的 ?>。', start)
    i = end + 2
  }

  const skipDeclaration = () => {
    // <!DOCTYPE ...> (we do not need it for mxml, but accept and skip)
    const start = i
    let bracket = 0
    let quote = ''
    i += 2
    while (i < len) {
      const ch = src[i]
      if (quote) {
        if (ch === quote) quote = ''
      } else if (ch === '"' || ch === "'") {
        quote = ch
      } else if (ch === '[') {
        bracket += 1
      } else if (ch === ']') {
        bracket = Math.max(0, bracket - 1)
      } else if (ch === '>' && bracket === 0) {
        i += 1
        return
      }
      i += 1
    }
    fail('声明没有闭合的 >。', start)
  }

  const readElement = () => {
    // current position is at '<' of an opening tag
    const openStart = i
    i += 1
    if (i >= len || src[i] === '!' || src[i] === '?' || src[i] === '/') fail('意外的标签。', openStart)
    const tag = readName()
    const attrs = {}
    let selfClosing = false
    while (true) {
      skipWhitespace()
      if (i >= len) fail(`<${tag}> 标签没有闭合。`, openStart)
      if (src.startsWith('/>', i)) {
        selfClosing = true
        i += 2
        break
      }
      if (src[i] === '>') {
        i += 1
        break
      }
      const attrStart = i
      const name = readName()
      if (Object.prototype.hasOwnProperty.call(attrs, name)) fail(`属性 ${name} 重复出现。`, attrStart)
      skipWhitespace()
      if (src[i] !== '=') fail(`属性 ${name} 后面缺少 =。`, attrStart)
      i += 1
      skipWhitespace()
      const quote = src[i]
      if (quote !== '"' && quote !== "'") fail(`属性 ${name} 的值必须用引号括起来。`, i)
      i += 1
      const valueStart = i
      const valueEnd = src.indexOf(quote, i)
      if (valueEnd < 0) fail(`属性 ${name} 的值没有闭合。`, attrStart)
      const raw = src.slice(valueStart, valueEnd)
      if (raw.includes('<')) fail(`属性 ${name} 的值里不能出现未转义的 <。`, valueStart)
      attrs[name] = readEntityText(raw)
      i = valueEnd + 1
    }

    const children = []
    if (selfClosing) return { tag, attrs, children }

    while (true) {
      if (i >= len) fail(`<${tag}> 标签缺少 </${tag}>。`, openStart)
      if (src.startsWith('<!--', i)) {
        children.push(readCommentNode())
      } else if (src.startsWith('<![CDATA[', i)) {
        const start = i
        i += 9
        const end = src.indexOf(']]>', i)
        if (end < 0) fail('CDATA 没有闭合的 ]]>。', start)
        children.push({ kind: 'text', text: src.slice(i, end) })
        i = end + 3
      } else if (src.startsWith('</', i)) {
        const closeStart = i
        i += 2
        const closeName = readName()
        skipWhitespace()
        if (src[i] !== '>') fail(`</${closeName}> 后面有多余内容。`, closeStart)
        i += 1
        if (closeName !== tag) fail(`<${tag}> 与 </${closeName}> 不匹配。`, closeStart)
        return { tag, attrs, children }
      } else if (src.startsWith('<?', i)) {
        skipProcessingInstruction()
      } else if (src.startsWith('<!', i)) {
        skipDeclaration()
      } else if (src[i] === '<') {
        children.push(readElement())
      } else {
        const start = i
        const next = src.indexOf('<', i)
        const end = next < 0 ? len : next
        const text = readEntityText(src.slice(start, end))
        if (text !== '') children.push({ kind: 'text', text })
        i = end
      }
    }
  }

  const topNodes = []
  let root = null
  while (i < len) {
    skipWhitespace()
    if (i >= len) break
    if (src.startsWith('<!--', i)) topNodes.push(readCommentNode())
    else if (src.startsWith('<?', i)) skipProcessingInstruction()
    else if (src.startsWith('<!', i)) skipDeclaration()
    else if (src[i] === '<') {
      if (root) fail('存在多个根元素，mxml 只能有一个 <xml> 根元素。')
      root = readElement()
    } else {
      fail('根元素前出现了无法解析的文本。')
    }
  }
  if (!root) fail('没有找到 <xml> 根元素。', 0)
  if (root.tag !== 'xml') fail(`根元素应为 <xml>，但实际是 <${root.tag}>。`, 0)
  return { topNodes, root, bom: source.charCodeAt(0) === 0xfeff }
}

/* ── generic nodes (for extras/comments) ─────────────────────────────── */

function toGeneric(node) {
  if (node.kind === 'text') return { kind: 'text', text: node.text }
  if (node.kind === 'comment') return { kind: 'comment', text: node.text }
  return {
    kind: 'element',
    tag: node.tag,
    attrs: { ...node.attrs },
    children: node.children.map(toGeneric).filter(child => !(child.kind === 'text' && child.text.trim() === '')),
  }
}

/* ── model conversion ─────────────────────────────────────────────────── */

function textOf(node) {
  let out = ''
  for (const child of node.children) {
    if (child.kind === 'text') out += child.text
    else if (child.kind === 'element') out += textOf(child)
  }
  return out
}

function isElement(node, tag) {
  return node && node.kind !== 'comment' && node.kind !== 'text' && node.tag === tag
}

function firstElement(node) {
  return node.children.find(child => child.kind !== 'text' && child.kind !== 'comment') ?? null
}

function attrsWithout(attrs, names) {
  const result = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (!names.includes(key)) result[key] = value
  }
  return result
}

function blockFromElement(node, ctx) {
  if (!node || node.kind === 'text' || node.kind === 'comment' || (node.tag !== 'block' && node.tag !== 'shadow')) {
    throw new MxmlError('expected <block>', 0, '')
  }
  const type = node.attrs.type
  if (typeof type !== 'string' || type === '') {
    throw new MxmlError('发现一个没有 type 属性的 <block>。', 0, '')
  }
  let id = node.attrs.id
  if (typeof id !== 'string' || id === '') id = newId('b')
  while (ctx.usedIds.has(id)) id = newId('b')
  ctx.usedIds.add(id)

  const block = {
    id,
    type,
    fields: [],
    values: {},
    statements: {},
    mutation: null,
    extras: [],
  }
  if (node.attrs.x !== undefined) block.x = node.attrs.x
  if (node.attrs.y !== undefined) block.y = node.attrs.y
  const extraAttrs = attrsWithout(node.attrs, ['type', 'id', 'x', 'y'])
  if (Object.keys(extraAttrs).length > 0) block.extraAttrs = extraAttrs

  for (const child of node.children) {
    if (child.kind === 'text') continue
    if (child.kind === 'comment') {
      block.extras.push(toGeneric(child))
      continue
    }
    if (child.tag === 'field') {
      const name = child.attrs.name ?? ''
      const attrs = attrsWithout(child.attrs, ['name'])
      const field = { name, value: textOf(child) }
      if (Object.keys(attrs).length > 0) field.attrs = attrs
      block.fields.push(field)
      continue
    }
    if (child.tag === 'value') {
      const name = child.attrs.name ?? ''
      const value = {}
      for (const grand of child.children) {
        if (grand.kind === 'text') continue
        if (grand.kind === 'comment') {
          (value.extras ??= []).push(toGeneric(grand))
        } else if (grand.tag === 'block') {
          if (value.block) (value.extras ??= []).push(toGeneric(grand))
          else value.block = blockFromElement(grand, ctx)
        } else if (grand.tag === 'shadow') {
          if (value.shadow) (value.extras ??= []).push(toGeneric(grand))
          else value.shadow = blockFromElement(grand, ctx)
        } else {
          (value.extras ??= []).push(toGeneric(grand))
        }
      }
      block.values[name] = value
      continue
    }
    if (child.tag === 'statement') {
      const name = child.attrs.name ?? ''
      const first = firstElement(child)
      block.statements[name] = first && first.tag === 'block' ? readChainFromElement(first, ctx) : []
      continue
    }
    if (child.tag === 'next') {
      // The chain conversion consumes <next>; a block never owns it directly.
      continue
    }
    if (child.tag === 'mutation') {
      block.mutation = {
        attrs: { ...child.attrs },
        children: child.children.map(toGeneric).filter(g => !(g.kind === 'text' && g.text.trim() === '')),
      }
      continue
    }
    block.extras.push(toGeneric(child))
  }
  return block
}

function readChainFromElement(firstNode, ctx) {
  const chain = []
  let node = firstNode
  while (node) {
    if (!isElement(node, 'block')) break
    chain.push(blockFromElement(node, ctx))
    const next = node.children.find(child => isElement(child, 'next'))
    node = next ? firstElement(next) : null
  }
  return chain
}

function variablesFromRoot(root, ctx) {
  const variablesNode = root.children.find(child => isElement(child, 'variables'))
  if (!variablesNode) return { variables: [], hadVariables: false }
  const variables = []
  for (const child of variablesNode.children) {
    if (!isElement(child, 'variable')) continue
    let id = child.attrs.id
    if (typeof id !== 'string' || id === '') id = newId('v')
    while (ctx.usedIds.has(id)) id = newId('v')
    ctx.usedIds.add(id)
    const attrs = attrsWithout(child.attrs, ['id'])
    variables.push({ id, name: textOf(child), ...(Object.keys(attrs).length ? { attrs } : {}) })
  }
  return { variables, hadVariables: true }
}

function detectEol(source) {
  return source.includes('\r\n') ? '\r\n' : '\n'
}

/**
 * Parse an mxml document.  Never throws for malformed user input: returns
 * `{ok:false, error}` with a Chinese description and line/column.
 */
export function parseMxml(source) {
  if (typeof source !== 'string') {
    return { ok: false, error: { message: '文件内容不是文本。', detail: 'invalid source type' } }
  }
  try {
    const bom = source.charCodeAt(0) === 0xfeff
    const text = bom ? source.slice(1) : source
    if (text.length > MAX_XML_CHARS) {
      return { ok: false, error: { message: `文件超过 ${Math.round(MAX_XML_CHARS / 1024)} KiB，暂不支持在编辑器中打开。`, detail: 'too large' } }
    }
    const { topNodes, root } = readXmlDocument(text)
    const ctx = { usedIds: new Set() }
    const variablesInfo = variablesFromRoot(root, ctx)

    // Register variable ids before block fields so generated ids never clash.
    const chains = []
    const rootExtras = []
    for (const child of root.children) {
      if (child.kind === 'text') continue
      if (child.kind === 'comment') {
        rootExtras.push(toGeneric(child))
        continue
      }
      if (child.tag === 'variables') {
        for (const v of variablesInfo.variables) ctx.usedIds.add(v.id)
        continue
      }
      if (child.tag === 'block') {
        chains.push(readChainFromElement(child, ctx))
        continue
      }
      rootExtras.push(toGeneric(child))
    }
    // Variables may have come after blocks in unusual files; make sure their ids
    // are still represented as used for later newId checks (ctx is per-parse).
    const typeComment = topNodes.find(node => node.kind === 'comment' && /^\s*mPythonType\s*:\s*\d+\s*$/.test(node.text))
    const mPythonType = typeComment ? String(typeComment.text.match(/\d+/)?.[0] ?? '0') : null
    const program = {
      meta: {
        mPythonType,
        hasTypeComment: Boolean(typeComment),
        eol: detectEol(source),
        bom,
      },
      xmlns: root.attrs.xmlns ?? BLOCKLY_XMLNS,
      ...(Object.keys(attrsWithout(root.attrs, ['xmlns'])).length > 0
        ? { rootExtraAttrs: attrsWithout(root.attrs, ['xmlns']) }
        : {}),
      variables: variablesInfo.variables,
      hadVariables: variablesInfo.hadVariables,
      chains,
      rootExtras,
    }
    return { ok: true, program }
  } catch (error) {
    if (error instanceof MxmlError) {
      return { ok: false, error: { message: error.message, detail: error.detail, line: error.line, column: error.column } }
    }
    return { ok: false, error: { message: `解析 XML 时出错：${error instanceof Error ? error.message : String(error)}` } }
  }
}

export const MAX_XML_CHARS = 2 * 1024 * 1024

/* ── serialization ────────────────────────────────────────────────────── */

function attrEntries(attrs, leading = []) {
  const pairs = [...leading]
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (leading.some(([name]) => name === key)) continue
    pairs.push([key, value])
  }
  return pairs
}

function attrText(pairs) {
  return pairs.map(([key, value]) => ` ${key}="${escapeXmlAttr(value)}"`).join('')
}

function inlineGeneric(node) {
  if (node.kind === 'text') return escapeXmlText(node.text)
  if (node.kind === 'comment') {
    return `<!--${sanitizeXmlChars(node.text).replace(/--/g, '- -').replace(/-$/, '- ')}-->`
  }
  const inner = (node.children ?? []).map(inlineGeneric).join('')
  return `<${node.tag}${attrText(Object.entries(node.attrs ?? {}))}>${inner}</${node.tag}>`
}

function addBlockLines(lines, block, depth, nextBlocks = [], tag = 'block') {
  const indent = '  '.repeat(depth)
  const innerIndent = '  '.repeat(depth + 1)
  const pairs = [['type', block.type], ['id', block.id]]
  if (block.x !== undefined && block.x !== null && block.x !== '') pairs.push(['x', block.x])
  if (block.y !== undefined && block.y !== null && block.y !== '') pairs.push(['y', block.y])
  for (const [key, value] of Object.entries(block.extraAttrs ?? {})) pairs.push([key, value])

  const body = []
  if (block.mutation) {
    const attrs = Object.entries(block.mutation.attrs ?? {})
    const children = block.mutation.children ?? []
    if (children.length === 0) {
      body.push(`${innerIndent}<mutation${attrText(attrs)}></mutation>`)
    } else {
      body.push(`${innerIndent}<mutation${attrText(attrs)}>`)
      for (const child of children) body.push(`${innerIndent}  ${inlineGeneric(child)}`)
      body.push(`${innerIndent}</mutation>`)
    }
  }
  for (const field of block.fields) {
    const extra = field.attrs ?? {}
    const fieldAttrs = attrEntries(extra, [['name', field.name]])
    body.push(`${innerIndent}<field${attrText(fieldAttrs)}>${escapeXmlText(field.value)}</field>`)
  }
  for (const extra of block.extras ?? []) {
    body.push(`${innerIndent}${inlineGeneric(extra)}`)
  }
  for (const [name, value] of Object.entries(block.values ?? {})) {
    body.push(`${innerIndent}<value${attrText([['name', name]])}>`)
    if (value.shadow) addBlockLines(body, value.shadow, depth + 2, [], 'shadow')
    if (value.block) addBlockLines(body, value.block, depth + 2, [])
    for (const extra of value.extras ?? []) body.push(`${'  '.repeat(depth + 2)}${inlineGeneric(extra)}`)
    body.push(`${innerIndent}</value>`)
  }
  for (const [name, sequence] of Object.entries(block.statements ?? {})) {
    if (!sequence || sequence.length === 0) continue
    body.push(`${innerIndent}<statement${attrText([['name', name]])}>`)
    addBlockLines(body, sequence[0], depth + 2, sequence.slice(1))
    body.push(`${innerIndent}</statement>`)
  }
  if (nextBlocks.length > 0) {
    body.push(`${innerIndent}<next>`)
    addBlockLines(body, nextBlocks[0], depth + 2, nextBlocks.slice(1))
    body.push(`${innerIndent}</next>`)
  }

  if (body.length === 0) {
    lines.push(`${indent}<${tag}${attrText(pairs)}></${tag}>`)
  } else {
    lines.push(`${indent}<${tag}${attrText(pairs)}>`)
    lines.push(...body)
    lines.push(`${indent}</${tag}>`)
  }
}

/** Serialize the model to the exact Blockly XML dialect mPython reads. */
export function serializeProgram(program) {
  const meta = program.meta ?? {}
  const eol = meta.eol === '\r\n' ? '\r\n' : '\n'
  const lines = []
  if (meta.hasTypeComment !== false) lines.push(`<!--mPythonType:${meta.mPythonType ?? '0'}-->`)
  const rootAttrs = attrEntries(program.rootExtraAttrs ?? {}, [['xmlns', program.xmlns ?? BLOCKLY_XMLNS]])
  lines.push(`<xml${attrText(rootAttrs)}>`)

  if (program.variables?.length > 0 || program.hadVariables) {
    lines.push('  <variables>')
    for (const variable of program.variables ?? []) {
      const attrs = attrText([['id', variable.id], ...Object.entries(variable.attrs ?? {})])
      lines.push(`    <variable${attrs}>${escapeXmlText(variable.name)}</variable>`)
    }
    lines.push('  </variables>')
  }
  for (const chain of program.chains ?? []) {
    if (chain.length === 0) continue
    addBlockLines(lines, chain[0], 1, chain.slice(1))
  }
  for (const extra of program.rootExtras ?? []) {
    lines.push(`  ${inlineGeneric(extra)}`)
  }
  lines.push('</xml>')
  const body = (meta.bom ? '\uFEFF' : '') + lines.join(eol) + eol
  return body
}

/* ── convenience model builders ───────────────────────────────────────── */

export function blankProgram({ withMain = true } = {}) {
  return {
    meta: { mPythonType: '0', hasTypeComment: true, eol: '\r\n', bom: false },
    xmlns: BLOCKLY_XMLNS,
    variables: [],
    hadVariables: false,
    chains: withMain ? [[{
      id: newId('b'), type: 'mpython_main', fields: [], values: {}, statements: {}, mutation: null, extras: [], x: '40', y: '40',
    }]] : [],
    rootExtras: [],
  }
}

export function cloneProgram(program) {
  return JSON.parse(JSON.stringify(program))
}

/* ── locating blocks ──────────────────────────────────────────────────── */

/**
 * Walk every block.  `place` is `{sequence, index, kind:'chain', chainIndex}`
 * for statement/top-level blocks, or `{sequence:null, input:{ownerId,inputName,kind}}`
 * for expression/shadow blocks.  The callback runs depth-first and may stop by
 * returning false.
 */
export function walkBlocks(program, visit, place = null) {
  function visitSequence(sequence, info) {
    if (!Array.isArray(sequence)) return true
    for (let index = 0; index < sequence.length; index += 1) {
      if (visitBlock(sequence[index], { ...info, sequence, index }) === false) return false
    }
    return true
  }
  function visitBlock(block, location) {
    if (visit(block, location) === false) return false
    for (const [inputName, value] of Object.entries(block.values ?? {})) {
      for (const kind of ['shadow', 'block']) {
        const child = value[kind]
        if (child && visitBlock(child, { sequence: null, input: { ownerId: block.id, inputName, kind } }) === false) return false
      }
    }
    for (const [slot, sequence] of Object.entries(block.statements ?? {})) {
      if (visitSequence(sequence, { kind: 'statement', ownerId: block.id, slot }) === false) return false
    }
    return true
  }
  for (let chainIndex = 0; chainIndex < (program.chains ?? []).length; chainIndex += 1) {
    if (visitSequence(program.chains[chainIndex], { kind: 'chain', chainIndex }) === false) break
  }
  return program
}

/** Find a block and its location.  Returns null when the id is unknown. */
export function locateBlock(program, blockId) {
  let found = null
  walkBlocks(program, (block, place) => {
    if (block.id !== blockId) return true
    found = { block, place }
    return false
  })
  return found
}

export function findBlock(program, blockId) {
  return locateBlock(program, blockId)?.block ?? null
}

export function listBlockTypes(program) {
  const counts = new Map()
  walkBlocks(program, block => {
    counts.set(block.type, (counts.get(block.type) ?? 0) + 1)
  })
  return counts
}

export function countBlocks(program) {
  let count = 0
  walkBlocks(program, () => { count += 1 })
  return count
}

export function fieldOf(block, name) {
  return block.fields?.find(field => field.name === name)?.value
}

export function setFieldInPlace(block, name, value, attrs = undefined) {
  const existing = block.fields?.find(field => field.name === name)
  if (existing) {
    existing.value = String(value ?? '')
    if (attrs) existing.attrs = { ...(existing.attrs ?? {}), ...attrs }
    return true
  }
  const field = { name, value: String(value ?? '') }
  if (attrs) field.attrs = { ...attrs }
  block.fields.push(field)
  return true
}

/**
 * Change a field on a block.  Returns a new program object (or the same object
 * when nothing changed).
 */
export function updateField(program, blockId, fieldName, value) {
  const found = locateBlock(program, blockId)
  if (!found) return program
  if (fieldOf(found.block, fieldName) === String(value ?? '')) return program
  const next = cloneProgram(program)
  const target = locateBlock(next, blockId)?.block
  if (!target) return program
  setFieldInPlace(target, fieldName, value)
  return next
}

/** Replace the real block inside a value input while keeping its shadow. */
export function setValueBlock(program, ownerId, inputName, block) {
  const next = cloneProgram(program)
  const owner = locateBlock(next, ownerId)?.block
  if (!owner) return program
  const value = owner.values[inputName] ?? (owner.values[inputName] = {})
  if (block) value.block = block
  else delete value.block
  return next
}

/* ── structural edits ─────────────────────────────────────────────────── */

export function addToSequenceInPlace(sequence, block, index = sequence.length) {
  sequence.splice(Math.max(0, Math.min(index, sequence.length)), 0, block)
}

function sequenceForTarget(program, target) {
  if (!target) return null
  if (target.kind === 'chain') {
    if (!program.chains[target.chainIndex]) return null
    return { sequence: program.chains[target.chainIndex], info: { kind: 'chain', chainIndex: target.chainIndex } }
  }
  if (target.kind === 'statement') {
    const owner = locateBlock(program, target.ownerId)?.block
    if (!owner) return null
    const sequence = owner.statements[target.slot] ?? (owner.statements[target.slot] = [])
    return { sequence, info: { kind: 'statement', ownerId: target.ownerId, slot: target.slot } }
  }
  return null
}

export function targetIntoSequence(program, target, block) {
  const next = cloneProgram(program)
  let found = sequenceForTarget(next, target)
  if (!found) return null
  addToSequenceInPlace(found.sequence, block)
  return next
}

/** Insert `block` at the end of a target sequence, cloning the program. */
export function appendToTarget(program, target, block) {
  return targetIntoSequence(program, target, block)
}

export function shiftBlock(program, blockId, delta) {
  const located = locateBlock(program, blockId)
  if (!located?.place?.sequence) return program
  const { sequence, index } = located.place
  const nextIndex = index + delta
  if (nextIndex < 0 || nextIndex >= sequence.length) return program
  const next = cloneProgram(program)
  const found = locateBlock(next, blockId)
  const targetSequence = found.place.sequence
  const [item] = targetSequence.splice(found.place.index, 1)
  targetSequence.splice(nextIndex, 0, item)
  return next
}

/** Recursively clone a block and assign fresh ids to every block/shadow node. */
export function cloneBlockWithFreshIds(block) {
  const copy = JSON.parse(JSON.stringify(block))
  function refresh(node) {
    node.id = newId('b')
    for (const value of Object.values(node.values ?? {})) {
      if (value.block) refresh(value.block)
      if (value.shadow) refresh(value.shadow)
    }
    for (const sequence of Object.values(node.statements ?? {})) {
      for (const child of sequence ?? []) refresh(child)
    }
  }
  refresh(copy)
  delete copy.x
  delete copy.y
  return copy
}

export function duplicateBlock(program, blockId) {
  const located = locateBlock(program, blockId)
  if (!located?.place?.sequence) return { program, newId: null }
  const next = cloneProgram(program)
  const fresh = locateBlock(next, blockId)
  const copy = cloneBlockWithFreshIds(fresh.block)
  fresh.place.sequence.splice(fresh.place.index + 1, 0, copy)
  return { program: next, newId: copy.id }
}

/** Remove a block.  Expression blocks disappear from their value slot; the
 * shadow remains visible.  Statement blocks are removed from their chain. */
export function removeBlock(program, blockId) {
  const located = locateBlock(program, blockId)
  if (!located) return { program, removed: false }
  const next = cloneProgram(program)
  const target = locateBlock(next, blockId)
  if (target.place.sequence) {
    target.place.sequence.splice(target.place.index, 1)
    return { program: next, removed: true }
  }
  if (target.place.input?.kind === 'block') {
    const owner = locateBlock(next, target.place.input.ownerId)?.block
    if (owner) {
      delete owner.values[target.place.input.inputName].block
      return { program: next, removed: true }
    }
  }
  return { program, removed: false }
}

/** Flatten the model into a plain list of expression block types per input. */
export function inputBlockType(program, ownerId, inputName) {
  const owner = locateBlock(program, ownerId)?.block
  if (!owner) return null
  const value = owner.values?.[inputName]
  return value?.block?.type ?? value?.shadow?.type ?? null
}

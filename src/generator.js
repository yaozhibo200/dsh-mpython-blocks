/**
 * MicroPython preview for mxml projects.
 *
 * This mirrors the rules in the installed mPython 0.8.8 bundle (classic
 * `mPython` master control).  It is a read-only convenience preview, not a
 * replacement for mPython's own generator: unknown blocks are called out, and
 * board-specific variants can differ.  The sample `从网络同步时间` is fully
 * covered and is checked against these rules in the tests.
 */

import { fieldOf } from './mxml.js'
import { getIfBranches } from './model.js'
import { DFR_GENERATION, dfrRenderBlock } from './dfrobot-extension.js'

const PREC = {
  ATOMIC: 0,
  CALL: 1,
  UNARY: 2,
  POWER: 3,
  MULTIPLICATIVE: 4,
  ADDITIVE: 5,
  RELATIONAL: 6,
  NOT: 7,
  AND: 8,
  OR: 9,
}

const PY_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for',
  'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not',
  'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
])

function pythonName(raw) {
  let value = String(raw ?? '').trim()
  if (value === '') return 'v'
  if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(value)) {
    value = value.replace(/[^\p{L}\p{N}_]/gu, '_')
    if (!/^[\p{L}_]/u.test(value)) value = `v_${value}`
  }
  if (PY_KEYWORDS.has(value)) value = `v_${value}`
  return value
}

function quotePython(value) {
  // Escape newlines as \n / \r: a backslash followed by a real newline inside
  // a Python string literal is a line continuation and would silently drop
  // the newline (and a raw CR would break the literal).
  let text = String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
  let quote = "'"
  if (text.includes("'")) {
    if (!text.includes('"')) quote = '"'
    else text = text.replace(/'/g, "\\'")
  }
  return `${quote}${text}${quote}`
}

function indentLines(text, spaces) {
  if (!text) return ''
  const pad = ' '.repeat(spaces)
  return text.split('\n').map(line => (line === '' ? line : pad + line)).join('\n')
}

class PreviewGenerator {
  constructor(program) {
    this.program = program
    this.definitions = new Map()
    this.functions = new Map()
    this.unsupported = new Map()
    this.usedNames = new Set()
  }

  addDef(name, value) {
    this.definitions.set(name, value)
  }

  warn(type) {
    this.unsupported.set(type, (this.unsupported.get(type) ?? 0) + 1)
  }

  field(block, name, fallback = '') {
    return fieldOf(block, name) ?? fallback
  }

  activeInput(block, name) {
    const value = block.values?.[name]
    if (!value) return null
    return value.block ?? value.shadow ?? null
  }

  value(block, name) {
    const child = this.activeInput(block, name)
    if (!child) return null
    return this.expression(child)
  }

  valueCode(block, name) {
    return this.value(block, name)?.code ?? ''
  }

  body(block, slot, depth) {
    return this.sequence(block.statements?.[slot], depth)
  }

  sequence(blocks, depth) {
    if (!blocks || blocks.length === 0) return ''
    let out = ''
    for (const block of blocks) out += this.statement(block, depth)
    return out
  }

  bodyOrPass(block, slot, depth) {
    const body = this.body(block, slot, depth + 1)
    if (body.trim() === '') return `${'    '.repeat(depth + 1)}pass\n`
    return body
  }

  statement(block, depth) {
    const pad = '    '.repeat(depth)
    const handler = STATEMENT_HANDLERS[block.type]
    if (!handler) {
      if (block.type === 'mpython_main') return ''
      this.warn(block.type)
      return `${pad}# 未适配积木：${block.type}\n`
    }
    const text = handler.call(this, block, depth)
    return text
  }

  expression(block) {
    const handler = EXPRESSION_HANDLERS[block.type]
    if (!handler) {
      this.warn(block.type)
      return { code: 'None', prec: PREC.ATOMIC }
    }
    return handler.call(this, block)
  }

  finish(body) {
    // The effective mPython 0.8.8 generator (verified against its own output
    // for the bundled `从网络同步时间` example) joins every definition in
    // insertion order with one blank line, rather than grouping all imports
    // first.  That is why `import time` appears after the RTCdate helper.
    const all = [...this.definitions.values(), ...this.functions.values()]
    let prefix = all.join('\n\n').replace(/\n\n+/g, '\n\n')
    if (prefix !== '') prefix = prefix.replace(/\n*$/, '\n')
    let code = `${prefix}${body}`
    code = code.replace(/\n{3,}/g, '\n\n').replace(/[ \t]+\n/g, '\n').replace(/\n*$/, '\n')
    return code
  }
}

/* ── statements ───────────────────────────────────────────────────────── */

const STATEMENT_HANDLERS = {
  mpython_main() {
    return ''
  },
  mpython_init_wifi(block) {
    this.addDef('import_mpython', 'from mpython import *')
    this.addDef('import_network', 'import network')
    const ssid = this.valueCode(block, 'ssid')
    const password = this.valueCode(block, 'password')
    this.addDef('wifi_define', 'my_wifi = wifi()')
    this.addDef('my_wifi', `my_wifi.connectWiFi(${ssid}, ${password})\n`)
    return ''
  },
  mpython_ntptime_settime(block, depth) {
    this.addDef('import_ntptime', 'import ntptime')
    const timezone = this.field(block, 'timezone', '8')
    const server = this.field(block, 'server', 'time.windows.com')
    return `${'    '.repeat(depth)}ntptime.settime(${timezone}, ${JSON.stringify(server)})\n`
  },
  mpython3_ntptime_settime(block, depth) {
    this.addDef('import_ntptime', 'import ntptime')
    const timezone = this.field(block, 'timezone', '8')
    const server = this.valueCode(block, 'server') || '""'
    return `${'    '.repeat(depth)}ntptime.settime(${timezone}, ${server})\n`
  },
  mpython_display_fill(block, depth) {
    this.addDef('import_mpython', 'from mpython import *')
    let fill = this.field(block, 'display_fill', 'fill(0)')
    if (!['fill(0)', 'fill(1)', 'invert(0)', 'invert(1)'].includes(fill)) fill = 'fill(0)'
    return `${'    '.repeat(depth)}oled.${fill}\n`
  },
  mpython_display_Show(_block, depth) {
    this.addDef('import_mpython', 'from mpython import *')
    return `${'    '.repeat(depth)}oled.show()\n`
  },
  mpython_display_DispChar_5lines(block, depth) {
    void depth
    this.addDef('import_mpython', 'from mpython import *')
    let line = this.valueCode(block, 'DispChar_5lines')
    if (Number.isNaN(Number(line))) line = `(${line}-1)*16`
    else if (Number(line) % 16 !== 0) line = String(16 * (parseInt(line, 10) - 1))
    const message = this.valueCode(block, 'message')
    const mode = this.field(block, 'TEXTMODE', '1')
    const autoreturn = this.field(block, 'AUTORETURN', 'False')
    const wrap = autoreturn === 'True' ? ', True' : ''
    return `${'    '.repeat(depth)}oled.DispChar(str(${message}), 0, ${line}, ${mode}${wrap})\n`
  },
  controls_if(block, depth) {
    const info = getIfBranches(block)
    let out = ''
    for (const branch of info.branches) {
      const condition = this.valueCode(block, branch.conditionKey) || 'False'
      out += `${'    '.repeat(depth)}${branch.index === 0 ? 'if' : 'elif'} ${condition}:\n`
      out += this.bodyOrPass(block, branch.slot, depth)
    }
    if (info.hasElse) {
      out += `${'    '.repeat(depth)}else:\n`
      out += this.bodyOrPass(block, 'ELSE', depth)
    }
    return out
  },
  controls_repeat_forever(block, depth) {
    return `${'    '.repeat(depth)}while True:\n${this.bodyOrPass(block, 'DO', depth)}`
  },
  controls_repeat_ext(block, depth) {
    let times = this.valueCode(block, 'TIMES') || '0'
    if (/^-?\d+$/.test(times.trim())) times = String(parseInt(times, 10))
    else times = `int(${times})`
    let counter = 'count'
    let suffix = 2
    while (this.usedNames.has(counter)) { counter = `count${suffix}`; suffix += 1 }
    this.usedNames.add(counter)
    return `${'    '.repeat(depth)}for ${counter} in range(${times}):\n${this.bodyOrPass(block, 'DO', depth)}`
  },
  mpython_sleep_ms(block, depth) {
    this.addDef('import_time', 'import time')
    const duration = this.valueCode(block, 'duration')
    const unit = this.field(block, 'ms_us', 's')
    if (unit === 'ms' || unit === 'us') return `${'    '.repeat(depth)}time.sleep_${unit}(${duration})\n`
    if (unit === 's') return `${'    '.repeat(depth)}time.sleep(${duration})\n`
    return ''
  },
  text_print(block, depth) {
    const value = this.valueCode(block, 'TEXT') || "''"
    return `${'    '.repeat(depth)}print(${value})\n`
  },
  variables_set(block, depth) {
    const value = this.valueCode(block, 'VALUE')
    const name = pythonName(this.field(block, 'VAR'))
    return value === '' ? '' : `${'    '.repeat(depth)}${name} = ${value}\n`
  },
  math_change(block, depth) {
    const name = pythonName(this.field(block, 'VAR'))
    const delta = this.valueCode(block, 'DELTA') || '0'
    return `${'    '.repeat(depth)}${name} = ${name} + ${delta}\n`
  },

}

/* ── expressions ──────────────────────────────────────────────────────── */

function asOperand(child, context) {
  if (!child) return ''
  if (child.prec > context) return `(${child.code})`
  return child.code
}

const ARITHMETIC = {
  ADD: { op: ' + ', prec: PREC.ADDITIVE },
  MINUS: { op: ' - ', prec: PREC.ADDITIVE },
  MULTIPLY: { op: ' * ', prec: PREC.MULTIPLICATIVE },
  DIVIDE: { op: ' / ', prec: PREC.MULTIPLICATIVE },
  POWER: { op: ' ** ', prec: PREC.POWER },
}

const COMPARE = { EQ: '==', NEQ: '!=', LT: '<', LTE: '<=', GT: '>', GTE: '>=' }

function renderRtcDateDefinition() {
  return [
    'def RTCdate(flag):',
    '   rtc = RTC()',
    '   dt = rtc.datetime()',
    '   date_str = "{}年{}月{}日".format(dt[0], dt[1], dt[2])',
    '   time_str = "{}时:{}分:{}秒".format(dt[4], dt[5], dt[6])',
    '   if flag == 0:',
    '       return date_str',
    '   else:',
    '       return time_str',
    '',
  ].join('\n')
}

const EXPRESSION_HANDLERS = {
  text(block) {
    return { code: quotePython(this.field(block, 'TEXT')), prec: PREC.ATOMIC }
  },
  math_number(block) {
    const number = Number(this.field(block, 'NUM', '0'))
    if (!Number.isFinite(number)) return { code: '0', prec: PREC.ATOMIC }
    return { code: String(number), prec: number < 0 ? PREC.UNARY : PREC.ATOMIC }
  },
  math_arithmetic(block) {
    const info = ARITHMETIC[this.field(block, 'OP', 'ADD')] ?? ARITHMETIC.ADD
    const a = asOperand(this.value(block, 'A'), info.prec) || '0'
    const rightContext = ['MINUS', 'DIVIDE', 'POWER'].includes(this.field(block, 'OP')) ? info.prec - 1 : info.prec
    const b = asOperand(this.value(block, 'B'), rightContext) || '0'
    return { code: `${a}${info.op}${b}`, prec: info.prec }
  },
  logic_compare(block) {
    const op = COMPARE[this.field(block, 'OP', 'EQ')] ?? '=='
    const a = asOperand(this.value(block, 'A'), PREC.RELATIONAL) || '0'
    const b = asOperand(this.value(block, 'B'), PREC.RELATIONAL) || '0'
    return { code: `${a} ${op} ${b}`, prec: PREC.RELATIONAL }
  },
  logic_operation(block) {
    const op = this.field(block, 'OP', 'AND') === 'AND' ? 'and' : 'or'
    const context = op === 'and' ? PREC.AND : PREC.OR
    let a = asOperand(this.value(block, 'A'), context)
    let b = asOperand(this.value(block, 'B'), context)
    if (!a && !b) return { code: 'False', prec: PREC.ATOMIC }
    const fallback = op === 'and' ? 'True' : 'False'
    if (!a) a = fallback
    if (!b) b = fallback
    return { code: `${a} ${op} ${b}`, prec: context }
  },
  logic_boolean(block) {
    return { code: this.field(block, 'BOOL', 'TRUE') === 'TRUE' ? 'True' : 'False', prec: PREC.ATOMIC }
  },
  logic_negate(block) {
    const child = this.value(block, 'BOOL')
    const value = child ? asOperand(child, PREC.NOT) : 'True'
    return { code: `not ${value}`, prec: PREC.NOT }
  },
  variables_get(block) {
    return { code: pythonName(this.field(block, 'VAR')), prec: PREC.ATOMIC }
  },
  mpython_wifi_isconnected() {
    this.addDef('import_mpython', 'from mpython import *')
    this.addDef('import_network', 'import network')
    return { code: 'my_wifi.sta.isconnected()', prec: PREC.ATOMIC }
  },
  mpython_wifi_get_date() {
    this.addDef('import_mpython', 'from mpython import *')
    this.addDef('from_machine_import_RTC', 'from machine import RTC')
    this.addDef('RTC_date', renderRtcDateDefinition())
    return { code: 'RTCdate(0)', prec: PREC.ATOMIC }
  },
  mpython_wifi_get_time() {
    this.addDef('import_mpython', 'from mpython import *')
    this.addDef('from_machine_import_RTC', 'from machine import RTC')
    this.addDef('RTC_date', renderRtcDateDefinition())
    return { code: 'RTCdate(1)', prec: PREC.ATOMIC }
  },
  mpython_4_lines(block) {
    return { code: String(this.field(block, 'mpython_4_lines', '1')), prec: PREC.ATOMIC }
  },
  mpython_ntp_server(block) {
    return { code: this.field(block, 'SERVER', '"time.windows.com"'), prec: PREC.ATOMIC }
  },
}

/* ── DFRobot catalogue handlers (one extension per device) ──────────── */

for (const record of DFR_GENERATION) {
  const addDefs = generator => { for (const [key, code] of record.defs) generator.addDef(key, code) }
  const render = (generator, block) => dfrRenderBlock(
    record.spec,
    name => generator.field(block, name),
    name => generator.valueCode(block, name),
  )
  if (record.role === 'statement') {
    STATEMENT_HANDLERS[record.type] = function (block, depth) {
      addDefs(this)
      return indentLines(render(this, block), depth * 4)
    }
  } else {
    EXPRESSION_HANDLERS[record.type] = function (block) {
      addDefs(this)
      return { code: render(this, block), prec: PREC.ATOMIC }
    }
  }
}

/* ── public entry ─────────────────────────────────────────────────────── */

/**
 * @param program - parsed mxml model
 * @returns `{ code, ok, warnings: [{ type, count }] }`; `ok` is false when an
 *          unsupported block prevented a complete preview.
 */
export function generateCode(program) {
  const generator = new PreviewGenerator(program)
  // Reserve names of variables the user declared so `for count` stays distinct.
  for (const variable of program.variables ?? []) generator.usedNames.add(pythonName(variable.name))
  let body = ''
  for (const chain of program.chains ?? []) {
    for (const block of chain) {
      if (block.type === 'mpython_main') continue
      body += generator.statement(block, 0)
    }
  }
  const code = generator.finish(body)
  return {
    code,
    ok: generator.unsupported.size === 0,
    warnings: [...generator.unsupported].map(([type, count]) => ({ type, count })),
  }
}

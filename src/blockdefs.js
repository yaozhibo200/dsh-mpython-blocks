/**
 * Block vocabulary used by the mxml editor.
 *
 * The type names, field names, input names and field values in this file are
 * the ones mPython 0.8.8 actually reads and writes inside `.mxml` files.  The
 * labels and option captions come from mPython's own Chinese locale where it
 * has one.  Blocks outside this catalogue are still parsed, displayed and
 * preserved by the generic renderer; this catalogue only adds richer forms.
 *
 * `fields` / `inputs` / `slots` describe the order used for new blocks.  The
 * existing XML remains the source of truth for which fields and inputs a
 * particular block has.
 */

import { newId } from './mxml.js'
import { DFR_BLOCK_DEFS, DFR_CATEGORIES, DFR_NUMBER_TYPES } from './dfrobot-extension.js'

export const CATEGORIES = [
  { id: 'wifi', label: '网络与时间', color: '#0e7490' },
  { id: 'display', label: 'OLED 显示', color: '#15803d' },
  { id: 'control', label: '控制', color: '#7c3aed' },
  { id: 'text', label: '文本', color: '#c2410c' },
  { id: 'math', label: '数字与运算', color: '#b45309' },
  { id: 'logic', label: '逻辑', color: '#be185d' },
  { id: 'variable', label: '变量', color: '#b91c1c' },
  ...DFR_CATEGORIES,
]

export const CATEGORY_META = Object.fromEntries(CATEGORIES.map(item => [item.id, item]))

/** DFRobot readings/measurements are numeric expressions (one extension per device). */
export const DFROBOT_NUMBER_TYPES = [...DFR_NUMBER_TYPES]

/** Types that produce a literal or a simple user-editable value. */
export const NUMBER_TYPES = ['math_number', 'math_arithmetic', 'mpython_4_lines', ...DFROBOT_NUMBER_TYPES]
export const BOOLEAN_TYPES = ['logic_boolean', 'logic_compare', 'logic_operation', 'logic_negate', 'mpython_wifi_isconnected']
export const TEXT_TYPES = ['text', 'mpython_wifi_get_date', 'mpython_wifi_get_time', 'variables_get']
export const ANY_TYPES = [
  'text', 'math_number', 'variables_get', 'mpython_wifi_get_date', 'mpython_wifi_get_time',
  'mpython_4_lines', 'math_arithmetic', 'logic_compare', 'logic_boolean', 'logic_operation',
  'logic_negate', 'mpython_wifi_isconnected', ...DFROBOT_NUMBER_TYPES,
]

const textShadow = (value = '') => ({ type: 'text', as: 'shadow', fields: { TEXT: value } })
const numberShadow = (value = '0') => ({ type: 'math_number', as: 'shadow', fields: { NUM: value } })
const lineShadow = (value = '1') => ({ type: 'mpython_4_lines', as: 'shadow', fields: { mpython_4_lines: value } })
const boolShadow = (value = 'TRUE') => ({ type: 'logic_boolean', as: 'shadow', fields: { BOOL: value } })

export const TIMEZONES = Array.from({ length: 25 }, (_, index) => {
  const value = index - 12
  let label
  if (value === 0) label = '零时区 (UTC)'
  else if (value === 8) label = '东8区 (UTC+8 · 北京时间)'
  else label = value > 0 ? `东${value}区 (UTC+${value})` : `西${-value}区 (UTC${value})`
  return { value: String(value), label }
})

export const DISPLAY_FILL_OPTIONS = [
  { value: 'fill(0)', label: '清空（全黑）' },
  { value: 'fill(1)', label: '全亮' },
  { value: 'invert(0)', label: '黑底' },
  { value: 'invert(1)', label: '白底' },
]

export const TEXTMODE_OPTIONS = [
  { value: '1', label: '普通' },
  { value: '2', label: '反转' },
  { value: '3', label: '透明' },
  { value: '4', label: 'XOR（异或）' },
]

export const AUTORETURN_OPTIONS = [
  { value: 'False', label: '不换行' },
  { value: 'True', label: '自动换行' },
]

export const SLEEP_UNIT_OPTIONS = [
  { value: 's', label: '秒 (s)' },
  { value: 'ms', label: '毫秒 (ms)' },
  { value: 'us', label: '微秒 (us)' },
]

const LOGIC_COMPARE_OPTIONS = [
  { value: 'EQ', label: '等于 =' },
  { value: 'NEQ', label: '不等于 ≠' },
  { value: 'LT', label: '小于 <' },
  { value: 'LTE', label: '小于等于 ≤' },
  { value: 'GT', label: '大于 >' },
  { value: 'GTE', label: '大于等于 ≥' },
]

const MATH_OP_OPTIONS = [
  { value: 'ADD', label: '加 +' },
  { value: 'MINUS', label: '减 −' },
  { value: 'MULTIPLY', label: '乘 ×' },
  { value: 'DIVIDE', label: '除 ÷' },
  { value: 'POWER', label: '幂 **' },
]

export const NTP_SERVER_OPTIONS = [
  '"time.windows.com"', '"ntp.aliyun.com"', '"ntp.ntsc.ac.cn"', '"time.asia.apple.com"',
  '"cn.ntp.org.cn"', '"cn.pool.ntp.org"', '"asia.pool.ntp.org"', '"time.google.com"',
  '"time.cloudflare.com"', '"time.hko.hk"', '"ntp.nict.jp"', '"time.nist.gov"',
  '"ntp.tuna.tsinghua.edu.cn"', '"ntp.neu.edu.cn"', '"ntp.nc.u-tokyo.ac.jp"', '"ntp.ix.ru"',
].map(value => ({ value, label: value.slice(1, -1) }))

function field(label, kind, extra = {}) {
  return { label, kind, ...extra }
}

function picker(label, allowed, fallback, extra = {}) {
  return { label, allowed, default: fallback, ...extra }
}

/**
 * The catalogue.  `role` is one of `statement`, `expression`, `hat`.
 * `palette: false` keeps a block out of the "add a block" library.
 */
export const BLOCK_DEFS = {
  /* ── program ─────────────────────────────────────────────────────── */
  mpython_main: {
    title: '主程序',
    subtitle: '当掌控板开机时，从这里开始执行',
    category: 'program',
    role: 'hat',
    palette: false,
    locked: true,
    fields: {},
    inputs: {},
    slots: {},
  },

  /* ── Wi-Fi & NTP ─────────────────────────────────────────────────── */
  mpython_init_wifi: {
    title: '连接 Wi-Fi',
    subtitle: '让掌控板加入无线网络',
    category: 'wifi',
    role: 'statement',
    fields: {},
    inputs: {
      ssid: picker('名称', ['text', 'variables_get'], textShadow('my_wifi'), { placeholder: 'Wi-Fi 名称' }),
      password: picker('密码', ['text', 'variables_get'], textShadow(''), { placeholder: 'Wi-Fi 密码' }),
    },
    slots: {},
  },
  mpython_wifi_isconnected: {
    title: 'Wi-Fi 已连接？',
    subtitle: '网络连接状态，返回布尔值',
    category: 'wifi',
    role: 'expression',
    fields: {},
    inputs: {},
    slots: {},
  },
  mpython_ntptime_settime: {
    title: '同步网络时间',
    subtitle: '用 NTP 服务器校准掌控板时钟（兼容旧版积木）',
    category: 'wifi',
    role: 'statement',
    fields: {
      timezone: field('时区', 'select', { options: TIMEZONES, default: '8' }),
      server: field('授时服务器', 'text', { default: 'time.windows.com', placeholder: 'time.windows.com' }),
    },
    inputs: {},
    slots: {},
  },
  mpython3_ntptime_settime: {
    title: '同步网络时间（3.x 写法）',
    subtitle: '使用可替换的服务器表达式同步时间',
    category: 'wifi',
    role: 'statement',
    fields: {
      timezone: field('时区', 'select', { options: TIMEZONES, default: '8' }),
    },
    inputs: {
      server: picker('授时服务器', ['mpython_ntp_server', 'text', 'variables_get'], {
        type: 'mpython_ntp_server', as: 'block', fields: { SERVER: '"time.windows.com"' },
      }),
    },
    slots: {},
  },
  mpython_ntp_server: {
    title: '授时服务器',
    subtitle: '选择一个 NTP 服务器',
    category: 'wifi',
    role: 'expression',
    fields: {
      SERVER: field('服务器', 'select', { options: NTP_SERVER_OPTIONS, default: '"time.windows.com"' }),
    },
    inputs: {},
    slots: {},
  },
  mpython_wifi_get_date: {
    title: '获取当前日期',
    subtitle: '返回类似「2026年12月26日」的日期字符串',
    category: 'wifi',
    role: 'expression',
    fields: {},
    inputs: {},
    slots: {},
  },
  mpython_wifi_get_time: {
    title: '获取当前时间',
    subtitle: '返回类似「20时54分29秒」的时间字符串',
    category: 'wifi',
    role: 'expression',
    fields: {},
    inputs: {},
    slots: {},
  },

  /* ── OLED ────────────────────────────────────────────────────────── */
  mpython_display_fill: {
    title: 'OLED 显示',
    subtitle: '清屏、全亮或切换黑白底',
    category: 'display',
    role: 'statement',
    fields: {
      display_fill: field('画面', 'select', { options: DISPLAY_FILL_OPTIONS, default: 'fill(0)' }),
    },
    inputs: {},
    slots: {},
  },
  mpython_display_DispChar_5lines: {
    title: 'OLED 行显示',
    subtitle: '在 128×64 OLED 的 5 行文字区中显示一行',
    category: 'display',
    role: 'statement',
    fields: {
      TEXTMODE: field('显示模式', 'select', { options: TEXTMODE_OPTIONS, default: '1' }),
      AUTORETURN: field('换行', 'select', { options: AUTORETURN_OPTIONS, default: 'False' }),
    },
    inputs: {
      DispChar_5lines: picker('行号', ['mpython_4_lines', 'math_number'], lineShadow('1'), {
        hint: '1–4；也可用数字表达式指定其它行号',
      }),
  // mPython's own OLED block checks this input for String: numeric DFRobot
  // readings must go through a variable (or text) first, exactly like the
  // original mPython engine requires.  Numeric types are intentionally not
  // listed here.
  message: picker('内容', ['text', 'mpython_wifi_get_date', 'mpython_wifi_get_time', 'variables_get'], textShadow('Hello, world!'), {
        placeholder: '要显示的文字',
      }),
    },
    slots: {},
    rows: ['input:DispChar_5lines', 'input:message', 'field:TEXTMODE', 'field:AUTORETURN'],
  },
  mpython_display_Show: {
    title: 'OLED 显示生效',
    subtitle: '把显存内容刷新到屏幕',
    category: 'display',
    role: 'statement',
    fields: {},
    inputs: {},
    slots: {},
  },
  mpython_4_lines: {
    title: 'OLED 行号',
    subtitle: '返回 1–4 的行号（供行显示积木使用）',
    category: 'display',
    role: 'expression',
    fields: {
      mpython_4_lines: field('行号', 'select', {
        options: [1, 2, 3, 4].map(value => ({ value: String(value), label: `第 ${value} 行` })),
        default: '1',
      }),
    },
    inputs: {},
    slots: {},
  },

  /* ── control ─────────────────────────────────────────────────────── */
  controls_if: {
    title: '如果…那么',
    subtitle: '按条件执行；可添加「否则如果」和「否则」分支',
    category: 'control',
    role: 'statement',
    fields: {},
    inputs: {},
    slots: {},
    special: 'if',
    focusSlot: 'DO0',
  },
  controls_repeat_forever: {
    title: '一直重复',
    subtitle: '无限循环执行里面的积木',
    category: 'control',
    role: 'statement',
    fields: {},
    inputs: {},
    slots: { DO: { label: '重复执行' } },
    focusSlot: 'DO',
  },
  controls_repeat_ext: {
    title: '重复 N 次',
    subtitle: '执行指定次数后继续',
    category: 'control',
    role: 'statement',
    fields: {},
    inputs: {
      TIMES: picker('次数', NUMBER_TYPES, numberShadow('10')),
    },
    slots: { DO: { label: '重复执行' } },
    focusSlot: 'DO',
    rows: ['input:TIMES', 'slot:DO'],
  },
  mpython_sleep_ms: {
    title: '等待',
    subtitle: '延时一段时间再继续（秒 / 毫秒 / 微秒）',
    category: 'control',
    role: 'statement',
    fields: {
      ms_us: field('单位', 'select', { options: SLEEP_UNIT_OPTIONS, default: 's' }),
    },
    inputs: {
      duration: picker('时长', NUMBER_TYPES, numberShadow('1')),
    },
    slots: {},
    rows: ['input:duration', 'field:ms_us'],
  },

  /* ── text / output ───────────────────────────────────────────────── */
  text: {
    title: '文本',
    subtitle: '一段文字',
    category: 'text',
    role: 'expression',
    fields: { TEXT: field('文字', 'text', { default: '文本', placeholder: '输入文字' }) },
    inputs: {},
    slots: {},
  },
  text_print: {
    title: '打印',
    subtitle: '通过串口打印一段内容',
    category: 'text',
    role: 'statement',
    fields: {},
    inputs: {
      TEXT: picker('打印内容', ANY_TYPES, textShadow('hello'), { placeholder: '要打印的内容' }),
    },
    slots: {},
  },

  /* ── math ────────────────────────────────────────────────────────── */
  math_number: {
    title: '数字',
    subtitle: '一个数值',
    category: 'math',
    role: 'expression',
    fields: { NUM: field('数字', 'number', { default: '0', placeholder: '0' }) },
    inputs: {},
    slots: {},
  },
  math_arithmetic: {
    title: '运算',
    subtitle: '加、减、乘、除或幂运算',
    category: 'math',
    role: 'expression',
    fields: { OP: field('运算', 'select', { options: MATH_OP_OPTIONS, default: 'ADD' }) },
    inputs: {
      A: picker('左值', NUMBER_TYPES, numberShadow('1')),
      B: picker('右值', NUMBER_TYPES, numberShadow('1')),
    },
    slots: {},
    rows: ['field:OP', 'input:A', 'input:B'],
  },
  math_change: {
    title: '变量增加',
    subtitle: '让一个变量加上一段数值',
    category: 'variable',
    role: 'statement',
    fields: { VAR: field('变量', 'variable', {}) },
    inputs: {
      DELTA: picker('增加量', NUMBER_TYPES, numberShadow('1')),
    },
    slots: {},
    rows: ['field:VAR', 'input:DELTA'],
  },

  /* ── logic ───────────────────────────────────────────────────────── */
  logic_compare: {
    title: '比较',
    subtitle: '比较两个值，返回布尔值',
    category: 'logic',
    role: 'expression',
    fields: { OP: field('比较', 'select', { options: LOGIC_COMPARE_OPTIONS, default: 'EQ' }) },
    inputs: {
      A: picker('左值', ANY_TYPES, numberShadow('0')),
      B: picker('右值', ANY_TYPES, numberShadow('0')),
    },
    slots: {},
    rows: ['field:OP', 'input:A', 'input:B'],
  },
  logic_operation: {
    title: '并且 / 或者',
    subtitle: '组合两个布尔条件',
    category: 'logic',
    role: 'expression',
    fields: {
      OP: field('逻辑', 'select', { options: [{ value: 'AND', label: '并且（AND）' }, { value: 'OR', label: '或者（OR）' }], default: 'AND' }),
    },
    inputs: {
      A: picker('左条件', BOOLEAN_TYPES, boolShadow('TRUE')),
      B: picker('右条件', BOOLEAN_TYPES, boolShadow('TRUE')),
    },
    slots: {},
    rows: ['field:OP', 'input:A', 'input:B'],
  },
  logic_boolean: {
    title: '布尔值',
    subtitle: '真（TRUE）或假（FALSE）',
    category: 'logic',
    role: 'expression',
    fields: {
      BOOL: field('值', 'select', { options: [{ value: 'TRUE', label: '真 TRUE' }, { value: 'FALSE', label: '假 FALSE' }], default: 'TRUE' }),
    },
    inputs: {},
    slots: {},
  },
  logic_negate: {
    title: '非',
    subtitle: '把真变假、把假变真',
    category: 'logic',
    role: 'expression',
    fields: {},
    inputs: { BOOL: picker('条件', BOOLEAN_TYPES, boolShadow('TRUE')) },
    slots: {},
    rows: ['input:BOOL'],
  },

  /* ── variables ───────────────────────────────────────────────────── */
  variables_set: {
    title: '设置变量',
    subtitle: '把一个值保存到变量中',
    category: 'variable',
    role: 'statement',
    fields: { VAR: field('变量', 'variable', {}) },
    inputs: {
      VALUE: picker('值', ANY_TYPES, numberShadow('0')),
    },
    slots: {},
    rows: ['field:VAR', 'input:VALUE'],
  },
  variables_get: {
    title: '读取变量',
    subtitle: '取出变量中保存的值',
    category: 'variable',
    role: 'expression',
    fields: { VAR: field('变量', 'variable', {}) },
    inputs: {},
    slots: {},
  },
}

/** One category per DFRobot device extension; blocks are generated from src/dfrobot/. */
function dfrDshDef(raw) {
  const inputs = {}
  for (const [name, input] of Object.entries(raw.inputs || {})) {
    const extra = {}
    if (input.min != null || input.max != null) extra.placeholder = `${input.min ?? ''}–${input.max ?? ''}`
    inputs[name] = picker(input.label, NUMBER_TYPES, numberShadow(String(input.default)), extra)
  }
  return {
    title: raw.title, subtitle: raw.subtitle, category: raw.category, role: raw.role,
    fields: raw.fields, inputs, slots: {}, rows: raw.rows, tooltip: raw.tooltip,
  }
}
Object.assign(BLOCK_DEFS, Object.fromEntries(Object.entries(DFR_BLOCK_DEFS).map(([type, raw]) => [type, dfrDshDef(raw)])))

/** Ordered groups for the palette.  Empty groups are omitted. */
export const PALETTE = CATEGORIES.map(category => ({
  ...category,
  blocks: Object.keys(BLOCK_DEFS).filter(type => (
    BLOCK_DEFS[type].category === category.id
    && BLOCK_DEFS[type].role === 'statement'
    && BLOCK_DEFS[type].palette !== false
  )),
})).filter(group => group.blocks.length > 0)

export const KNOWN_TYPES = new Set(Object.keys(BLOCK_DEFS))

export function categoryOf(type) {
  return CATEGORY_META[BLOCK_DEFS[type]?.category] ?? { id: 'generic', label: '其他积木', color: '#64748b' }
}

export function allowedTypesFor(inputDef) {
  return inputDef?.allowed ?? ANY_TYPES
}

/** Look up one option's display label, for accessibility summaries. */
export function optionLabel(fieldDef, value) {
  return fieldDef?.options?.find(option => option.value === String(value))?.label ?? String(value ?? '')
}

/* ── templates ───────────────────────────────────────────────────────── */

function fromTemplate(template, context) {
  if (template.as === 'block') return createBlock(template.type, context, { id: newId('b') })
  const block = {
    id: newId('b'), type: template.type, fields: [], values: {}, statements: {}, mutation: null, extras: [],
  }
  for (const [name, value] of Object.entries(template.fields ?? {})) {
    block.fields.push({ name, value: String(value) })
  }
  for (const [name, child] of Object.entries(template.values ?? {})) {
    const value = {}
    const childBlock = fromTemplate(child, context)
    if (child.as === 'shadow') value.shadow = childBlock
    else value.block = childBlock
    block.values[name] = value
  }
  return block
}

function makeFields(type, block, context) {
  const def = BLOCK_DEFS[type]
  for (const [name, fieldDef] of Object.entries(def.fields ?? {})) {
    if (fieldDef.kind === 'variable') {
      const variableId = context.variableId ?? context.variables?.[0]?.id ?? ''
      const variable = context.variables?.find(item => item.id === variableId)
      block.fields.push({ name, value: variable?.name ?? '', ...(variable ? { attrs: { id: variable.id } } : {}) })
    } else if (fieldDef.default !== undefined) {
      block.fields.push({ name, value: String(fieldDef.default) })
    } else if (fieldDef.options?.length) {
      block.fields.push({ name, value: fieldDef.options[0].value })
    } else {
      block.fields.push({ name, value: '' })
    }
  }
}

/**
 * Create a fresh Blockly-shaped block for `type`.
 *
 * context: `{ variables?: [{id,name}], variableId?: string }`.
 * `controls_if` is special-cased because its branches are driven by mutation
 * attributes; all other blocks are data-driven from BLOCK_DEFS.
 */
export function createBlock(type, context = {}, overrides = {}) {
  const def = BLOCK_DEFS[type]
  if (!def) throw new Error(`unknown block type: ${type}`)
  if (type === 'controls_if') {
    const condition = createBlock('logic_boolean', context)
    return {
      id: overrides.id ?? newId('b'),
      type: 'controls_if',
      fields: [],
      mutation: null,
      values: { IF0: { block: condition } },
      statements: { DO0: [] },
      extras: [],
    }
  }
  const block = {
    id: overrides.id ?? newId('b'),
    type,
    fields: [],
    values: {},
    statements: {},
    mutation: null,
    extras: [],
  }
  makeFields(type, block, context)
  for (const [name, inputDef] of Object.entries(def.inputs ?? {})) {
    if (!inputDef.default) continue
    const template = fromTemplate(inputDef.default, context)
    const value = {}
    if (inputDef.default.as === 'shadow') value.shadow = template
    else value.block = template
    block.values[name] = value
  }
  for (const slot of Object.keys(def.slots ?? {})) block.statements[slot] = []
  return block
}

/** True when a field on `block` is marked as a variable reference. */
export function isVariableField(type, fieldName) {
  return BLOCK_DEFS[type]?.fields?.[fieldName]?.kind === 'variable'
}

/** A concise one-line description used by the insertion-target chip. */
export function shortBlockName(type) {
  return BLOCK_DEFS[type]?.title ?? type
}

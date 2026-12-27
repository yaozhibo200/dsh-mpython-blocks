/**
 * Turns the declarative DFRobot device catalogue into:
 *   • one independent mPython custom extension per device
 *     (blocks.js, generators.js, toolbox.xml, block_other_data.json entry),
 *   • DSH block definitions / reference generator handlers,
 *   • the JS bundle injected into the bundled mPython 0.8.8 engine.
 *
 * One device = one extension id (`dfrobot_<id>`).  Device addresses are kept
 * inside the driver (with probing where the hardware allows it); the blocks
 * only expose physical interfaces: analog P0–P3, digital P0–P16/P19/P20,
 * PWM P0–P16, I2C SCL/SDA, UART TX/RX.
 */

import { pinOptionObjects } from './pins.js'

export const DFR_MASTER = 'mPython,mPython_V3'
export const DFR_WIKI_URL = 'https://wiki.dfrobot.com.cn/'

export const DFR_COLOURS = {
  sensor: { hex: '#0087BD', hue: 200, r: 0, g: 135, b: 189 },
  actuator: { hex: '#E67E22', hue: 35, r: 230, g: 126, b: 34 },
}

const IMPORT_DEFS = {
  mpython: { key: 'import_mpython', code: 'from mpython import *' },
  neopixel: { key: 'import_neopixel', code: 'import neopixel' },
  servo: { key: 'import_servo', code: 'from servo import Servo' },
  struct: { key: 'import_struct', code: 'import struct' },
  machine_uart: { key: 'from_machine_import_UART', code: 'from machine import UART' },
  dht: { key: 'import_dht', code: 'import dht' },
}

/** Shared runtime helpers, emitted once per project via mPython's definitions_. */
export const DFR_SHARED_DEFS = {
  dfr_shared_i2c: [
    '_dfr_i2c_buses = {}',
    '',
    'def _dfr_i2c(scl, sda, freq=100000):',
    '    key = (scl, sda, freq)',
    '    if key not in _dfr_i2c_buses:',
    '        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)',
    '    return _dfr_i2c_buses[key]',
  ].join('\n'),
  dfr_shared_uart: [
    '_dfr_uart_ports = {}',
    '',
    'def _dfr_uart(tx, rx, baud):',
    '    key = (tx, rx, baud)',
    '    if key not in _dfr_uart_ports:',
    '        _dfr_uart_ports[key] = UART(1, baudrate=baud, tx=Pin(tx), rx=Pin(rx), timeout=200)',
    '    return _dfr_uart_ports[key]',
  ].join('\n'),
}

/**
 * Pure renderer shared by the generated mPython generators and the DSH
 * reference generator.  It is stringified into generators.js, so it must stay
 * self-contained (no imports / outer references).
 *
 * spec: { fields: [{name, kind, options?: [{value,label}], default, min?, max?}],
 *         inputs: [{name, default}], code: '... {{TOKEN}} ...' }
 */
export function dfrRenderBlock(spec, getField, getInput) {
  var values = {}
  var fields = spec.fields || []
  var i
  for (i = 0; i < fields.length; i += 1) {
    var f = fields[i]
    var raw = String(getField(f.name) == null ? '' : getField(f.name)).trim()
    var out = raw
    if (f.kind === 'pin' || f.kind === 'select') {
      var allowed = false
      var opts = f.options || []
      var j
      for (j = 0; j < opts.length; j += 1) {
        if (String(opts[j].value) === raw) { allowed = true; break }
      }
      out = allowed ? raw : String(f.default)
    } else if (f.kind === 'number') {
      var n = parseInt(raw, 10)
      if (!isFinite(n)) n = Number(f.default)
      if (f.min != null && n < f.min) n = f.min
      if (f.max != null && n > f.max) n = f.max
      out = String(n)
    }
    values[f.name] = out
  }
  var inputs = spec.inputs || []
  for (i = 0; i < inputs.length; i += 1) {
    var inp = inputs[i]
    var given = String(getInput(inp.name) == null ? '' : getInput(inp.name)).trim()
    values[inp.name] = given || String(inp.default)
  }
  return String(spec.code).replace(/\{\{([A-Za-z0-9_]+)\}\}/g, function (match, name) {
    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : match
  })
}

export const pinField = (name, label, defaultValue, domain) => ({
  name, label, kind: 'pin', options: pinOptionObjects(domain), default: String(defaultValue),
})

export const numberField = (name, label, defaultValue, min, max) => ({
  name, label, kind: 'number', default: String(defaultValue), ...(min != null ? { min } : {}), ...(max != null ? { max } : {}),
})

export const selectField = (name, label, options, defaultValue) => {
  const list = options.map(([value, optionLabel]) => ({ value: String(value), label: optionLabel }))
  return { name, label, kind: 'select', options: list, default: String(defaultValue) }
}

function escapeXml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function normaliseField(field) {
  if (field.kind === 'pin') return field
  return field
}

/**
 * Build the block list for a device.  Devices either describe themselves by
 * kind (analog / digital / i2c) or give explicit actuator/functional blocks.
 */
function deviceBlocks(device) {
  const type = suffix => `dfr_${device.id}_${suffix}`
  const unitSuffix = unit => (unit ? `（${unit}）` : '')
  const sensorNote = device.notes || ''

  if (device.kind === 'analog') {
    const reading = device.reading || {}
    const label = reading.label || '测量值'
    const unit = reading.unit || ''
    const pin = device.defaultPin ?? 0
    return [
      {
        type: type('update'), role: 'statement', title: `更新 ${device.short} ${label}`,
        subtitle: `读取模拟接口 ${pin} 的电压并换算${unit ? `为${label}（${unit}）` : ''}；接口可选 P0–P3`,
        message: `更新 ${device.short} ${label}（接口 %1）`,
        tooltip: `${device.name}（${device.sku}）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。${sensorNote}`.trim(),
        fields: [pinField('PIN', '接口', pin, 'analog')], inputs: [],
        code: `_dfr_${device.id}_update({{PIN}})\n`,
      },
      {
        type: type('value'), role: 'expression', title: `${device.short} ${label}`,
        subtitle: `最近一次更新得到的${label}${unit ? `，单位 ${unit}` : ''}`.trim(),
        message: `${device.short} ${label}${unitSuffix(unit)}`, tooltip: `${label}的换算结果；先执行「更新」积木。`,
        fields: [], inputs: [], code: `_dfr_${device.id}_value`,
      },
      {
        type: type('raw'), role: 'expression', title: `${device.short} 原始值`,
        subtitle: '最近一次 ADC 原始读数（0–4095）',
        message: `${device.short} 原始值（0–4095）`, tooltip: 'ADC 的 12 位原始值，范围 0–4095。',
        fields: [], inputs: [], code: `_dfr_${device.id}_raw`,
      },
    ]
  }

  if (device.kind === 'digital') {
    const pin = device.defaultPin ?? 8
    return [
      {
        type: type('update'), role: 'statement', title: `更新 ${device.short} 状态`,
        subtitle: `读取数字接口 ${pin} 的电平（0 或 1）；接口可选 P0–P16、P19、P20`,
        message: `更新 ${device.short} 状态（接口 %1）`,
        tooltip: `${device.name}（${device.sku}）：数字量传感器。${sensorNote}`.trim(),
        fields: [pinField('PIN', '接口', pin, 'digital')], inputs: [],
        code: `_dfr_${device.id}_update({{PIN}})\n`,
      },
      {
        type: type('state'), role: 'expression', title: `${device.short} 状态`,
        subtitle: '最近一次读取的数字电平（0 或 1）',
        message: `${device.short} 状态（0/1）`, tooltip: '数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。',
        fields: [], inputs: [], code: `_dfr_${device.id}_state`,
      },
    ]
  }

  if (device.kind === 'i2c') {
    const updateLabel = device.updateLabel || ''
    const updateTitle = device.updateTitle || `更新 ${device.short}${updateLabel ? ` ${updateLabel}` : ''}`
    const scl = device.scl ?? 19
    const sda = device.sda ?? 20
    const blocks = [
      {
        type: type('update'), role: 'statement', title: updateTitle,
        subtitle: device.updateSubtitle || `通过 I2C 读取一次数据；接口 SCL/SDA 可选（默认 P19/P20），地址由驱动自动处理`,
        message: `${updateTitle}（SCL %1 / SDA %2）`,
        tooltip: `${device.name}（${device.sku}）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。${sensorNote}`.trim(),
        fields: [pinField('SCL', 'SCL', scl, 'i2c'), pinField('SDA', 'SDA', sda, 'i2c')],
        inputs: [],
        code: `_dfr_${device.id}_update({{SCL}}, {{SDA}})\n`,
      },
    ]
    for (const reading of device.readings || []) {
      const unit = reading.unit || ''
      blocks.push({
        type: type(reading.suffix), role: 'expression',
        title: reading.title || `${device.short} ${reading.label}`,
        subtitle: reading.subtitle || `最近一次更新值${unit ? `，单位 ${unit}` : ''}`,
        message: reading.message || `${device.short} ${reading.label}${unitSuffix(unit)}`,
        tooltip: reading.tooltip || `${reading.label}；先执行「${updateTitle}」积木。`,
        fields: [], inputs: [], code: reading.expr,
      })
    }
    return blocks
  }

  // Explicit blocks (actuators / functional devices).
  return (device.blocks || []).map(block => {
    const fields = (block.fields || []).map(normaliseField)
    const inputs = (block.inputs || []).map(input => ({
      name: input.name, label: input.label, kind: 'number', default: String(input.default),
      ...(input.min != null ? { min: input.min } : {}), ...(input.max != null ? { max: input.max } : {}),
    }))
    return {
      type: type(block.suffix), role: block.role || 'statement', title: block.title, subtitle: block.subtitle || '',
      message: block.message, tooltip: block.tooltip || `${device.name}（${device.sku}）`,
      fields, inputs, code: block.code,
    }
  })
}

function deviceColour(device) {
  if (device.colour && DFR_COLOURS[device.colour]) return DFR_COLOURS[device.colour]
  if (/^#[0-9a-f]{6}$/i.test(device.color || '')) {
    const hex = device.color
    return { hex, hue: device.hue ?? 200, r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) }
  }
  return device.kind === 'actuator' || device.extensionType === 'Actuator_extension' ? DFR_COLOURS.actuator : DFR_COLOURS.sensor
}

/**
 * @param devices - array of device catalogue entries (see src/dfrobot/devices.js)
 */
export function buildDfrCatalog(devices) {
  const extensions = []
  const generation = []
  const blockDefs = {}
  const categories = []
  const metadata = []
  const numberTypes = []
  const definitions = {}
  const seenIds = new Set()
  const seenTypes = new Set()

  for (const device of devices) {
    if (!/^[a-z0-9_]+$/.test(device.id)) throw new Error(`invalid device id: ${device.id}`)
    if (seenIds.has(device.id)) throw new Error(`duplicate device id: ${device.id}`)
    seenIds.add(device.id)
    const colour = deviceColour(device)
    const blocks = deviceBlocks(device)
    const actuator = device.kind === 'actuator' || device.extensionType === 'Actuator_extension'
    const extId = `dfrobot_${device.id}`
    const extCategory = device.extensionType || (actuator ? 'Actuator_extension' : 'sensor_extension')
    const dshCategory = `dfr_${device.id}`
    const title = device.title || (device.sku ? `${device.name}（${device.sku}）` : device.name)
    const skuLabel = device.sku || ''

    // ── device-level Python driver + dependency list ────────────────────
    const defs = {}
    const order = []
    const need = (key, code) => { if (!(key in defs)) { defs[key] = code; order.push(key) } }
    let driver = device.driver
    if (device.kind === 'analog') {
      const reading = device.reading || {}
      const formula = reading.formula ? String(reading.formula).replace(/\{raw\}/g, `_dfr_${device.id}_raw`).replace(/\{v\}/g, `_dfr_${device.id}_v`) : `_dfr_${device.id}_raw`
      driver = [
        `_dfr_${device.id}_raw = 0`,
        `_dfr_${device.id}_v = 0.0`,
        `_dfr_${device.id}_value = 0`,
        '',
        `def _dfr_${device.id}_update(pin):`,
        `    global _dfr_${device.id}_raw, _dfr_${device.id}_v, _dfr_${device.id}_value`,
        `    _dfr_${device.id}_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()`,
        `    _dfr_${device.id}_v = _dfr_${device.id}_raw * 3.3 / 4096.0`,
        `    _dfr_${device.id}_value = ${formula}`,
      ].join('\n')
    } else if (device.kind === 'digital') {
      driver = [
        `_dfr_${device.id}_state = 0`,
        '',
        `def _dfr_${device.id}_update(pin):`,
        `    global _dfr_${device.id}_state`,
        `    _dfr_${device.id}_state = MPythonPin(pin, PinMode.IN).read_digital()`,
      ].join('\n')
    }
    if (!driver) throw new Error(`device ${device.id} has no driver`)

    const imports = ['mpython', ...(device.imports || [])]
    if (device.kind === 'i2c') imports.push('_i2c')
    if (device.kind === 'uart' && !imports.includes('machine_uart')) imports.push('machine_uart')
    for (const name of imports) {
      if (name === '_i2c') continue
      const def = IMPORT_DEFS[name]
      if (!def) throw new Error(`unknown import ${name} in ${device.id}`)
      need(def.key, def.code)
    }
    if (device.kind === 'i2c') {
      const key = 'dfr_shared_i2c'
      need(key, DFR_SHARED_DEFS[key])
    }
    if (device.kind === 'uart') {
      const key = 'dfr_shared_uart'
      need(key, DFR_SHARED_DEFS[key])
    }
    need(`dfr_${device.id}_driver`, driver)

    const deviceDefs = order.map(key => [key, defs[key]])
    for (const [key, code] of deviceDefs) definitions[key] = code

    // ── block defs: mPython blocks.js args + DSH catalogue ──────────────
    const blocksJsParts = []
    const generatorParts = []
    const toolboxParts = []
    const dshFields = {}

    for (const block of blocks) {
      if (seenTypes.has(block.type)) throw new Error(`duplicate block type: ${block.type}`)
      seenTypes.add(block.type)
      const args0 = []
      const rows = []
      const dshFieldMap = {}
      const xmlFields = []
      const placeholders = (block.message.match(/%\d+/g) || []).length
      if (placeholders !== block.fields.length + block.inputs.length) {
        throw new Error(`${block.type}: message uses ${placeholders} placeholders for ${block.fields.length} fields + ${block.inputs.length} inputs`)
      }
      for (const field of block.fields) {
        if (field.kind === 'pin' || field.kind === 'select') {
          args0.push({ type: 'field_dropdown', name: field.name, options: (field.options || []).map(opt => [opt.label, opt.value]) })
          dshFieldMap[field.name] = { label: field.label, kind: 'select', options: field.options, default: String(field.default) }
        } else if (field.kind === 'number') {
          args0.push({ type: 'field_input', name: field.name, text: String(field.default) })
          dshFieldMap[field.name] = {
            label: field.label, kind: 'number', default: String(field.default),
            ...(field.min != null || field.max != null ? { placeholder: `${field.min ?? ''}–${field.max ?? ''}` } : {}),
          }
        } else {
          args0.push({ type: 'field_input', name: field.name, text: String(field.default ?? '') })
          dshFieldMap[field.name] = { label: field.label, kind: 'text', default: String(field.default ?? '') }
        }
        xmlFields.push(`<field name="${field.name}">${escapeXml(field.default)}</field>`)
        rows.push(`field:${field.name}`)
      }
      for (const input of block.inputs) {
        args0.push({ type: 'input_value', name: input.name, check: 'Number' })
        rows.push(`input:${input.name}`)
      }
      dshFields[block.type] = dshFieldMap

      const blockJson = {
        type: block.type,
        message0: block.message,
        ...(args0.length ? { args0 } : {}),
        ...(block.role === 'statement' ? { previousStatement: null, nextStatement: null } : { output: 'Number' }),
        inputsInline: true,
        colour: colour.hue,
        tooltip: block.tooltip,
      }
      blocksJsParts.push(
        `  Blockly.Blocks[${JSON.stringify(block.type)}] = { init: function () { this.jsonInit(${JSON.stringify(blockJson, null, 2)}); } };`,
      )

      // mPython generator body (shared pure renderer + per-block spec)
      const renderSpec = { fields: block.fields.map(f => ({ name: f.name, kind: f.kind, options: f.options, default: f.default, min: f.min, max: f.max })), inputs: block.inputs.map(i => ({ name: i.name, default: i.default })), code: block.code }
      const renderCall = [
        `dfrRenderBlock(${JSON.stringify(renderSpec)},`,
        `      function (name) { return block.getFieldValue(name); },`,
        `      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); })`,
      ].join('\n')
      generatorParts.push([
        `  P[${JSON.stringify(block.type)}] = function (block) {`,
        `    ensure(${JSON.stringify(order)});`,
        // mPython's Blockly.Python expects value generators to return
        // [code, precedence]; returning a bare string breaks workspaceToCode.
        block.role === 'expression' ? `    return [${renderCall}, P.ORDER_ATOMIC];` : `    return ${renderCall};`,
        `  };`,
      ].join('\n'))

      // toolbox XML for this block
      const inputXml = block.inputs.map(input => `      <value name="${input.name}"><shadow type="math_number"><field name="NUM">${escapeXml(input.default)}</field></shadow></value>`).join('\n')
      if (xmlFields.length || inputXml) {
        toolboxParts.push(`    <block type="${block.type}">\n${[...xmlFields.map(f => `      ${f}`), inputXml].filter(Boolean).join('\n')}\n    </block>`)
      } else {
        toolboxParts.push(`    <block type="${block.type}"></block>`)
      }

      if (block.role === 'expression') numberTypes.push(block.type)
      generation.push({
        type: block.type,
        role: block.role,
        spec: renderSpec,
        defs: deviceDefs,
      })

      blockDefs[block.type] = {
        title: block.title,
        subtitle: block.subtitle,
        category: dshCategory,
        role: block.role,
        message: block.message,
        colour: colour.hue,
        fields: dshFieldMap,
        inputs: Object.fromEntries(block.inputs.map(input => [input.name, { label: input.label, default: input.default, min: input.min, max: input.max }])),
        slots: {},
        rows,
        tooltip: block.tooltip,
      }
    }

    categories.push({ id: dshCategory, label: device.short, color: colour.hex })

    const blocksJs = `(function () {\n${blocksJsParts.join('\n')}\n})();\n`
    const generatorPreamble = [
      '(function () {',
      '  var P = Blockly.Python;',
      `  var DEFS = ${JSON.stringify(Object.fromEntries(deviceDefs), null, 2)};`,
      '  function ensure(keys) { for (var i = 0; i < keys.length; i += 1) { if (!P.definitions_[keys[i]]) P.definitions_[keys[i]] = DEFS[keys[i]]; } }',
      dfrRenderBlock.toString(),
      '',
    ].join('\n')
    const generatorsJs = `${generatorPreamble}${generatorParts.join('\n')}\n})();\n`
    const toolboxXml = `<category name="${escapeXml(title)}" colour="${colour.hex}">\n${toolboxParts.join('\n')}\n</category>`

    const pinText = device.kind === 'analog'
      ? '模拟接口可选 P0–P3（ADC），可在积木里改'
      : device.kind === 'digital'
        ? '数字接口可选 P0–P16、P19、P20，可在积木里改'
        : device.kind === 'i2c'
          ? 'I2C 接口选 SCL/SDA 引脚（默认 P19/P20，可在积木里改），器件地址由驱动自动处理'
          : (device.interfaceText || '接口引脚可在积木里下拉选择')
    const intro = device.introduce || `DFRobot ${device.name}${skuLabel ? `（${skuLabel}）` : ''} 独立自制扩展：${pinText}。${device.notes ? device.notes + ' ' : ''}驱动内联，无需额外 Python 库。`
    const entry = {
      id: extId,
      master: DFR_MASTER,
      title,
      word: title,
      url: [{ url: device.wiki || DFR_WIKI_URL, title: device.sku ? `DFRobot wiki · ${device.sku}` : 'DFRobot 产品资料库' }],
      introduce: intro,
      type: extCategory,
      third_party: false,
      edition: '',
      other: 1,
      color: { r: colour.r, g: colour.g, b: colour.b },
      xml: toolboxXml,
      system: 64,
    }
    metadata.push(entry)
    extensions.push({
      id: extId,
      deviceId: device.id,
      title,
      category: extCategory,
      colour: colour.hex,
      color: { r: colour.r, g: colour.g, b: colour.b },
      introduce: intro,
      toolboxXml,
      blocksJs,
      generatorsJs,
      blocks: blocks.map(b => b.type),
    })
  }

  return { extensions, generation, blockDefs, categories, metadata, numberTypes, definitions }
}

/** Convert catalogue raw inputs into the DSH picker shape (done in blockdefs.js). */
export function dfrInputToPicker(input, NUMBER_TYPES, numberShadow) {
  const extra = {}
  if (input.min != null || input.max != null) extra.placeholder = `${input.min ?? ''}–${input.max ?? ''}`
  return { label: input.label, allowed: NUMBER_TYPES, default: numberShadow(String(input.default)), ...extra }
}

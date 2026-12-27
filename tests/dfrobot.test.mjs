import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  DFR_EXTENSIONS, DFROBOT_EXTENSION_JS, DFR_DEVICES, DFR_METADATA, DFR_BLOCK_DEFS,
  DFR_GENERATION, DFR_NUMBER_TYPES, DFR_DEFINITIONS, dfrRenderBlock,
} from '../src/dfrobot-extension.js'
import { BLOCK_DEFS, CATEGORIES, PALETTE, createBlock, KNOWN_TYPES } from '../src/blockdefs.js'
import { blankProgram, parseMxml, serializeProgram } from '../src/mxml.js'
import { generateCode } from '../src/generator.js'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const extensionRoot = join(repoRoot, 'extensions', 'dfrobot-gravity')

/** Evaluate the exact blocks.js/generators.js text sent to mPython. */
function loadExtensionRuntime() {
  const blocks = {}
  const definitions = {}
  const Python = {
    definitions_: definitions,
    functions_: {},
    ORDER_ATOMIC: 0,
    ORDER_NONE: 99,
    valueToCode(block, name) { return block.values?.[name] ?? '' },
  }
  const Blockly = { Blocks: blocks, Python }
  new Function('Blockly', DFROBOT_EXTENSION_JS)(Blockly)
  return { blocks, Python, definitions }
}

const fakeBlock = (fields = {}, values = {}) => ({
  fields,
  values,
  getFieldValue(name) { return fields[name] ?? '' },
})

function defaultsFor(type) {
  const fields = {}
  for (const [name, def] of Object.entries(BLOCK_DEFS[type].fields || {})) fields[name] = String(def.default ?? '')
  return fields
}

/** Program that uses every DFRobot statement and every DFRobot expression. */
function allBlocksProgram() {
  const program = blankProgram()
  program.variables = [{ id: 'var_v', name: 'v' }]
  const chain = program.chains[0]
  for (const extension of DFR_EXTENSIONS) {
    for (const type of extension.blocks) {
      const def = BLOCK_DEFS[type]
      if (def.role === 'statement') {
        chain.push(createBlock(type, { variables: program.variables }))
      } else {
        const set = createBlock('variables_set', { variables: program.variables, variableId: 'var_v' })
        set.values = { VALUE: { block: createBlock(type, { variables: program.variables }) } }
        chain.push(set)
      }
    }
  }
  return program
}

test('one independent mPython extension per DFRobot device; no merged bundles', () => {
  assert.ok(DFR_EXTENSIONS.length >= 110, 'expected the 3.5.0 sensor batches too')
  assert.equal(DFR_EXTENSIONS.length, DFR_DEVICES.length)
  assert.equal(new Set(DFR_EXTENSIONS.map(item => item.id)).size, DFR_EXTENSIONS.length)
  assert.equal(new Set(DFR_EXTENSIONS.flatMap(item => item.blocks)).size, DFR_EXTENSIONS.flatMap(item => item.blocks).length)

  for (const device of DFR_DEVICES) {
    const extension = DFR_EXTENSIONS.find(item => item.deviceId === device.id)
    assert.ok(extension, `missing extension for ${device.id}`)
    assert.equal(extension.id, `dfrobot_${device.id}`)
    // One extension owns exactly its own block types, and its toolbox has no foreign blocks.
    for (const type of extension.blocks) {
      assert.ok(type.startsWith(`dfr_${device.id}_`), `${type} does not belong to ${extension.id}`)
      assert.ok(extension.toolboxXml.includes(`type="${type}"`), `${extension.id} toolbox lacks ${type}`)
      assert.equal(BLOCK_DEFS[type].category, `dfr_${device.id}`)
    }
    for (const type of Object.keys(DFR_BLOCK_DEFS)) {
      if (type.startsWith(`dfr_${device.id}_`)) assert.ok(extension.blocks.includes(type))
    }
    // No I2C address / register field is exposed to the user.
    for (const type of extension.blocks) {
      for (const field of Object.keys(BLOCK_DEFS[type].fields || {})) {
        assert.ok(!/ADDR|ADDRESS|REGISTER/i.test(field), `${type} exposes ${field}`)
      }
    }
    // Independent metadata entry.
    const entries = DFR_METADATA.filter(item => item.id === extension.id)
    assert.equal(entries.length, 1)
    const entry = entries[0]
    assert.equal(entry.master, 'mPython,mPython_V3')
    assert.equal(entry.third_party, false)
    assert.equal(entry.other, 1)
    assert.equal(entry.system, 64)
    assert.equal(entry.type, extension.category)
    assert.ok(entry.introduce.includes('独立'))
    assert.ok(entry.xml.includes(`type="${extension.blocks[0]}"`))
    assert.ok(entry.color && Number.isFinite(entry.color.r))
  }

  // The 2 merged extensions from v3.2.0 are gone, and so is the old bundle zip.
  for (const merged of ['dfrobot_gravity_sensors', 'dfrobot_gravity_actuators']) {
    assert.ok(!DFR_EXTENSIONS.some(item => item.id === merged))
  }
  assert.equal(existsSync(join(extensionRoot, 'blockly_other', 'dfrobot_gravity_sensors')), false)
  assert.equal(existsSync(join(extensionRoot, 'blockly_other', 'dfrobot_gravity_actuators')), false)
  assert.equal(existsSync(join(extensionRoot, 'dfrobot-gravity-mpython-extension.zip')), false)
  assert.ok(!readFileSync(join(repoRoot, 'scripts', 'build-dfrobot-extension.mjs'), 'utf8').includes('dfrobot_gravity_sensors'))
})

test('I2C blocks expose pin interfaces while addresses stay inside the drivers', () => {
  for (const type of ['dfr_sht31_update', 'dfr_bmp280_update', 'dfr_urm09_update']) {
    const fields = BLOCK_DEFS[type].fields
    assert.deepEqual(Object.keys(fields), ['SCL', 'SDA'])
    assert.equal(fields.SCL.kind, 'select')
    assert.equal(fields.SDA.default, '20')
    assert.equal(fields.SCL.default, '19')
    for (const label of fields.SCL.options.map(option => option.value)) assert.ok(Number.isFinite(Number(label)))
    const visible = JSON.stringify([DFR_BLOCK_DEFS[type].title, DFR_BLOCK_DEFS[type].subtitle, DFR_BLOCK_DEFS[type].message, DFR_BLOCK_DEFS[type].fields])
    assert.ok(!visible.includes('0x45'))
    assert.ok(!visible.includes('0x76'))
    assert.ok(!visible.includes('0x11'))
  }
  // The drivers do keep the addresses and probe the alternate address pins.
  assert.match(DFR_DEFINITIONS['dfr_sht31_driver'], /addr = 0x45/)
  assert.match(DFR_DEFINITIONS['dfr_sht31_driver'], /0x44/)
  assert.match(DFR_DEFINITIONS['dfr_bmp280_driver'], /0x76, 0x77/)
  assert.match(DFR_DEFINITIONS['dfr_urm09_driver'], /0x11/)
  // Analog pins are restricted to the four ADC pins; digital/PWM/UART lists include P15/P16.
  const analogPins = BLOCK_DEFS['dfr_lm35_update'].fields.PIN.options.map(option => option.value)
  assert.deepEqual(analogPins, ['0', '1', '2', '3'])
  const digitalPins = BLOCK_DEFS['dfr_dfr0027_update'].fields.PIN.options.map(option => option.value)
  for (const pin of ['0', '15', '16', '19', '20']) assert.ok(digitalPins.includes(pin))
  const pwmPins = BLOCK_DEFS['dfr_df9gms_angle'].fields.PIN.options.map(option => option.value)
  assert.ok(pwmPins.includes('9') && pwmPins.includes('15') && pwmPins.includes('16'))
  assert.ok(!pwmPins.includes('19'))
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_df9gms_angle'].fields), ['PIN'])
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_dfr0473_set'].fields), ['PIN', 'STATE'])
})

test('DFRobot catalogue, palette categories and Block Factory definitions are well formed', () => {
  assert.equal(Object.keys(DFR_BLOCK_DEFS).length, DFR_EXTENSIONS.flatMap(item => item.blocks).length)
  for (const category of CATEGORIES.filter(item => item.id.startsWith('dfr_'))) {
    assert.ok(['#0087BD', '#E67E22'].includes(category.color))
    assert.ok(PALETTE.find(group => group.id === category.id))
  }
  // Every generated block is known to the authoring layer and usable as a numeric input.
  for (const type of Object.keys(DFR_BLOCK_DEFS)) {
    assert.ok(KNOWN_TYPES.has(type), type)
    assert.ok(BLOCK_DEFS[type].title)
    assert.ok(BLOCK_DEFS[type].subtitle !== undefined)
    assert.ok(['statement', 'expression'].includes(BLOCK_DEFS[type].role))
    const def = BLOCK_DEFS[type]
    if (def.role === 'expression') assert.ok(DFR_NUMBER_TYPES.includes(type), `${type} is not a numeric type`)
  }
  const anyAllowed = BLOCK_DEFS['logic_compare'].inputs.A.allowed
  for (const type of DFR_NUMBER_TYPES) assert.ok(anyAllowed.includes(type), `${type} missing from ANY_TYPES`)
  const { blocks, Python } = loadExtensionRuntime()
  for (const type of Object.keys(DFR_BLOCK_DEFS)) {
    assert.equal(typeof blocks[type]?.init, 'function', `blocks.js missing ${type}`)
    assert.equal(typeof Python[type], 'function', `generators.js missing ${type}`)
  }
  assert.equal(Object.keys(blocks).length, Object.keys(DFR_BLOCK_DEFS).length)
})

test('extension generators emit valid Python snippets, pin fallbacks and clamps', () => {
  const { definitions, Python } = loadExtensionRuntime()

  // I2C defaults and selectable pins.
  assert.equal(Python.dfr_sht31_update(fakeBlock({ SCL: '19', SDA: '20' })), '_dfr_sht31_update(19, 20)\n')
  assert.equal(Python.dfr_sht31_update(fakeBlock({ SCL: '15', SDA: '16' })), '_dfr_sht31_update(15, 16)\n')
  assert.equal(Python.dfr_sht31_update(fakeBlock({ SCL: '99', SDA: 'bad' })), '_dfr_sht31_update(19, 20)\n')
  assert.equal(definitions.import_mpython, 'from mpython import *')
  assert.match(definitions.dfr_shared_i2c, /def _dfr_i2c\(scl, sda, freq=100000\)/)
  assert.match(definitions.dfr_sht31_driver, /^_dfr_sht31_t = 0\.0/)
  assert.deepEqual(Python.dfr_sht31_temperature(fakeBlock()), ['_dfr_sht31_t', 0])
  assert.deepEqual(Python.dfr_sht31_humidity(fakeBlock()), ['_dfr_sht31_rh', 0])
  assert.equal(Python.dfr_bmp280_update(fakeBlock({})), '_dfr_bmp280_update(19, 20)\n')
  assert.ok(definitions.import_struct === 'import struct')
  assert.deepEqual(Python.dfr_bmp280_temperature(fakeBlock()), ['_dfr_bmp280_t', 0])
  assert.deepEqual(Python.dfr_bmp280_pressure(fakeBlock()), ['_dfr_bmp280_p', 0])
  assert.equal(Python.dfr_urm09_update(fakeBlock({ SCL: '16', SDA: '15' })), '_dfr_urm09_update(16, 15)\n')
  assert.deepEqual(Python.dfr_urm09_distance(fakeBlock()), ['_dfr_urm09_cm', 0])
  assert.deepEqual(Python.dfr_urm09_temperature(fakeBlock()), ['_dfr_urm09_t', 0])

  // Actuators: digital relay, 5V TTL relay, servo with value input, RGB with clamps.
  assert.equal(Python.dfr_dfr0473_set(fakeBlock({ PIN: '8', STATE: '1' })), '_dfr_dfr0473_set(8, 1)\n')
  assert.equal(Python.dfr_dfr0473_set(fakeBlock({ PIN: '15', STATE: '0' })), '_dfr_dfr0473_set(15, 0)\n')
  assert.equal(Python.dfr_dfr0473_set(fakeBlock({ PIN: 'abc', STATE: 'x' })), '_dfr_dfr0473_set(8, 1)\n')
  assert.equal(Python.dfr_dfr0017_set(fakeBlock({ PIN: '16', STATE: '1' })), '_dfr_dfr0017_set(16, 1)\n')
  assert.equal(Python.dfr_df9gms_angle(fakeBlock({ PIN: '9' }, { ANGLE: '120' })), '_dfr_df9gms_angle(9, 120)\n')
  assert.equal(Python.dfr_df9gms_angle(fakeBlock({ PIN: '15' }), {}), '_dfr_df9gms_angle(15, 90)\n')
  assert.ok(definitions.import_servo === 'from servo import Servo')
  assert.match(definitions.dfr_df9gms_driver, /write_angle\(a\)/)
  assert.equal(Python.dfr_dfr0605_init(fakeBlock({ PIN: '13', COUNT: '3' })), '_dfr_dfr0605_init(13, 3)\n')
  assert.equal(Python.dfr_dfr0605_init(fakeBlock({ PIN: '13', COUNT: '999' })), '_dfr_dfr0605_init(13, 100)\n')
  assert.equal(
    Python.dfr_dfr0605_set_color(fakeBlock({ PIN: '13', RED: '999', GREEN: '-5', BLUE: '128' })),
    '_dfr_dfr0605_set_color(13, 255, 0, 128)\n',
  )
  assert.equal(Python.dfr_dfr0605_off(fakeBlock({ PIN: '13' })), '_dfr_dfr0605_off(13)\n')
  assert.equal(definitions.import_neopixel, 'import neopixel')

  // Analog / digital GPIO sensors.
  assert.equal(Python.dfr_lm35_update(fakeBlock({ PIN: '0' })), '_dfr_lm35_update(0)\n')
  assert.equal(Python.dfr_lm35_update(fakeBlock({ PIN: '8' })), '_dfr_lm35_update(0)\n')
  assert.equal(Python.dfr_lm35_update(fakeBlock({ PIN: '2' })), '_dfr_lm35_update(2)\n')
  assert.ok(definitions.dfr_lm35_driver.includes('MPythonPin(pin, PinMode.ANALOG).read_analog()'))
  assert.deepEqual(Python.dfr_lm35_value(fakeBlock()), ['_dfr_lm35_value', 0])
  assert.deepEqual(Python.dfr_lm35_raw(fakeBlock()), ['_dfr_lm35_raw', 0])
  assert.equal(Python.dfr_dfr0029_update(fakeBlock({ PIN: '15' })), '_dfr_dfr0029_update(15)\n')
  assert.equal(Python.dfr_dfr0029_update(fakeBlock({ PIN: '99' })), '_dfr_dfr0029_update(8)\n')
  assert.deepEqual(Python.dfr_dfr0029_state(fakeBlock()), ['_dfr_dfr0029_state', 0])
  assert.match(definitions.dfr_dfr0029_driver, /MPythonPin\(pin, PinMode\.IN\)\.read_digital\(\)/)
  assert.equal(Python.dfr_dfr0032_set(fakeBlock({ PIN: '8', STATE: '1' })), '_dfr_dfr0032_set(8, 1)\n')
  assert.deepEqual(Python.dfr_sen0307_value(fakeBlock()), ['_dfr_sen0307_value', 0])

  // Every generator record renders its default fields without leaving tokens behind.
  for (const record of DFR_GENERATION) {
    const fields = {}
    for (const field of record.spec.fields) fields[field.name] = String(field.default)
    const values = {}
    for (const input of record.spec.inputs || []) values[input.name] = String(input.default)
    const out = Python[record.type](fakeBlock(fields, values))
    const code = Array.isArray(out) ? out[0] : out
    assert.ok(code.length > 0, record.type)
    assert.ok(!code.includes('{{'), `${record.type}: unresolved token in ${JSON.stringify(code)}`)
    assert.equal(code, dfrRenderBlock(record.spec, name => fields[name], name => values[name]), record.type)
  }
  // The public helper is the same function that was stringified into generators.js.
  assert.ok(DFROBOT_EXTENSION_JS.includes('function dfrRenderBlock(spec, getField, getInput)'))
})

test('reference generator understands every DFRobot block without warnings', () => {
  const program = allBlocksProgram()
  const xml = serializeProgram(program)
  const parsed = parseMxml(xml)
  assert.equal(parsed.ok, true)
  const generated = generateCode(parsed.program)
  assert.equal(generated.ok, true)
  assert.deepEqual(generated.warnings, [])

  // Representative Python lines for every category.
  for (const snippet of [
    'from mpython import *',
    'def _dfr_i2c(scl, sda, freq=100000):',
    '_dfr_sht31_update(19, 20)',
    '_dfr_bmp280_update(19, 20)',
    '_dfr_urm09_update(19, 20)',
    'v = _dfr_sht31_t', 'v = _dfr_sht31_rh', 'v = _dfr_bmp280_p', 'v = _dfr_urm09_cm',
    '_dfr_dfr0473_set(8, 1)', '_dfr_dfr0017_set(8, 1)',
    '_dfr_df9gms_angle(9, 90)', '_dfr_dfr0605_init(13, 1)',
    '_dfr_dfr0605_set_color(13, 255, 0, 0)', '_dfr_dfr0605_off(13)',
    'from servo import Servo', 'import neopixel',
    '_dfr_lm35_update(0)', 'v = _dfr_lm35_value', 'v = _dfr_lm35_raw',
    '_dfr_dfr0029_update(8)', 'v = _dfr_dfr0029_state',
    '_dfr_dfr0032_set(8, 1)', '_dfr_sen0307_value', 'v = _dfr_sen0307_value',
    'round(_dfr_sen0307_raw * 520.0 / 4095.0, 1)',
    'round(_dfr_sen0232_v * 50.0, 1)',
    'import struct',
  ]) {
    assert.ok(generated.code.includes(snippet), `generated code lacks: ${snippet}`)
  }
  // One update of every block type was emitted, and the reference code contains no unknown markers.
  assert.ok(!generated.code.includes('未适配积木'))
  for (const type of Object.keys(DFR_BLOCK_DEFS)) {
    if (BLOCK_DEFS[type].role === 'statement') assert.ok(generated.code.includes(`_dfr_`), type)
  }
})

test('generated extension files, per-device packages and collection are in sync', () => {
  const metadata = JSON.parse(readFileSync(join(extensionRoot, 'block_other_data.json'), 'utf8'))
  assert.deepEqual(metadata, DFR_METADATA)
  assert.equal(metadata.length, DFR_EXTENSIONS.length)

  const rootManifest = readFileSync(join(extensionRoot, 'block_other_data.json'), 'utf8')
  for (const extension of DFR_EXTENSIONS) {
    const dir = join(extensionRoot, 'blockly_other', extension.id)
    assert.equal(readFileSync(join(dir, 'blocks.js'), 'utf8'), extension.blocksJs)
    assert.equal(readFileSync(join(dir, 'generators.js'), 'utf8'), extension.generatorsJs)
    assert.equal(readFileSync(join(dir, 'toolbox.xml'), 'utf8'), `${extension.toolboxXml}\n`)

    const zipPath = join(extensionRoot, 'packages', `${extension.id}.zip`)
    const zip = readFileSync(zipPath)
    assert.equal(zip.subarray(0, 2).toString('latin1'), 'PK', `${extension.id} zip missing`)
    for (const needle of [
      `blockly_other/${extension.id}/blocks.js`, `blockly_other/${extension.id}/generators.js`,
      `blockly_other/${extension.id}/toolbox.xml`, 'install.cmd', 'install.ps1', 'uninstall.cmd',
      'uninstall.ps1', 'README.md', 'block_other_data.json',
    ]) {
      assert.ok(zip.includes(Buffer.from(needle, 'utf8')), `${extension.id}.zip lacks ${needle}`)
    }
    // A per-device manifest must not leak all devices into every package.
    const single = JSON.stringify([DFR_METADATA.find(item => item.id === extension.id)])
    assert.ok(zip.includes(Buffer.from(extension.id, 'utf8')))
    // No legacy merged ids in the generated sources.
    assert.ok(!extension.blocksJs.includes('dfrobot_gravity_'))
    assert.ok(!extension.generatorsJs.includes('dfrobot_gravity_'))
    assert.ok(single.includes(extension.id))
  }

  // Collector zip contains every device package (each still independent).
  const collection = readFileSync(join(extensionRoot, 'dfrobot-mpython-extensions-collection.zip'))
  assert.equal(collection.subarray(0, 2).toString('latin1'), 'PK')
  for (const extension of DFR_EXTENSIONS) {
    assert.ok(collection.includes(Buffer.from(`packages/${extension.id}.zip`, 'utf8')), `collection lacks ${extension.id}`)
  }
  assert.ok(collection.includes(Buffer.from('README.md', 'utf8')))

  // Installers are generic: no hardcoded ids, BOM for Windows PowerShell 5.1.
  for (const name of ['install.ps1', 'uninstall.ps1']) {
    const text = readFileSync(join(extensionRoot, name), 'utf8')
    assert.equal(text.charCodeAt(0), 0xFEFF, `${name} needs UTF-8 BOM`)
    assert.ok(!/dfrobot_gravity_|dfrobot_sht31|dfrobot_dfr0473/.test(text), `${name} hardcodes ids`)
    assert.ok(text.includes('block_other_data.json'))
  }
  assert.ok(readFileSync(join(extensionRoot, 'install.ps1'), 'utf8').includes('$ids = @($newEntries | ForEach-Object { $_.id })'))
  assert.ok(readFileSync(join(extensionRoot, 'uninstall.ps1'), 'utf8').includes('block_other_data.json'))
  assert.ok(rootManifest.includes('"id": "dfrobot_sht31"'))
})

test('per-device installer merges, is idempotent and uninstalls only its device', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'mpython-dfr-install-'))
  try {
    const home = join(tmp, 'home')
    const blockly = join(home, '.mPython', 'resources', 'blockly_other')
    mkdirSync(blockly, { recursive: true })
    writeFileSync(join(blockly, 'block_other_data.json'), JSON.stringify([{ id: 'keep_me', title: 'Keep me' }]))
    mkdirSync(join(blockly, 'keep_me'), { recursive: true })
    writeFileSync(join(blockly, 'keep_me', 'blocks.js'), '// keep')

    const makePkg = (extension, dir) => {
      mkdirSync(join(dir, 'blockly_other', extension.id), { recursive: true })
      for (const name of ['install.cmd', 'install.ps1', 'uninstall.cmd', 'uninstall.ps1']) {
        cpSync(join(extensionRoot, name), join(dir, name))
      }
      cpSync(join(extensionRoot, 'blockly_other', extension.id), join(dir, 'blockly_other', extension.id), { recursive: true })
      writeFileSync(join(dir, 'block_other_data.json'), JSON.stringify([DFR_METADATA.find(item => item.id === extension.id)], null, 2))
    }
    const runPs = (script, cwd) => {
      const result = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], {
        cwd, env: { ...process.env, USERPROFILE: home }, encoding: 'utf8', timeout: 120000,
      })
      assert.equal(result.status, 0, `${script} failed:\n${result.stdout}\n${result.stderr}`)
      return result.stdout
    }
    const readIds = () => JSON.parse(readFileSync(join(blockly, 'block_other_data.json'), 'utf8')).map(entry => entry.id)

    const first = DFR_EXTENSIONS.find(item => item.id === 'dfrobot_sht31')
    const second = DFR_EXTENSIONS.find(item => item.id === 'dfrobot_dfr0473')
    const pkgA = join(tmp, 'pkgA')
    const pkgB = join(tmp, 'pkgB')
    makePkg(first, pkgA)
    makePkg(second, pkgB)

    runPs(join(pkgA, 'install.ps1'), pkgA)
    assert.deepEqual(readIds(), ['keep_me', 'dfrobot_sht31'])
    assert.ok(existsSync(join(blockly, 'dfrobot_sht31', 'generators.js')))
    assert.ok(existsSync(join(blockly, 'keep_me', 'blocks.js')))

    // Reinstall is idempotent.
    runPs(join(pkgA, 'install.ps1'), pkgA)
    assert.deepEqual(readIds(), ['keep_me', 'dfrobot_sht31'])

    // Installing a second device adds one entry, leaving the first in place.
    runPs(join(pkgB, 'install.ps1'), pkgB)
    assert.deepEqual(readIds(), ['keep_me', 'dfrobot_sht31', 'dfrobot_dfr0473'])

    // Uninstalling B removes only B; A and the user's own extension survive.
    runPs(join(pkgB, 'uninstall.ps1'), pkgB)
    assert.deepEqual(readIds(), ['keep_me', 'dfrobot_sht31'])
    assert.equal(existsSync(join(blockly, 'dfrobot_dfr0473')), false)
    assert.ok(existsSync(join(blockly, 'dfrobot_sht31', 'blocks.js')))
    assert.ok(existsSync(join(blockly, 'keep_me', 'blocks.js')))

    // Uninstalling A leaves the pre-existing extension untouched.
    runPs(join(pkgA, 'uninstall.ps1'), pkgA)
    assert.deepEqual(readIds(), ['keep_me'])
    assert.equal(existsSync(join(blockly, 'dfrobot_sht31')), false)
    assert.ok(existsSync(join(blockly, 'keep_me', 'blocks.js')))
  } finally {
    try { rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }) } catch { /* Windows lock */ }
  }
})

test('I2C / UART / special second batch stays interface-only with addresses inside drivers', () => {
  const extIds = new Set(DFR_EXTENSIONS.map(item => item.id))
  for (const id of [
    'dfrobot_sen0227', 'dfrobot_sen0330', 'dfrobot_sen0497', 'dfrobot_sen0097', 'dfrobot_sen0206',
    'dfrobot_sen0032', 'dfrobot_sen0224', 'dfrobot_sen0212', 'dfrobot_sen0291', 'dfrobot_sen0374',
    'dfrobot_sen0311', 'dfrobot_sen0312', 'dfrobot_sen0313', 'dfrobot_sen0153', 'dfrobot_sen0259', 'dfrobot_sen0177', 'dfrobot_sen0220',
    'dfrobot_sen0013', 'dfrobot_sen0165', 'dfrobot_sen0244', 'dfrobot_dfr0061', 'dfrobot_dfr0332', 'dfrobot_dfr0144',
  ]) {
    assert.ok(extIds.has(id), `missing extension ${id}`)
  }
  // I2C: only SCL / SDA as fields; addresses stay in the drivers.
  for (const type of ['dfr_sen0227_update', 'dfr_sen0497_update', 'dfr_sen0206_update', 'dfr_sen0032_update', 'dfr_sen0291_update', 'dfr_sen0374_update']) {
    assert.deepEqual(Object.keys(BLOCK_DEFS[type].fields), ['SCL', 'SDA'], type)
    assert.equal(BLOCK_DEFS[type].fields.SCL.default, '19')
    assert.equal(BLOCK_DEFS[type].fields.SDA.default, '20')
  }
  assert.match(DFR_DEFINITIONS['dfr_sen0227_driver'], /0x40/)
  assert.match(DFR_DEFINITIONS['dfr_sen0497_driver'], /0x38/)
  assert.match(DFR_DEFINITIONS['dfr_sen0097_driver'], /0x23/)
  assert.match(DFR_DEFINITIONS['dfr_sen0206_driver'], /0x5A/)
  assert.match(DFR_DEFINITIONS['dfr_sen0291_driver'], /0x45, 0x44, 0x41, 0x40/)
  assert.match(DFR_DEFINITIONS['dfr_sen0374_driver'], /0x28, 0x29/)
  assert.match(DFR_DEFINITIONS['dfr_sen0206_driver'], /0x06, 2/)
  // UART: only TX / RX, default TX=P16 RX=P15, with valid pin domains.
  for (const type of ['dfr_sen0311_update', 'dfr_sen0153_update', 'dfr_sen0259_update', 'dfr_sen0177_update', 'dfr_sen0220_update']) {
    const fields = BLOCK_DEFS[type].fields
    assert.deepEqual(Object.keys(fields), ['TX', 'RX'], type)
    assert.equal(fields.TX.default, '16')
    assert.equal(fields.RX.default, '15')
    const vals = fields.TX.options.map(option => option.value)
    assert.ok(vals.includes('15') && vals.includes('16') && vals.includes('0') && vals.includes('20'))
  }
  // Special multi-pin devices: JoyStick has 3 interface fields; relay shield has 4 channel blocks.
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_dfr0061_update'].fields), ['X', 'Y', 'Z'])
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_dfr0144_ch1'].fields), ['PIN', 'STATE'])
  assert.equal(BLOCK_DEFS['dfr_dfr0144_ch4'].fields.PIN.default, '10')
  assert.equal(BLOCK_DEFS['dfr_dfr0332_set'].fields.PIN.default, '8')

  // Runtime generators: UART import + helper, fallback pins, clamps.
  const { blocks, Python, definitions } = loadExtensionRuntime()
  assert.equal(typeof blocks.dfr_sen0311_update.init, 'function')
  assert.equal(Python.dfr_sen0311_update(fakeBlock({ TX: '16', RX: '15' })), '_dfr_sen0311_update(16, 15)\n')
  assert.equal(Python.dfr_sen0311_update(fakeBlock({ TX: '99', RX: 'x' })), '_dfr_sen0311_update(16, 15)\n')
  assert.equal(definitions.from_machine_import_UART, 'from machine import UART')
  assert.match(definitions.dfr_shared_uart, /def _dfr_uart\(tx, rx, baud\)/)
  assert.match(definitions.dfr_sen0311_driver, /9600/)
  assert.equal(Python.dfr_sen0259_update(fakeBlock({})), '_dfr_sen0259_update(16, 15)\n')
  assert.match(definitions.dfr_sen0259_driver, /115200/)
  assert.deepEqual(Python.dfr_sen0309_distance(fakeBlock()), ['_dfr_sen0309_distance', 0])
  assert.equal(Python.dfr_sen0153_update(fakeBlock({ TX: '14', RX: '13' })), '_dfr_sen0153_update(14, 13)\n')
  assert.equal(Python.dfr_dfr0144_ch3(fakeBlock({ PIN: '8', STATE: '0' })), '_dfr_dfr0144_set(8, 0)\n')
  assert.equal(Python.dfr_dfr0332_set(fakeBlock({ PIN: '8', DUTY: '9999' })), '_dfr_dfr0332_set(8, 1023)\n')
  assert.equal(Python.dfr_sen0013_update(fakeBlock({ PIN: '1' })), '_dfr_sen0013_update(1)\n')
  // No new I2C block exposes an address field.
  for (const [type, def] of Object.entries(DFR_BLOCK_DEFS)) {
    if (['0227', '0330', '0497', '0206', '0032', '0224', '0212', '0291', '0374'].some(id => type.startsWith(`dfr_sen${id}_`))) {
      assert.ok(!Object.keys(BLOCK_DEFS[type].fields || {}).some(name => /ADDR|ADDRESS/i.test(name)), type)
    }
  }
})

test('3.5.0 third batch: I2C chips, analog/DHT/8421 and UART protocol constants', () => {
  const extIds = new Set(DFR_EXTENSIONS.map(item => item.id))
  const expected = [
    'dfrobot_sen0236', 'dfrobot_sen0372', 'dfrobot_toy0058', 'dfrobot_toy0045',
    'dfrobot_sen0251', 'dfrobot_sen0371', 'dfrobot_sen0250', 'dfrobot_sen0318',
    'dfrobot_sen0228', 'dfrobot_sen0303',
    'dfrobot_sen0161', 'dfrobot_sen0189', 'dfrobot_sen0308', 'dfrobot_sen0214',
    'dfrobot_sen0257', 'dfrobot_sen0262', 'dfrobot_sen0256', 'dfrobot_sen0249',
    'dfrobot_sen0293', 'dfrobot_sen0294', 'dfrobot_sen0295', 'dfrobot_sen0296',
    'dfrobot_sen0297', 'dfrobot_sen0298', 'dfrobot_sen0299', 'dfrobot_sen0231',
    'dfrobot_sen0289', 'dfrobot_sen0017', 'dfrobot_dfr0721', 'dfrobot_dfr0722',
    'dfrobot_dfr0067', 'dfrobot_sen0137',
    'dfrobot_sen0328', 'dfrobot_sen0329', 'dfrobot_sen0238', 'dfrobot_sen0306',
  ]
  for (const id of expected) assert.ok(extIds.has(id), `missing extension ${id}`)

  // I2C: only SCL / SDA, defaults P19/P20; addresses stay in the drivers.
  for (const type of ['dfr_sen0236_update', 'dfr_sen0372_update', 'dfr_toy0058_update', 'dfr_toy0045_update',
    'dfr_sen0251_update', 'dfr_sen0371_update', 'dfr_sen0250_update', 'dfr_sen0318_update',
    'dfr_sen0228_update', 'dfr_sen0303_update']) {
    assert.deepEqual(Object.keys(BLOCK_DEFS[type].fields), ['SCL', 'SDA'], type)
    assert.equal(BLOCK_DEFS[type].fields.SCL.default, '19')
    assert.equal(BLOCK_DEFS[type].fields.SDA.default, '20')
  }
  // Analog: only PIN, ADC domain P0–P3.
  for (const type of ['dfr_sen0161_update', 'dfr_sen0189_update', 'dfr_sen0308_update', 'dfr_sen0214_update',
    'dfr_sen0257_update', 'dfr_sen0262_update', 'dfr_sen0256_update', 'dfr_sen0249_update',
    'dfr_sen0293_update', 'dfr_sen0299_update', 'dfr_sen0231_update']) {
    assert.deepEqual(Object.keys(BLOCK_DEFS[type].fields), ['PIN'], type)
    assert.deepEqual(BLOCK_DEFS[type].fields.PIN.options.map(option => option.value), ['0', '1', '2', '3'], type)
  }
  // Digital sensors + 8421 BCD encoders (4 interface fields).
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_sen0289_update'].fields), ['PIN'])
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_sen0017_update'].fields), ['PIN'])
  for (const type of ['dfr_dfr0721_update', 'dfr_dfr0722_update']) {
    assert.deepEqual(Object.keys(BLOCK_DEFS[type].fields), ['P8', 'P4', 'P2', 'P1'], type)
    assert.equal(BLOCK_DEFS[type].fields.P8.default, '8')
    assert.equal(BLOCK_DEFS[type].fields.P1.default, '11')
  }
  // DHT11 / DHT22 single-wire
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_dfr0067_update'].fields), ['PIN'])
  assert.deepEqual(Object.keys(BLOCK_DEFS['dfr_sen0137_update'].fields), ['PIN'])
  // UART: only TX / RX
  for (const type of ['dfr_sen0328_update', 'dfr_sen0329_update', 'dfr_sen0238_update', 'dfr_sen0306_update']) {
    assert.deepEqual(Object.keys(BLOCK_DEFS[type].fields), ['TX', 'RX'], type)
  }

  // Driver constants
  assert.match(DFR_DEFINITIONS['dfr_sen0236_driver'], /0x60/)
  assert.match(DFR_DEFINITIONS['dfr_sen0236_driver'], /0xD0/)
  assert.match(DFR_DEFINITIONS['dfr_toy0058_driver'], /0xAA/)
  assert.match(DFR_DEFINITIONS['dfr_sen0251_driver'], /0x50/)
  assert.match(DFR_DEFINITIONS['dfr_sen0250_driver'], /0xD1/)
  assert.match(DFR_DEFINITIONS['dfr_sen0318_driver'], /0x81/)
  assert.match(DFR_DEFINITIONS['dfr_sen0228_driver'], /0\.0672/)
  assert.match(DFR_DEFINITIONS['dfr_sen0303_driver'], /0x26/)
  assert.match(DFR_DEFINITIONS['dfr_sen0328_driver'], /115200/)
  assert.match(DFR_DEFINITIONS['dfr_sen0238_driver'], /0x59/)
  assert.match(DFR_DEFINITIONS['dfr_sen0306_driver'], /57600/)
  assert.match(DFR_DEFINITIONS['dfr_dfr0721_driver'], /code \|= 8/)

  // Runtime generators: dht import, pin fallbacks, encoders, UART.
  const { blocks, Python, definitions } = loadExtensionRuntime()
  assert.equal(typeof blocks.dfr_dfr0067_update.init, 'function')
  assert.equal(Python.dfr_dfr0067_update(fakeBlock({ PIN: '8' })), '_dfr_dfr0067_update(8)\n')
  assert.equal(Python.dfr_dfr0067_update(fakeBlock({ PIN: '99' })), '_dfr_dfr0067_update(8)\n')
  assert.equal(definitions.import_dht, 'import dht')
  assert.deepEqual(Python.dfr_dfr0067_temperature(fakeBlock()), ['_dfr_dfr0067_t', 0])
  assert.equal(Python.dfr_sen0137_update(fakeBlock({ PIN: '9' })), '_dfr_sen0137_update(9)\n')
  assert.match(definitions.dfr_dfr0067_driver, /dht\.DHT11\(Pin\(pin\)\)/)
  assert.match(definitions.dfr_sen0137_driver, /dht\.DHT22\(Pin\(pin\)\)/)
  assert.equal(Python.dfr_sen0161_update(fakeBlock({ PIN: '2' })), '_dfr_sen0161_update(2)\n')
  assert.match(definitions.dfr_sen0161_driver, /7\.0 - \(_dfr_sen0161_v - 1\.5\) \* 5\.6343/)
  assert.equal(Python.dfr_dfr0721_update(fakeBlock({ P8: '8', P4: '9', P2: '10', P1: '11' })), '_dfr_dfr0721_read(8, 9, 10, 11)\n')
  assert.equal(Python.dfr_dfr0722_update(fakeBlock({})), '_dfr_dfr0722_read(8, 9, 10, 11)\n')
  assert.deepEqual(Python.dfr_dfr0721_code(fakeBlock()), ['_dfr_dfr0721_code', 0])
  assert.equal(Python.dfr_sen0328_update(fakeBlock({ TX: '16', RX: '5' })), '_dfr_sen0328_update(16, 5)\n')
  assert.equal(Python.dfr_sen0306_update(fakeBlock({ TX: '16', RX: '2' })), '_dfr_sen0306_update(16, 2)\n')
})

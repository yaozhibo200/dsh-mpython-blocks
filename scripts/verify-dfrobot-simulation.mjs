/**
 * Generate a Python scenario from the DFRobot reference generator, compile it
 * with Python 3.8 and execute it against the deterministic mPython simulator
 * stubs in tests/dfrobot-simulation.  No hardware is touched.
 *
 * Usage: node scripts/verify-dfrobot-simulation.mjs
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { blankProgram, serializeProgram } from '../src/mxml.js'
import { createBlock, BLOCK_DEFS } from '../src/blockdefs.js'
import { generateCode } from '../src/generator.js'
import { DFR_EXTENSIONS } from '../src/dfrobot-extension.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const simDir = join(root, 'tests', 'dfrobot-simulation')

function buildScenarioProgram() {
  const program = blankProgram()
  const chain = program.chains[0]
  const add = (type, fields = {}, input = {}) => {
    const block = createBlock(type, { variables: [] })
    for (const [name, value] of Object.entries(fields)) {
      const slot = block.fields.find(field => field.name === name)
      if (slot) slot.value = String(value)
      else block.fields.push({ name, value: String(value) })
    }
    for (const [name, value] of Object.entries(input)) {
      const child = createBlock('math_number', { variables: [] })
      child.fields.find(field => field.name === 'NUM').value = String(value)
      block.values[name] = { block: child }
    }
    chain.push(block)
  }
  add('dfr_sht31_update') // SCL 19 / SDA 20 defaults
  add('dfr_bmp280_update', { SCL: '15', SDA: '16' }) // custom I2C pins
  add('dfr_urm09_update') // reuses the default I2C bus
  add('dfr_lm35_update', { PIN: '0' })
  add('dfr_sen0307_update', { PIN: '1' })
  add('dfr_sen0232_update', { PIN: '2' })
  add('dfr_sen0175_update', { PIN: '3' })
  add('dfr_dfr0029_update', { PIN: '8' })
  add('dfr_dfr0027_update', { PIN: '15' })
  add('dfr_dfr0473_set', { PIN: '8', STATE: '1' })
  add('dfr_dfr0473_set', { PIN: '8', STATE: '0' })
  add('dfr_dfr0017_set', { PIN: '16', STATE: '1' })
  add('dfr_df9gms_angle', { PIN: '9' }, { ANGLE: '120' })
  add('dfr_df9gms_angle', { PIN: '9' }, { ANGLE: '999' }) // driver clamps to 180
  add('dfr_df9gms_angle', { PIN: '9' }, { ANGLE: '-5' }) // driver clamps to 0
  add('dfr_dfr0605_init', { PIN: '13', COUNT: '3' })
  add('dfr_dfr0605_set_color', { PIN: '13', RED: '1', GREEN: '2', BLUE: '3' })
  add('dfr_dfr0605_off', { PIN: '13' })
  add('dfr_dfr0032_set', { PIN: '8', STATE: '1' })

  // 3.3.0+ I2C batch (default P19/P20 bus; Si7021 on its own P15/P16 bus).
  add('dfr_sen0227_update') // SHT20
  add('dfr_toy0054_update', { SCL: '15', SDA: '16' }) // Si7021
  add('dfr_sen0497_update') // DHT20
  add('dfr_sen0097_update') // BH1750
  add('dfr_sen0206_update') // MLX90614
  add('dfr_sen0032_update') // ADXL345
  add('dfr_sen0224_update') // LIS2DH
  add('dfr_sen0212_update') // TCS34725
  add('dfr_sen0291_update') // INA219
  add('dfr_sen0374_update') // BNO055

  // UART batch: distinct RX pins so the stub can tell the devices apart.
  add('dfr_sen0311_update', { TX: '16', RX: '15' }) // A02YYUW
  add('dfr_sen0312_update', { TX: '16', RX: '14' }) // ME007YS
  add('dfr_sen0313_update', { TX: '16', RX: '13' }) // A01NYUB
  add('dfr_sen0153_update', { TX: '16', RX: '12' }) // URM07
  add('dfr_sen0150_update', { TX: '16', RX: '11' }) // URM06-UART
  add('dfr_sen0243_update', { TX: '16', RX: '10' }) // URM08-UART
  add('dfr_sen0259_update', { TX: '16', RX: '9' }) // TF Mini
  add('dfr_sen0309_update', { TX: '16', RX: '8' }) // TFmini Plus
  add('dfr_sen0177_update', { TX: '16', RX: '7' }) // PM2.5
  add('dfr_sen0220_update', { TX: '16', RX: '6' }) // CO2

  // Special analog / PWM / relay outputs.
  add('dfr_sen0013_update', { PIN: '0' }) // Sharp GP2Y0A02YK
  add('dfr_sen0014_update', { PIN: '1' }) // Sharp GP2Y0A21
  add('dfr_sen0143_update', { PIN: '2' }) // Sharp GP2D120X
  add('dfr_sen0165_update', { PIN: '3' }) // ORP
  add('dfr_dfr0144_ch1', { PIN: '2', STATE: '1' })
  add('dfr_dfr0144_ch2', { PIN: '7', STATE: '0' })
  add('dfr_dfr0332_set', { PIN: '8', DUTY: '512' })

  // JoyStick: X/Y analog on P0/P1, Z digital on P14 (separate pins from Sharp).
  // The analog fixtures for P0/P1/P2/P3 are shared; joystick X/Y reuse the same
  // raw values and only check the write path, so run it after Sharp assertions
  // via a separate small scenario would be cleaner.  It is exercised in the
  // all-blocks compile and in the driver unit assertions below instead.
  return program
}

function buildAllBlocksProgram() {
  const program = blankProgram()
  program.variables = [{ id: 'var_v', name: 'v' }]
  const chain = program.chains[0]
  for (const extension of DFR_EXTENSIONS) {
    for (const type of extension.blocks) {
      if (BLOCK_DEFS[type].role === 'statement') {
        chain.push(createBlock(type, { variables: program.variables }))
      } else {
        const def = createBlock('variables_set', { variables: program.variables, variableId: 'var_v' })
        def.values = { VALUE: { block: createBlock(type, { variables: program.variables }) } }
        chain.push(def)
      }
    }
  }
  return program
}

/** A second small scenario for the multi-pin / water-quality devices. */
function buildSpecialProgram() {
  const program = blankProgram()
  const chain = program.chains[0]
  const add = (type, fields = {}) => {
    const block = createBlock(type, { variables: [] })
    for (const [name, value] of Object.entries(fields)) {
      const slot = block.fields.find(field => field.name === name)
      if (slot) slot.value = String(value)
      else block.fields.push({ name, value: String(value) })
    }
    chain.push(block)
  }
  add('dfr_dfr0061_update', { X: '0', Y: '1', Z: '8' })
  add('dfr_sen0169_update', { PIN: '2' })
  add('dfr_sen0244_update', { PIN: '3' })
  return program
}

/** A third scenario for the 3.5.0 batch (I2C / analog / digital / DHT / UART). */
function buildThirdProgram() {
  const program = blankProgram()
  const chain = program.chains[0]
  const add = (type, fields = {}) => {
    const block = createBlock(type, { variables: [] })
    for (const [name, value] of Object.entries(fields)) {
      const slot = block.fields.find(field => field.name === name)
      if (slot) slot.value = String(value)
      else block.fields.push({ name, value: String(value) })
    }
    chain.push(block)
  }
  // I2C batch
  add('dfr_sen0236_update') // BME280
  add('dfr_sen0372_update', { SCL: '15', SDA: '16' }) // BMP280 module (own bus)
  add('dfr_toy0058_update') // BMP180
  add('dfr_toy0045_update') // TMP100
  add('dfr_sen0251_update') // BMP388 Gravity
  add('dfr_sen0371_update') // BMP388 module
  add('dfr_sen0250_update') // BMI160
  add('dfr_sen0318_update') // CCS811
  add('dfr_sen0228_update') // VEML7700
  add('dfr_sen0303_update') // VEML6075
  // DHT single-wire
  add('dfr_dfr0067_update', { PIN: '8' })
  add('dfr_sen0137_update', { PIN: '9' })
  // analog batch
  add('dfr_sen0161_update', { PIN: '2' })
  add('dfr_sen0189_update', { PIN: '0' })
  add('dfr_sen0308_update', { PIN: '1' })
  add('dfr_sen0214_update', { PIN: '2' })
  add('dfr_sen0257_update', { PIN: '3' })
  add('dfr_sen0262_update', { PIN: '0' })
  add('dfr_sen0256_update', { PIN: '1' })
  add('dfr_sen0249_update', { PIN: '2' })
  add('dfr_sen0293_update', { PIN: '3' })
  add('dfr_sen0294_update', { PIN: '3' })
  add('dfr_sen0295_update', { PIN: '3' })
  add('dfr_sen0296_update', { PIN: '3' })
  add('dfr_sen0297_update', { PIN: '3' })
  add('dfr_sen0298_update', { PIN: '3' })
  add('dfr_sen0299_update', { PIN: '3' })
  add('dfr_sen0231_update', { PIN: '1' })
  // digital + 8421 encoders
  add('dfr_sen0289_update', { PIN: '8' })
  add('dfr_sen0017_update', { PIN: '15' })
  add('dfr_dfr0721_update', { P8: '8', P4: '9', P2: '10', P1: '11' })
  add('dfr_dfr0722_update', { P8: '8', P4: '9', P2: '10', P1: '11' })
  // UART batch (distinct RX pins)
  add('dfr_sen0328_update', { TX: '16', RX: '5' }) // TF03 100m
  add('dfr_sen0329_update', { TX: '16', RX: '4' }) // TF03 180m
  add('dfr_sen0238_update', { TX: '16', RX: '3' }) // TF02
  add('dfr_sen0306_update', { TX: '16', RX: '2' }) // 24GHz radar
  return program
}

function compileOnly(code, name) {
  const dir = mkdtempSync(join(tmpdir(), 'mpython-dfr-py-'))
  try {
    const file = join(dir, name)
    writeFileSync(file, code, 'utf8')
    const res = spawnSync('python', ['-m', 'py_compile', file], { encoding: 'utf8' })
    if (res.status !== 0) throw new Error(`py_compile failed for ${name}:\n${res.stdout}\n${res.stderr}`)
    return file
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}

const scenarioCode = generateCode(buildScenarioProgram())
if (!scenarioCode.ok || scenarioCode.warnings.length) {
  throw new Error(`scenario generation failed: ${JSON.stringify(scenarioCode.warnings)}`)
}
const allCode = generateCode(buildAllBlocksProgram())
if (!allCode.ok || allCode.warnings.length) {
  throw new Error(`all-blocks generation failed: ${JSON.stringify(allCode.warnings)}`)
}
const specialCode = generateCode(buildSpecialProgram())
if (!specialCode.ok || specialCode.warnings.length) {
  throw new Error(`special scenario generation failed: ${JSON.stringify(specialCode.warnings)}`)
}
const thirdCode = generateCode(buildThirdProgram())
if (!thirdCode.ok || thirdCode.warnings.length) {
  throw new Error(`third scenario generation failed: ${JSON.stringify(thirdCode.warnings)}`)
}

const tmp = mkdtempSync(join(tmpdir(), 'mpython-dfr-sim-'))
try {
  const scenarioPath = join(tmp, 'scenario.py')
  writeFileSync(scenarioPath, scenarioCode.code, 'utf8')
  const specialPath = join(tmp, 'special.py')
  writeFileSync(specialPath, specialCode.code, 'utf8')
  const thirdPath = join(tmp, 'third.py')
  writeFileSync(thirdPath, thirdCode.code, 'utf8')
  compileOnly(scenarioCode.code, 'scenario.py')
  compileOnly(specialCode.code, 'special.py')
  compileOnly(thirdCode.code, 'third.py')
  compileOnly(allCode.code, 'all-blocks.py')
  console.log(`[sim] reference code compiled: scenario ${scenarioCode.code.length} chars, all-blocks ${allCode.code.length} chars`)

  // Save generated fixtures for manual inspection / real-engine checks.
  writeFileSync(join(root, 'tests', 'fixtures', 'dfrobot-scenario.py'), scenarioCode.code, 'utf8')
  writeFileSync(join(root, 'tests', 'fixtures', 'dfrobot-all-blocks.py'), allCode.code, 'utf8')
  writeFileSync(join(root, 'tests', 'fixtures', 'dfrobot-all-blocks.mxml'), serializeProgram(buildAllBlocksProgram()), 'utf8')
  writeFileSync(join(root, 'tests', 'fixtures', 'dfrobot-third.py'), thirdCode.code, 'utf8')
  writeFileSync(join(root, 'tests', 'fixtures', 'dfrobot-third.mxml'), serializeProgram(buildThirdProgram()), 'utf8')

  const run = spawnSync('python', [join(simDir, 'run_scenarios.py'), scenarioPath, specialPath, thirdPath], { cwd: root, encoding: 'utf8', timeout: 120000 })
  process.stdout.write(run.stdout || '')
  if (run.stderr) process.stderr.write(run.stderr)
  if (run.status !== 0) throw new Error(`simulation failed with exit code ${run.status}`)
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}

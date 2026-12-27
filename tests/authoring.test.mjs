import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

import { parseMxml, serializeProgram, countBlocks } from '../src/mxml.js'
import {
  applyOps, refreshRefs, outlineProgram, summarizeProgram, walkActiveBlocks,
} from '../src/authoring.js'
import { getIfBranches } from '../src/model.js'
import { generateCode } from '../src/generator.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const sampleXml = readFileSync(join(root, 'assets', 'from-network-time.mxml'), 'utf8')
const expectedDemoCode = readFileSync(join(here, 'fixtures', 'mpython-aliyun-code.txt'), 'utf8')

function parseSample() {
  const parsed = parseMxml(sampleXml)
  assert.equal(parsed.ok, true)
  return parsed.program
}

function freshRefs(program) {
  return refreshRefs(program, {}, 1)
}

function blocksOfType(program, type) {
  const result = []
  walkActiveBlocks(program, block => { if (block.type === type) result.push(block) })
  return result
}

function refFor(program, refs, type, nth = 0) {
  const block = blocksOfType(program, type)[nth]
  assert.ok(block, `expected a ${type} block at index ${nth}`)
  return refs[block.id]
}

function apply(program, state, ops) {
  const result = applyOps(program, state, ops)
  return { program: result.program, state: { refs: result.refs, nextRef: result.nextRef }, ...result }
}

test('outline exposes stable refs, nested inputs and slots for editing', () => {
  const program = parseSample()
  const state = freshRefs(program)
  assert.equal(Object.keys(state.refs).length, 18)
  assert.ok(state.nextRef >= 19)
  const outline = outlineProgram(program, state.refs)
  const text = outline.join('\n')
  assert.match(text, /b1\s+主程序/)
  assert.match(text, /b3\s+\[名称 ssid\] 文本 “wifi”/)
  assert.match(text, /b7\s+一直重复/)
  assert.match(text, /\[重复执行 · DO\]/)
  assert.match(text, /b8\s+同步网络时间 · 时区\(timezone\)=8 · 授时服务器\(server\)=time\.windows\.com/)
  assert.match(text, /\[分支 1 · 条件 IF0 · 执行 DO0\]/)
  assert.ok(text.includes('b18'))
  // Refs stay put across a refresh of the same block tree.
  const again = refreshRefs(program, state.refs, state.nextRef)
  assert.deepEqual(again.refs, state.refs)
  assert.equal(again.nextRef, state.nextRef)
})

test('set_field edits real fields and describes literal edits in their input context', () => {
  let program = parseSample()
  let state = freshRefs(program)
  let result = apply(program, state, [{ kind: 'set_field', block_type: 'mpython_ntptime_settime', field: 'server', value: 'ntp.aliyun.com' }])
  program = result.program
  state = result.state
  assert.equal(result.changes[0], '「同步网络时间」的 授时服务器(server)：“time.windows.com” → “ntp.aliyun.com”')
  assert.equal(blocksOfType(program, 'mpython_ntptime_settime')[0].fields.find(f => f.name === 'server').value, 'ntp.aliyun.com')

  result = apply(program, state, [{ kind: 'set_field', block_type: 'text', nth: 0, field: 'TEXT', value: 'HomeNet' }])
  program = result.program
  state = result.state
  assert.equal(result.changes[0], '「连接 Wi-Fi」的「名称」：“wifi” → “HomeNet”')
  assert.equal(blocksOfType(program, 'mpython_init_wifi')[0].values.ssid.shadow.fields.find(f => f.name === 'TEXT').value, 'HomeNet')
  // Unknown fields and invalid select values are rejected with helpful messages.
  assert.throws(() => applyOps(program, state, [{ kind: 'set_field', ref: state.refs[blocksOfType(program, 'mpython_ntptime_settime')[0].id], field: 'nope', value: 'x' }]), /没有字段 nope/)
  assert.throws(() => applyOps(program, state, [{ kind: 'set_field', block_type: 'mpython_ntptime_settime', field: 'timezone', value: '99' }]), /可选值：-12/)
  assert.throws(() => applyOps(program, state, [{ kind: 'set_field', ref: 'b999', field: 'TEXT', value: 'x' }]), /找不到 ref=b999/)
})

test('add_block / set_input produce the same MicroPython mPython itself generates', () => {
  let program = parseSample()
  let state = freshRefs(program)
  let result = apply(program, state, [{ kind: 'set_field', block_type: 'mpython_ntptime_settime', field: 'server', value: 'ntp.aliyun.com' }])
  program = result.program
  state = result.state

  const repeatRef = refFor(program, state.refs, 'controls_repeat_forever')
  result = apply(program, state, [{
    kind: 'add_block', type: 'mpython_display_DispChar_5lines', parent_ref: repeatRef, slot: 'DO',
    fields: { TEXTMODE: '1', AUTORETURN: 'False' },
  }])
  program = result.program
  state = result.state
  assert.match(result.changes[0], /添加「OLED 行显示」（新 ref b\d+）/)
  const newRef = result.changes[0].match(/新 ref (b\d+)/)[1]

  result = apply(program, state, [
    { kind: 'set_input', ref: newRef, input: 'DispChar_5lines', type: 'mpython_4_lines', fields: { mpython_4_lines: '3' } },
    { kind: 'set_input', ref: newRef, input: 'message', type: 'text', value: '时间已同步' },
  ])
  program = result.program
  state = result.state
  assert.equal(result.changes.length, 2)
  assert.match(result.changes[0], /行号/)
  assert.match(result.changes[1], /时间已同步/)

  const summary = summarizeProgram(program)
  assert.equal(summary.activeBlockCount, 21)
  assert.equal(summary.statementCount, 11)
  assert.equal(countBlocks(program), 23) // the two hidden text shadows remain in the XML
  const code = generateCode(program)
  assert.equal(code.ok, true)
  assert.equal(code.code, expectedDemoCode, 'preview must match mPython 0.8.8 output byte for byte')
  assert.equal(code.code.includes("ntp.aliyun.com"), true)
  assert.equal(code.code.includes("oled.DispChar(str('时间已同步'), 0, 32, 1)"), true)
  // The edited project still round-trips through the XML parser.
  assert.equal(isDeepStrictEqual(program, parseMxml(serializeProgram(program)).program), true)
})

test('if/elseif/else branches can be added, removed and filled with real DO/ELSE slots', () => {
  let program = parseSample()
  let state = freshRefs(program)
  const ifRef = refFor(program, state.refs, 'controls_if')
  let result = apply(program, state, [{ kind: 'toggle_if_else', ref: ifRef }])
  program = result.program
  state = result.state
  let ifBlock = blocksOfType(program, 'controls_if')[0]
  assert.equal(getIfBranches(ifBlock).hasElse, true)
  assert.equal(getIfBranches(ifBlock).branchCount, 1)

  result = apply(program, state, [{ kind: 'add_block', type: 'mpython_display_Show', parent_ref: ifRef, slot: 'ELSE' }])
  program = result.program
  state = result.state
  assert.equal(getIfBranches(blocksOfType(program, 'controls_if')[0]).elseBody.length, 1)

  result = apply(program, state, [{ kind: 'add_if_branch', ref: ifRef }])
  program = result.program
  state = result.state
  assert.equal(getIfBranches(blocksOfType(program, 'controls_if')[0]).branchCount, 2)

  result = apply(program, state, [{ kind: 'add_block', type: 'mpython_display_Show', parent_ref: ifRef, slot: 'DO1' }])
  program = result.program
  state = result.state
  let parsed = parseMxml(serializeProgram(program)).program
  ifBlock = blocksOfType(parsed, 'controls_if')[0]
  let info = getIfBranches(ifBlock)
  assert.equal(info.branchCount, 2)
  assert.equal(info.hasElse, true)
  assert.equal(info.branches[1].body.length, 1)
  assert.equal(info.elseBody.length, 1)
  assert.equal(ifBlock.mutation.attrs.elseif, '1')
  assert.equal(ifBlock.mutation.attrs.else, '1')
  assert.ok(serializeProgram(program).includes('<statement name="ELSE">'))

  result = apply(program, state, [{ kind: 'remove_if_branch', ref: ifRef, branch: 0 }])
  program = result.program
  state = result.state
  info = getIfBranches(blocksOfType(program, 'controls_if')[0])
  assert.equal(info.branchCount, 1)
  assert.equal(info.hasElse, true)
  assert.equal(info.elseBody.length, 1)
  parsed = parseMxml(serializeProgram(program)).program
  assert.equal(getIfBranches(blocksOfType(parsed, 'controls_if')[0]).hasElse, true)

  result = apply(program, state, [{ kind: 'toggle_if_else', ref: ifRef }])
  assert.equal(getIfBranches(blocksOfType(result.program, 'controls_if')[0]).hasElse, false)
})

test('set_input can swap condition expressions and variables survive round-trip', () => {
  let program = parseSample()
  let state = freshRefs(program)
  const ifRef = refFor(program, state.refs, 'controls_if')
  let result = apply(program, state, [{ kind: 'set_input', ref: ifRef, input: 'IF0', type: 'logic_compare' }])
  program = result.program
  state = result.state
  const condition = blocksOfType(program, 'controls_if')[0].values.IF0.block
  assert.equal(condition.type, 'logic_compare')
  assert.equal(condition.values.A.shadow.fields[0].value, '0')

  result = apply(program, state, [
    { kind: 'add_variable', value: 'count' },
    { kind: 'add_block', type: 'variables_set' },
    { kind: 'set_field', block_type: 'logic_compare', field: 'OP', value: 'GT' },
  ])
  program = result.program
  assert.equal(blocksOfType(program, 'math_number').length >= 2, true)
  assert.ok(summarizeProgram(program).variables.includes('count'))
  const reparsed = parseMxml(serializeProgram(program))
  assert.equal(reparsed.ok, true)
  assert.ok(summarizeProgram(reparsed.program).variables.includes('count'))
})

test('duplicate / move / delete work and structural changes stay serialisable', () => {
  let program = parseSample()
  let state = freshRefs(program)
  const showRef = refFor(program, state.refs, 'mpython_display_Show')
  let result = apply(program, state, [{ kind: 'duplicate_block', ref: showRef }])
  program = result.program
  state = result.state
  const newRef = result.changes[0].match(/新 ref (b\d+)/)[1]
  assert.match(result.changes[0], /复制「OLED 显示生效」/)

  result = apply(program, state, [{ kind: 'move_block', ref: newRef, delta: -1 }])
  program = result.program
  state = result.state
  assert.match(result.changes[0], /上移「OLED 显示生效」/)

  result = apply(program, state, [{ kind: 'delete_block', ref: newRef }])
  program = result.program
  assert.equal(blocksOfType(program, 'mpython_display_Show').length, 1)
  assert.equal(parseMxml(serializeProgram(program)).ok, true)
  assert.throws(() => applyOps(program, { refs: refreshRefs(program, {}, 1).refs, nextRef: 100 }, [{ kind: 'delete_block', ref: refFor(program, refreshRefs(program, {}, 1).refs, 'mpython_main') }]), /主程序积木不能删除/)
})

test('invalid operations throw without mutating the caller program', () => {
  const program = parseSample()
  const before = JSON.stringify(program)
  const state = freshRefs(program)
  assert.throws(() => applyOps(program, state, []), /非空数组/)
  assert.throws(() => applyOps(program, state, [{ kind: 'add_block', type: 'text' }]), /表达式/)
  assert.throws(() => applyOps(program, state, [{ kind: 'add_block', type: 'nope' }]), /未知的积木类型/)
  assert.throws(() => applyOps(program, state, [{ kind: 'set_input', block_type: 'text', nth: 0, input: 'message', type: 'text', value: 'x' }]), /没有可用输入/)
  assert.throws(() => applyOps(program, state, [{ kind: 'bogus' }]), /未知的 op\.kind/)
  assert.throws(() => applyOps(program, state, [{ kind: 'set_field', block_type: 'mpython_ntptime_settime', field: 'server', value: 'time.windows.com' }]), /没有产生任何修改/)
  assert.equal(JSON.stringify(program), before, 'a rejected batch must not mutate its input program')
})

test('unsupported blocks are retained and flagged in the preview instead of crashing it', () => {
  const clockFile = 'D:\\winapp\\mPython\\resources\\app\\build\\examples\\examples\\掌控板\\时钟.mxml'
  let source
  try { source = readFileSync(clockFile, 'utf8') } catch { return }
  const parsed = parseMxml(source)
  assert.equal(parsed.ok, true)
  const preview = generateCode(parsed.program)
  assert.equal(preview.ok, false)
  assert.ok(preview.warnings.length > 0)
  assert.ok(preview.warnings.some(item => item.type === 'mpython_def_clock'))
  assert.match(preview.code, /# 未适配积木：mpython_def_clock/)
  // Even the unsupported example survives parse → serialize → parse intact.
  assert.equal(isDeepStrictEqual(parsed.program, parseMxml(serializeProgram(parsed.program)).program), true)
})

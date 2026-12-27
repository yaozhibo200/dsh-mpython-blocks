import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

import { parseMxml, serializeProgram, countBlocks } from '../src/mxml.js'
import { walkActiveBlocks, summarizeProgram, fieldHints } from '../src/authoring.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const samplePath = join(root, 'assets', 'from-network-time.mxml')
const sampleXml = readFileSync(samplePath, 'utf8')

test('the bundled 从网络同步时间 template parses to the real mPython block tree', () => {
  const parsed = parseMxml(sampleXml)
  assert.equal(parsed.ok, true)
  const program = parsed.program
  assert.equal(program.meta.mPythonType, '0')
  assert.equal(program.meta.hasTypeComment, true)
  assert.equal(program.meta.eol, '\r\n')
  assert.equal(countBlocks(program), 20)
  const summary = summarizeProgram(program)
  assert.equal(summary.totalBlockCount, 20)
  assert.equal(summary.activeBlockCount, 18)
  assert.equal(summary.statementCount, 10)
  assert.equal(summary.hasMain, true)
  assert.deepEqual(summary.unsupported, [])
  const ids = []
  walkActiveBlocks(program, block => ids.push(block.id))
  assert.equal(ids.length, 18)
  assert.equal(new Set(ids).size, 18, 'every active block has a unique id')
  assert.deepEqual(summary.types.slice(0, 3).map(([type, count]) => [type, count]), [['text', 2], ['mpython_display_DispChar_5lines', 2], ['mpython_4_lines', 2]])
  assert.match(fieldHints(program), /timezone=\[-12 … 12\]/)
  assert.match(fieldHints(program), /display_fill=\[fill\(0\) \/ fill\(1\) \/ invert\(0\) \/ invert\(1\)\]/)
})

test('parse → serialize → parse is structurally lossless for the target sample', () => {
  const first = parseMxml(sampleXml)
  assert.equal(first.ok, true)
  const xml = serializeProgram(first.program)
  assert.ok(xml.startsWith('<!--mPythonType:0-->\r\n<xml xmlns="https://developers.google.com/blockly/xml">'))
  assert.ok(xml.includes('id="w{qOdd`Slw14t,D@+r;H"'))
  assert.ok(xml.includes('<shadow type="mpython_4_lines"'))
  assert.ok(xml.includes('<field name="TEXT">wifi</field>'))
  const second = parseMxml(xml)
  assert.equal(second.ok, true)
  assert.equal(isDeepStrictEqual(first.program, second.program), true)
})

test('custom mPythonType marks and BOM are preserved', () => {
  const one = sampleXml.replace('mPythonType:0', 'mPythonType:1')
  const parsed = parseMxml(`\uFEFF${one}`)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.program.meta.mPythonType, '1')
  assert.equal(parsed.program.meta.bom, true)
  const out = serializeProgram(parsed.program)
  assert.equal(out.charCodeAt(0), 0xfeff)
  assert.ok(out.includes('<!--mPythonType:1-->'))
  assert.equal(parseMxml(out).program.meta.mPythonType, '1')
})

test('malformed XML produces a useful Chinese error instead of a crash', () => {
  const cases = [
    ['', /没有找到 <xml>/],
    ['<xml><block></block></xml>', /没有 type/],
    ['<xml><block type="text"><field name="TEXT">x</field></xml>', /不匹配/],
    ['<xml><block type="text"></block>', /缺少 <\/xml>/],
    ['<notxml></notxml>', /根元素应为 <xml>/],
    ['<xml><block type="text"></block></xml><xml></xml>', /多个根元素/],
    ['<xml><block type="text" id="a" id="b"></block></xml>', /属性 id 重复出现/],
  ]
  for (const [source, pattern] of cases) {
    const result = parseMxml(source)
    assert.equal(result.ok, false, `should reject: ${source}`)
    assert.match(result.error.message, pattern)
  }
})

const examplesDir = 'D:\\winapp\\mPython\\resources\\app\\build\\examples\\examples'
test('all bundled mPython examples round-trip without structural loss', { skip: !existsSync(examplesDir) }, () => {
  const files = []
  function walk(dir) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) walk(full)
      else if (name.toLowerCase().endsWith('.mxml')) files.push(full)
    }
  }
  walk(examplesDir)
  assert.ok(files.length > 200, 'expected the full official example set')
  let comments = 0
  let mutations = 0
  let variables = 0
  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const first = parseMxml(source)
    assert.equal(first.ok, true, `parse failed for ${file}: ${first.ok ? '' : first.error.message}`)
    comments += (source.match(/<comment\b/g) ?? []).length
    mutations += (source.match(/<mutation\b/g) ?? []).length
    if (source.includes('<variables>')) variables += 1
    const second = parseMxml(serializeProgram(first.program))
    assert.equal(second.ok, true, `reparse failed for ${file}`)
    assert.equal(isDeepStrictEqual(first.program, second.program), true, `round-trip changed ${file}`)
  }
  assert.ok(comments > 0, 'comments were exercised')
  assert.ok(mutations > 0, 'mutations (if/elseif, list/text join) were exercised')
  assert.ok(variables > 0, 'variable declarations were exercised')
})

test('xml comments, variables and mutations survive a round trip in a single tricky example', () => {
  const file = join(examplesDir, 'AI摄像头', '巡线.mxml')
  if (!existsSync(file)) return
  const source = readFileSync(file, 'utf8')
  const first = parseMxml(source)
  assert.equal(first.ok, true)
  const xml = serializeProgram(first.program)
  assert.ok(xml.includes('<comment'))
  assert.ok(xml.includes('<mutation items="1"></mutation>'))
  assert.ok(xml.includes('<mutation elseif="2" else="1"></mutation>'))
  assert.equal(isDeepStrictEqual(first.program, parseMxml(xml).program), true)
})

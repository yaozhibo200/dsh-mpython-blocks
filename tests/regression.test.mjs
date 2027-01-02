import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { isAbsolute, join } from 'node:path'

import { apply } from '../index.js'
import { Studio } from '../studio.js'
import { sessionIdOf } from '../tools.js'
import { discoverMpythonRuntime } from '../mpython-system.js'
import { applyOps, refreshRefs } from '../src/authoring.js'
import { generateCode } from '../src/generator.js'
import { blankProgram, escapeXmlText, sanitizeXmlChars, serializeProgram, parseMxml } from '../src/mxml.js'

function configFor(root) {
  return {
    projectDir: join(root, 'projects'),
    studioFile: join(root, 'studio', 'studio.json'),
    backupDir: join(root, 'backups'),
    mpythonShortcut: join(root, 'missing', 'mPython.lnk'),
    mpythonExe: join(root, 'missing', 'mPython.exe'),
  }
}

async function makeHost(extraConfig = {}) {
  const root = await mkdtemp(join(tmpdir(), 'mpython-regression-'))
  const config = { ...configFor(root), ...extraConfig }
  const tools = new Map()
  const routes = new Map()
  const disposers = []
  const sessionMap = new Map()
  const ctx = {
    sessions: {
      get: id => sessionMap.get(id),
      list: () => [...sessionMap.values()],
    },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(dispose)
      return dispose
    },
    tools: {
      register(tool) { tools.set(tool.name, tool); return () => tools.delete(tool.name) },
    },
    webServer: {
      register(definition) { routes.set(definition.path, definition); return () => routes.delete(definition.path) },
    },
  }
  await apply(ctx, config)
  return {
    root, config, tools, routes, sessionMap, ctx,
    async dispose() {
      for (const dispose of disposers.splice(0)) { try { await dispose() } catch { /* best effort */ } }
      await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
    },
  }
}

test('Agent Teams / subagent tools write into the root conversation studio', async () => {
  const host = await makeHost()
  try {
    const rootSession = { id: 'root-1', header: { id: 'root-1' } }
    const childSession = { id: 'child-1', header: { id: 'child-1', origin: 'subagent', parentSession: 'root-1' } }
    const grandSession = { id: 'grand-1', header: { id: 'grand-1', origin: 'subagent', parentSession: 'child-1' } }
    const sideSession = { id: 'side-1', header: { id: 'side-1', origin: 'side', parentSession: 'root-1' } }
    const forkSession = { id: 'fork-1', header: { id: 'fork-1', parentSession: 'root-1' } }
    for (const session of [rootSession, childSession, grandSession, sideSession, forkSession]) host.sessionMap.set(session.id, session)

    assert.equal(sessionIdOf({ agent: { session: grandSession } }, host.ctx), 'root-1')
    assert.equal(sessionIdOf({ agent: { session: sideSession } }, host.ctx), 'root-1')
    assert.equal(sessionIdOf({ agent: { session: forkSession } }, host.ctx), 'fork-1')
    assert.equal(sessionIdOf({ agent: { session: rootSession } }, host.ctx), 'root-1')

    await host.tools.get('mpython_open').execute(
      { path: 'team.mxml', create: true, template: 'blank', note: '团队开始' },
      { agent: { session: grandSession } },
    )
    await host.tools.get('mpython_edit').execute(
      { note: '团队加一行打印', ops: [{ kind: 'add_block', type: 'text_print' }] },
      { agent: { session: grandSession } },
    )
    const state = JSON.parse(readFileSync(host.config.studioFile, 'utf8'))
    assert.equal(state.sessions['root-1'].activeProjectId != null, true)
    for (const id of ['child-1', 'grand-1', 'side-1', 'fork-1']) assert.equal(state.sessions[id], undefined)
    const project = state.projects[state.sessions['root-1'].activeProjectId]
    assert.equal(project.sessionId, 'root-1')
    assert.match(project.xml, /text_print/)
    assert.equal(project.events.length, 2)

    // A plain root call sees and continues the same studio without reopening.
    const resumed = await host.tools.get('mpython_open').execute({}, { agent: { session: rootSession } })
    assert.equal(resumed.project.path.endsWith('team.mxml'), true)
    assert.equal(resumed.project.stepCount, 2)
  } finally {
    await host.dispose()
  }
})

test('sinceRev cannot short-circuit a different conversation scope', async () => {
  const root = mkdtempSync(join(tmpdir(), 'mpython-since-rev-'))
  try {
    const studio = new Studio(configFor(root))
    studio.open({ path: 'a.mxml', create: true, template: 'blank' }, { sessionId: 'session-a' })
    const rev = studio.state.rev
    const firstA = studio.statePayload({ sessionId: 'session-a' })
    assert.equal(firstA.rev, rev)
    assert.equal(studio.statePayload({ sinceRev: rev, sessionId: 'session-a' }).unchanged, true)

    const b = studio.statePayload({ sinceRev: rev, sessionId: 'session-b' })
    assert.equal(b.unchanged, false)
    assert.equal(b.sessionId, 'session-b')
    assert.equal(b.active, null)

    const againA = studio.statePayload({ sinceRev: rev, sessionId: 'session-a' })
    assert.equal(againA.unchanged, false)
    assert.equal(againA.active.path.endsWith('a.mxml'), true)
    assert.equal(studio.statePayload({ sinceRev: rev, sessionId: 'session-a' }).unchanged, true)
    assert.equal(studio.statePayload({ sessionId: 'session-a' }).limits.maxProjects, 8)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('mpython_shortcut defaults action to inspect instead of rejecting an omitted action', async () => {
  const host = await makeHost()
  try {
    const shortcut = host.tools.get('mpython_shortcut')
    assert.equal((shortcut.parameters.required ?? []).includes('action'), false)
    const result = await shortcut.execute({}, {})
    assert.equal(result.ok, true)
    assert.equal(result.action, 'inspect')
    assert.equal(typeof result.mpython, 'object')
  } finally {
    await host.dispose()
  }
})

test('finish reports a disk/snapshot difference instead of claiming the external file was saved', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-finish-diff-'))
  try {
    const studio = new Studio(configFor(root))
    const opened = studio.open({ path: 'diff.mxml', create: true, template: 'sync_time' }, { sessionId: 's1' })
    const external = studio._activeProject('s1').xml.replace('time.windows.com', 'external.edit.example')
    await writeFile(join(root, 'projects', 'diff.mxml'), external, 'utf8')
    const done = await studio.finish({ summary: '改好了。' }, { sessionId: 's1' })
    assert.equal(done.project.status, 'done')
    assert.equal(done.diskDiffers, true)
    assert.match(studio._activeProject('s1').events.at(-1).detail, /磁盘文件与创作台快照不同/)
    assert.equal(await readFile(join(root, 'projects', 'diff.mxml'), 'utf8'), external)
    assert.equal(done.project.path.endsWith('diff.mxml'), true)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('reference generator preserves newlines and CR in text literals', () => {
  let program = blankProgram()
  const refs = refreshRefs(program, {}, 1)
  const added = applyOps(program, refs, [{ kind: 'add_block', type: 'text_print' }])
  const printBlock = added.program.chains[0].find(block => block.type === 'text_print')
  const set = applyOps(added.program, { refs: added.refs, nextRef: added.nextRef }, [
    { kind: 'set_input', ref: added.refs[printBlock.id], input: 'TEXT', type: 'text', value: 'line1\nline2\r\nline3' },
  ])
  const code = generateCode(set.program).code
  assert.ok(code.includes("print('line1\\nline2\\r\\nline3')"), code)
  assert.equal(code.includes('\r'), false)
})

test('XML-illegal control characters are rejected by edits and sanitized by the XML writer', () => {
  assert.equal(sanitizeXmlChars('a\u0001b\uD800c'), 'a\uFFFDb\uFFFDc')
  assert.equal(escapeXmlText('a\u0001b'), 'a\uFFFDb')
  const broken = blankProgram()
  broken.chains[0][0].type = 'mpython_main'
  assert.equal(parseMxml(serializeProgram(broken)).ok, true)

  let program = blankProgram()
  const refs = refreshRefs(program, {}, 1)
  const added = applyOps(program, refs, [{ kind: 'add_block', type: 'text_print' }])
  const printBlock = added.program.chains[0].find(block => block.type === 'text_print')
  assert.throws(() => applyOps(added.program, { refs: added.refs, nextRef: added.nextRef }, [
    { kind: 'set_input', ref: added.refs[printBlock.id], input: 'TEXT', type: 'text', value: 'bad\u0001value' },
  ]), /XML 不允许的字符/)
})

test('a failed state commit rolls the project file back (create and edit)', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-rollback-'))
  try {
    const config = configFor(root)
    mkdirSync(config.studioFile, { recursive: true })
    const studio = new Studio(config)
    assert.throws(() => studio.open({ path: 'rollback.mxml', create: true, template: 'blank' }, { sessionId: 's1' }), /写入创作状态失败/)
    assert.equal(existsSync(join(config.projectDir, 'rollback.mxml')), false)

    // Now make the state path usable, create a project, then break it again.
    rmSync(config.studioFile, { recursive: true, force: true })
    const ok = new Studio(config)
    ok.open({ path: 'rollback.mxml', create: true, template: 'blank' }, { sessionId: 's1' })
    const beforeXml = ok._activeProject('s1').xml
    const projectPath = ok._activeProject('s1').path
    unlinkSync(config.studioFile)
    mkdirSync(config.studioFile, { recursive: true })
    assert.throws(() => ok.edit({ note: '加打印', ops: [{ kind: 'add_block', type: 'text_print' }] }, { sessionId: 's1' }), /写入创作状态失败/)
    assert.equal(readFileSync(projectPath, 'utf8'), beforeXml)
    assert.equal(ok._activeProject('s1').xml, beforeXml)
    assert.equal(ok.state.rev, 1)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('project shortcuts default to the configured/real Desktop and return an absolute path', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-shortcut-'))
  try {
    const desktop = join(root, 'desktop')
    await mkdir(desktop, { recursive: true })
    const studio = new Studio({
      ...configFor(root),
      mpythonExe: 'C:\\Windows\\System32\\notepad.exe',
      desktopDir: desktop,
    })
    studio.open({ path: 'shortcut-demo.mxml', create: true, template: 'blank' }, { sessionId: 's1' })
    const created = await studio.shortcut({ action: 'create', note: '测试快捷方式' }, { sessionId: 's1' })
    assert.equal(created.shortcutPath, join(desktop, 'shortcut-demo.lnk'))
    assert.equal(isAbsolute(created.shortcutPath), true)
    assert.equal(existsSync(created.shortcutPath), true)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('auto discovery finds an installed exe only when no explicit mPython path is configured', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-discover-'))
  try {
    const fakeExe = join(root, 'mPython.exe')
    writeFileSync(fakeExe, '')
    const found = await discoverMpythonRuntime({ shortcutCandidates: [], exeCandidates: [join(root, 'missing.exe'), fakeExe] })
    assert.equal(found.exe, fakeExe)
    assert.equal(await discoverMpythonRuntime({ shortcutCandidates: [], exeCandidates: [join(root, 'missing.exe')] }), null)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('launchActive does not lose an edit or revert the active project made while mPython starts', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-launch-race-'))
  try {
    const studio = new Studio({ ...configFor(root), mpythonExe: process.execPath })
    const opened = studio.open({ path: 'launch-race.mxml', create: true, template: 'blank' }, { sessionId: 's1' })
    // A short-lived Node script in the file keeps the launched child alive long
    // enough to exercise the 2 s launch grace period.
    await writeFile(opened.project.path, 'setTimeout(() => {}, 2600);\n', 'utf8')
    const launchPromise = studio.launchActive({ note: '打开 mPython' }, { sessionId: 's1' })
    await new Promise(resolve => setTimeout(resolve, 350))
    const edited = studio.edit({ note: '启动期间再加一行打印', ops: [{ kind: 'add_block', type: 'text_print' }] }, { sessionId: 's1' })
    const revAfterEdit = studio.state.rev
    const launched = await launchPromise
    assert.equal(launched.ok, true)
    assert.equal(typeof launched.eventSeq, 'number')
    assert.equal(studio.state.rev, revAfterEdit + 1)
    assert.equal(studio._activeProject('s1').id, edited.project.id)
    assert.match(studio._activeProject('s1').xml, /text_print/)
    assert.equal(studio._activeProject('s1').events.at(-1).kind, 'launch')
    assert.equal(studio._activeProject('s1').events.at(-2).kind, 'edit')
  } finally {
    await new Promise(resolve => setTimeout(resolve, 900))
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { Studio } from '../studio.js'
import { parseMxml } from '../src/mxml.js'

function configFor(root) {
  return {
    studioFile: join(root, 'studio', 'studio.json'),
    projectDir: join(root, 'projects'),
    backupDir: join(root, 'backups'),
    mpythonShortcut: join(root, 'no-such', 'mPython.lnk'),
    mpythonExe: join(root, 'no-such', 'mPython.exe'),
  }
}

function ntpRef(studio, sessionId) {
  const project = studio._activeProject(sessionId)
  const program = parseMxml(project.xml).program
  let ntp = null
  const visit = block => {
    if (block.type === 'mpython_ntptime_settime') ntp = block
    for (const value of Object.values(block.values ?? {})) {
      const active = value.block ?? value.shadow
      if (active) visit(active)
    }
    for (const seq of Object.values(block.statements ?? {})) for (const child of seq ?? []) visit(child)
  }
  for (const chain of program.chains) for (const block of chain) visit(block)
  assert.ok(ntp, 'sample should contain the NTP block')
  const ref = project.refs[ntp.id]
  assert.ok(ref)
  return ref
}

test('studio creates from the official template, records steps and writes real mxml', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    const opened = studio.open({ path: 'demo.mxml', create: true, template: 'sync_time', note: '先打开官方示例' })
    assert.equal(opened.project.title, 'demo')
    assert.equal(opened.project.stepCount, 1)
    assert.equal(opened.project.status, 'writing')
    assert.equal(opened.summary.activeBlockCount, 18)
    assert.ok(opened.outline.join('\n').includes('b3  [名称 ssid] 文本 “wifi”'))
    assert.ok(existsSync(join(root, 'projects', 'demo.mxml')))
    const file = readFileSync(join(root, 'projects', 'demo.mxml'), 'utf8')
    assert.ok(file.startsWith('<!--mPythonType:0-->'))
    assert.ok(file.includes('<block type="mpython_ntptime_settime"'))
    assert.equal(opened.eventSeq, 0)

    const before = studio._activeProject().xml
    const ref = ntpRef(studio)
    const edited = studio.edit({ note: '把授时服务器换成阿里云', ops: [{ kind: 'set_field', ref, field: 'server', value: 'ntp.aliyun.com' }] })
    assert.equal(edited.project.stepCount, 2)
    assert.equal(edited.eventSeq, 1)
    assert.match(edited.changes[0], /授时服务器\(server\).*ntp\.aliyun\.com/)
    const project = studio._activeProject()
    assert.equal(project.events.length, 2)
    assert.equal(project.events[1].beforeXml, before)
    assert.equal(project.events[1].afterXml, project.xml)
    assert.equal(project.events[1].title, '把授时服务器换成阿里云')
    assert.equal(project.events[1].kind, 'edit')
    assert.ok(project.xml.includes('<field name="server">ntp.aliyun.com</field>'))
    assert.equal(readFileSync(join(root, 'projects', 'demo.mxml'), 'utf8'), project.xml)
    const backups = (await readdir(join(root, 'backups'))).filter(name => name.startsWith('demo.mxml.'))
    assert.equal(backups.length, 1)
    assert.equal(await readFile(join(root, 'backups', backups[0]), 'utf8'), before)

    const done = await studio.finish({ summary: '改好了。', note: '编写完成' })
    assert.equal(done.project.status, 'done')
    assert.equal(done.project.stepCount, 3)
    assert.equal(studio._activeProject().events.at(-1).kind, 'finish')
    assert.equal(studio._activeProject().events.at(-1).detail, '改好了。')
    assert.equal(studio._activeProject().finishedAt != null, true)
    assert.equal(studio._activeProject().events.at(-1).afterXml, project.xml)

    // A fresh Studio instance reloads the persisted state and history.
    const reloaded = new Studio(configFor(root))
    assert.equal(reloaded._activeProject().id, project.id)
    assert.equal(reloaded.state.sessions.default.activeProjectId, project.id)
    assert.equal(reloaded._activeProject().events.length, 3)
    assert.equal(reloaded._activeProject().status, 'done')
    assert.equal(reloaded._activeProject().xml, project.xml)
    assert.equal(reloaded.statePayload({ sinceRev: reloaded.state.rev }).unchanged, true)
    const changed = reloaded.statePayload({ sinceRev: reloaded.state.rev - 1 })
    assert.equal(changed.unchanged, false)
    assert.equal(changed.active.events.length, 3)
    assert.equal(changed.active.events[1].beforeXml, before)
    assert.equal(changed.mpython, reloaded.mpythonInfo)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('studio protects existing files unless overwrite is explicit and can re-open disk projects', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    studio.open({ path: 'alpha.mxml', create: true, template: 'blank' })
    const first = studio.state
    assert.throws(() => studio.open({ path: 'alpha.mxml', create: true, template: 'blank' }), /目标文件已存在/)
    assert.equal(studio.state.rev, first.rev)
    assert.equal(studio.state.sessions.default.activeProjectId, first.sessions.default.activeProjectId)

    // Write an external .mxml then open it (the file must not be rewritten on open).
    const external = join(root, 'projects', 'external.mxml')
    const source = readFileSync(new URL('../assets/from-network-time.mxml', import.meta.url), 'utf8').replace('<!--mPythonType:0-->', '<!--mPythonType:1-->')
    await writeFile(external, source, 'utf8')
    const opened = studio.open({ path: external, note: '打开外部工程' })
    assert.equal(opened.project.title, 'external')
    assert.equal(opened.project.stepCount, 1)
    assert.equal(readFileSync(external, 'utf8'), source, 'opening must not rewrite the file')
    assert.equal(studio._activeProject().events[0].kind, 'open')
    assert.equal(studio._activeProject().events[0].afterXml.includes('mPythonType:1'), true)

    // No-argument open resumes/reads without adding a step.
    const resumed = studio.open()
    assert.equal(studio._activeProject().events.length, 1)
    assert.equal(resumed.project.id, opened.project.id)

    // Overwrite does work, but backs up the old file first.
    const overwritten = studio.open({ path: external, create: true, template: 'blank', overwrite: true })
    const backups = (await readdir(join(root, 'backups'))).filter(name => name.startsWith('external.mxml.'))
    assert.ok(backups.length >= 1)
    assert.ok(readFileSync(join(root, 'backups', backups[0]), 'utf8').includes('mPythonType:1'))
    assert.equal(overwritten.summary.activeBlockCount, 1)
    assert.equal(parseMxml(studio._activeProject().xml).ok, true)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('rejected edits leave state, file and revision untouched; state is safe to reload', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    studio.open({ path: 'guard.mxml', create: true, template: 'sync_time' })
    const beforeState = JSON.stringify(studio.state)
    const beforeFile = readFileSync(join(root, 'projects', 'guard.mxml'), 'utf8')
    const ref = ntpRef(studio)

    assert.throws(() => studio.edit({ ops: [{ kind: 'set_field', ref, field: 'server', value: 'new' }], xml: '<xml></xml>' }), /只能提供一种/)
    assert.throws(() => studio.edit({ ops: [{ kind: 'set_field', ref: 'b999', field: 'server', value: 'x' }] }), /找不到 ref/)
    assert.throws(() => studio.edit({ ops: [{ kind: 'set_field', ref, field: 'timezone', value: '99' }] }), /可选值/)
    assert.throws(() => studio.edit({ xml: '<xml><block' }), /无法解析/)
    assert.equal(JSON.stringify(studio.state), beforeState)
    assert.equal(readFileSync(join(root, 'projects', 'guard.mxml'), 'utf8'), beforeFile)

    // Guard against writing when there is no active project.
    const empty = new Studio(configFor(join(root, 'other')))
    assert.throws(() => empty.edit({ ops: [{ kind: 'add_block', type: 'mpython_display_Show' }] }), /还没有活动工程/)
    await assert.rejects(() => empty.finish({ summary: 'x' }), /还没有活动工程/)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('whole-XML replacement validates first, renumbers refs, and notes the new outline', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    studio.open({ path: 'replace.mxml', create: true, template: 'sync_time' })
    const xml = readFileSync(new URL('../assets/from-network-time.mxml', import.meta.url), 'utf8').replace('<!--mPythonType:0-->', '<!--mPythonType:1-->')
    const edited = studio.edit({ note: '整份换成带自定义标记的官方示例', xml })
    assert.equal(edited.refsReset, true)
    assert.equal(edited.project.stepCount, 2)
    assert.equal(studio._activeProject().xml.includes('mPythonType:1'), true)
    assert.equal(edited.changes[0].includes('mPythonType'), false) // XML-level change still reported semantically
    assert.ok(edited.outline.length > 10)
    const activeId = studio.statePayload({}).activeProjectId
    assert.equal(studio.state.projects[activeId].refs[Object.keys(studio.state.projects[activeId].refs)[0]].startsWith('b'), true)
    assert.equal(parseMxml(studio._activeProject().xml).ok, true)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('studio state is isolated per conversation session and new sessions start empty', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    const openedA = studio.open({ path: 'alpha-session.mxml', create: true, template: 'sync_time' }, { sessionId: 'session-a' })
    const ref = ntpRef(studio, 'session-a')
    studio.edit({
      note: '把授时服务器换成阿里云',
      ops: [{ kind: 'set_field', ref, field: 'server', value: 'ntp.aliyun.com' }],
    }, { sessionId: 'session-a' })
    const openedB = studio.open({ path: 'beta-session.mxml', create: true, template: 'blank' }, { sessionId: 'session-b' })
    assert.notEqual(openedA.project.id, openedB.project.id)

    const a = studio.statePayload({ sessionId: 'session-a' })
    const b = studio.statePayload({ sessionId: 'session-b' })
    assert.equal(a.sessionId, 'session-a')
    assert.equal(a.active.title, 'alpha-session')
    assert.equal(a.active.events.length, 2)
    assert.equal(b.active.title, 'beta-session')
    assert.equal(b.active.events.length, 1)
    assert.equal(b.active.events[0].afterXml.includes('ntp.aliyun.com'), false)

    // A brand-new conversation has no project despite other conversations' history.
    for (const sessionId of ['session-new', null, '']) {
      const empty = studio.statePayload({ sessionId })
      assert.equal(empty.active, null, `session ${String(sessionId)} starts empty`)
      assert.equal(empty.activeProjectId, null)
    }

    // Opening the same file in another conversation creates its own history.
    const openedC = studio.open({ path: 'alpha-session.mxml', note: '新对话打开同一文件' }, { sessionId: 'session-c' })
    assert.notEqual(openedC.project.id, openedA.project.id)
    assert.equal(openedC.project.stepCount, 1)
    assert.equal(studio.statePayload({ sessionId: 'session-a' }).active.events.length, 2)
    assert.equal(studio.statePayload({ sessionId: 'session-c' }).active.events.length, 1)

    // Persisted scopes survive a reload.
    const reloaded = new Studio(configFor(root))
    assert.equal(reloaded.statePayload({ sessionId: 'session-a' }).active.events.length, 2)
    assert.equal(reloaded.statePayload({ sessionId: 'session-b' }).active.title, 'beta-session')
    assert.equal(reloaded.statePayload({ sessionId: 'session-c' }).active.events.length, 1)
    assert.equal(reloaded.statePayload({ sessionId: 'session-new' }).active, null)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('legacy global studio state migrates to its original DSH session, not to new conversations', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  const previous = process.env.DSH_SESSION_ID
  try {
    const config = configFor(root)
    await mkdir(join(root, 'studio'), { recursive: true })
    const oldProject = {
      id: 'prj_legacy', title: 'legacy-demo', path: join(root, 'projects', 'legacy-demo.mxml'),
      xml: '<!--mPythonType:0-->\n<xml xmlns="https://developers.google.com/blockly/xml"></xml>\n',
      status: 'done', createdAt: '2026-12-26T00:00:00.000Z', updatedAt: '2026-12-26T00:00:00.000Z',
      startedAt: '2026-12-26T00:00:00.000Z', finishedAt: '2026-12-26T00:00:00.000Z', source: 'existing',
      refs: {}, nextRef: 1, seq: 0, events: [],
    }
    await writeFile(config.studioFile, JSON.stringify({ version: 1, rev: 5, activeProjectId: 'prj_legacy', projects: { prj_legacy: oldProject } }), 'utf8')
    process.env.DSH_SESSION_ID = 'session-legacy-owner'

    const migrated = new Studio(config)
    assert.equal(migrated.state.sessions['session-legacy-owner'].activeProjectId, 'prj_legacy')
    assert.equal(migrated.state.projects.prj_legacy.sessionId, 'session-legacy-owner')
    assert.equal(migrated.statePayload({ sessionId: 'session-legacy-owner' }).active.title, 'legacy-demo')
    assert.equal(migrated.statePayload({ sessionId: 'session-new' }).active, null)
    assert.equal(migrated.statePayload({ sessionId: null }).active, null)
    assert.equal('activeProjectId' in migrated.state, false)
  } finally {
    if (previous === undefined) delete process.env.DSH_SESSION_ID
    else process.env.DSH_SESSION_ID = previous
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('legacy state without a Host session env is claimed by the first mutating real conversation only', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  const previous = process.env.DSH_SESSION_ID
  try {
    const config = configFor(root)
    await mkdir(join(root, 'studio'), { recursive: true })
    const oldProject = {
      id: 'prj_claim', title: 'claim-demo', path: join(root, 'projects', 'claim-demo.mxml'),
      xml: '<!--mPythonType:0-->\n<xml xmlns="https://developers.google.com/blockly/xml"></xml>\n',
      status: 'done', createdAt: '2026-12-26T00:00:00.000Z', updatedAt: '2026-12-26T00:00:00.000Z',
      startedAt: '2026-12-26T00:00:00.000Z', finishedAt: '2026-12-26T00:00:00.000Z', source: 'existing',
      refs: {}, nextRef: 1, seq: 0, events: [],
    }
    await writeFile(config.studioFile, JSON.stringify({ version: 1, rev: 4, activeProjectId: 'prj_claim', projects: { prj_claim: oldProject } }), 'utf8')
    delete process.env.DSH_SESSION_ID

    const studio = new Studio(config)
    assert.equal(studio.state.sessions.__legacy__.activeProjectId, 'prj_claim')
    // A draft (null) never claims it.
    assert.equal(studio.statePayload({ sessionId: null }).active, null)
    assert.equal(studio.state.sessions.__legacy__.activeProjectId, 'prj_claim')

    // Read-only panel polling never claims the old history for a new chat.
    assert.equal(studio.statePayload({ sessionId: 'session-first' }).active, null)
    assert.equal(studio.state.sessions.__legacy__.activeProjectId, 'prj_claim')
    const selected = studio.selectProject('prj_claim', { sessionId: 'session-first' })
    assert.equal(selected.ok, true)
    const claimed = studio.statePayload({ sessionId: 'session-first' })
    assert.equal(claimed.active.title, 'claim-demo')
    assert.equal(claimed.sessionId, 'session-first')
    assert.equal(studio.state.sessions.__legacy__, undefined)
    assert.equal(studio.state.projects.prj_claim.sessionId, 'session-first')
    assert.equal(studio.statePayload({ sessionId: 'session-second' }).active, null)
    // The claim is persisted, so later reloads and other sessions stay isolated.
    const reloaded = new Studio(config)
    assert.equal(reloaded.statePayload({ sessionId: 'session-first' }).active.title, 'claim-demo')
    assert.equal(reloaded.statePayload({ sessionId: 'session-second' }).active, null)
  } finally {
    if (previous === undefined) delete process.env.DSH_SESSION_ID
    else process.env.DSH_SESSION_ID = previous
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('project list and selectProject switch between this conversation\'s projects without adding steps', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-studio-'))
  try {
    const studio = new Studio(configFor(root))
    const picker = { sessionId: 'session-picker' }
    const first = studio.open({ path: 'picker-first.mxml', create: true, template: 'sync_time' }, picker)
    const second = studio.open({ path: 'picker-second.mxml', create: true, template: 'blank' }, picker)
    const other = studio.open({ path: 'picker-other.mxml', create: true, template: 'blank' }, { sessionId: 'session-other' })

    let payload = studio.statePayload(picker)
    assert.equal(payload.active.id, second.project.id)
    assert.equal(payload.projects.length, 2)
    const firstSummary = payload.projects.find(project => project.id === first.project.id)
    assert.equal(firstSummary.title, 'picker-first')
    assert.equal(firstSummary.status, 'writing')
    assert.equal(firstSummary.stepCount, 1)
    assert.equal(firstSummary.active, false)
    assert.equal(payload.projects.find(project => project.id === second.project.id).active, true)
    assert.match(firstSummary.path, /picker-first\.mxml$/)

    const revBefore = studio.state.rev
    const selected = studio.selectProject(first.project.id, picker)
    assert.equal(selected.ok, true)
    assert.equal(selected.changed, true)
    assert.equal(studio.state.rev, revBefore + 1)
    payload = studio.statePayload(picker)
    assert.equal(payload.active.id, first.project.id)
    assert.equal(payload.active.title, 'picker-first')
    assert.equal(payload.active.events.length, 1)
    assert.equal(payload.projects.length, 2)
    assert.equal(payload.projects.find(project => project.id === first.project.id).active, true)
    assert.equal(payload.projects.find(project => project.id === second.project.id).active, false)

    // Selecting the current project is a no-op.
    const revAfter = studio.state.rev
    assert.equal(studio.selectProject(first.project.id, picker).changed, false)
    assert.equal(studio.state.rev, revAfter)

    // Another conversation's project is invisible and cannot be selected here.
    assert.throws(() => studio.selectProject(other.project.id, picker), /找不到该项目/)
    assert.throws(() => studio.selectProject('prj_missing', picker), /找不到该项目/)
    assert.throws(() => studio.selectProject(first.project.id, { sessionId: null }), /还没有 Session/)
    assert.equal(studio.state.rev, revAfter)
    const otherPayload = studio.statePayload({ sessionId: 'session-other' })
    assert.equal(otherPayload.projects.length, 1)
    assert.equal(otherPayload.projects[0].id, other.project.id)

    // Selection persists, and later edits follow the selected project.
    const reloaded = new Studio(configFor(root))
    assert.equal(reloaded.statePayload(picker).active.id, first.project.id)
    assert.equal(reloaded.statePayload(picker).projects.length, 2)
    const edited = reloaded.edit({
      note: '切回旧工程后继续写',
      ops: [{ kind: 'add_block', type: 'mpython_display_Show' }],
    }, picker)
    assert.equal(edited.project.id, first.project.id)
    assert.equal(edited.project.stepCount, 2)
    assert.equal(reloaded.statePayload(picker).projects.find(project => project.id === second.project.id).stepCount, 1)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

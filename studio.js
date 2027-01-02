/**
 * Host-side state and file operations for the mPython authoring studio.
 *
 * The state is intentionally also the user-facing "process": every meaningful
 * operation appends a step with before/after XML snapshots, so the Web panel can
 * show a replayable, inspectable history while the agent works.  All changes
 * go through this object so the agent tools and the panel stay consistent.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync, copyFileSync, realpathSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
import { newId, parseMxml, serializeProgram, blankProgram } from './src/mxml.js'
import { refreshRefs, outlineProgram, summarizeProgram, fieldHints, applyOps, describeSnapshotChanges } from './src/authoring.js'
import { generateCode } from './src/generator.js'
import { getMpythonRuntime, launchMpython, writeProjectShortcut, resolveDesktopDirectory } from './mpython-system.js'
import { resolveMpythonWebBuild } from './mpython-web.js'

export const STUDIO_VERSION = 1
const MAX_EVENTS_PER_PROJECT = 80
const MAX_PROJECTS = 8
const MAX_NOTE = 600
const MAX_SUMMARY = 2500
/** Studio state is scoped per DSH conversation.  "default" serves legacy callers/tests. */
export const DEFAULT_SESSION = 'default'
/** A conversation draft with no Session yet: reads are empty, writes are scoped by tools only. */
const UNBOUND_SESSION = '__unbound__'
/** Legacy global state awaiting the first real DSH conversation after upgrade. */
const LEGACY_SESSION = '__legacy__'

function normalizeSessionId(sessionId) {
  if (sessionId === undefined) return DEFAULT_SESSION
  if (sessionId === null) return UNBOUND_SESSION
  const value = String(sessionId).trim()
  return value || UNBOUND_SESSION
}

const USER_HOME = homedir()
/** Defaults are portable. Override per user via DSH plugin config or env vars. */
const DEFAULTS = {
  projectDir: process.env.MPYTHON_PROJECT_DIR || join(USER_HOME, 'mpython-projects'),
  studioFile: process.env.MPYTHON_STUDIO_FILE || join(USER_HOME, 'mpython-studio', 'studio.json'),
  backupDir: process.env.MPYTHON_BACKUP_DIR || join(USER_HOME, 'mpython-studio', 'backups'),
  mpythonShortcut: process.env.MPYTHON_SHORTCUT || '',
  mpythonExe: process.env.MPYTHON_EXE || '',
  mpythonBuildDir: process.env.MPYTHON_BUILD_DIR || '',
  desktopDir: process.env.MPYTHON_DESKTOP_DIR || '',
  elevate: true,
  preferUac: false,
}

function cleanText(value, limit) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, limit)
}

function nowIso() {
  return new Date().toISOString()
}

function samePath(a, b) {
  return resolve(String(a)).toLowerCase() === resolve(String(b)).toLowerCase()
}

function safeTitleFromPath(filePath) {
  const name = basename(String(filePath))
  return name.replace(/\.(?:mxml|xml)$/i, '') || '未命名工程'
}

function pathWithExtension(input) {
  const value = String(input ?? '').trim()
  if (!value) return ''
  if (!extname(value)) return `${value}.mxml`
  return value
}

function atomicWrite(filePath, text) {
  const dir = dirname(filePath)
  mkdirSync(dir, { recursive: true })
  const temp = join(dir, `.${basename(filePath)}.${process.pid}.${Date.now()}.tmp`)
  try {
    writeFileSync(temp, text, 'utf8')
    renameSync(temp, filePath)
  } catch (error) {
    try { unlinkSync(temp) } catch { /* best effort */ }
    throw error
  }
}

function templatePath() {
  return fileURLToPath(new URL('./assets/from-network-time.mxml', import.meta.url))
}

export class Studio {
  constructor(rawConfig = {}) {
    const config = { ...DEFAULTS, ...rawConfig }
    this.config = {
      projectDir: resolve(config.projectDir),
      studioFile: resolve(config.studioFile),
      backupDir: resolve(config.backupDir),
      mpythonShortcut: String(config.mpythonShortcut ?? ''),
      mpythonExe: String(config.mpythonExe ?? ''),
      mpythonBuildDir: String(config.mpythonBuildDir ?? ''),
      desktopDir: String(config.desktopDir ?? ''),
      elevate: config.elevate !== false,
      preferUac: config.preferUac === true,
    }
    this.state = this._loadState()
    this.mpythonInfo = null
    this.mpythonWeb = null
    this._launchLock = false
    this._lastPayload = null
  }

  /* ── state storage ───────────────────────────────────────────────── */

  _emptyState() {
    return { version: STUDIO_VERSION, rev: 0, sessions: {}, projects: {} }
  }

  _loadState() {
    const file = this.config.studioFile
    if (!existsSync(file)) return this._emptyState()
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8'))
      if (!parsed || parsed.version !== STUDIO_VERSION || typeof parsed.projects !== 'object' || parsed.projects === null) {
        try { copyFileSync(file, `${file}.unsupported-${Date.now()}`) } catch { /* best effort */ }
        return this._emptyState()
      }
      parsed.rev = Number.isFinite(parsed.rev) ? parsed.rev : 0
      if (!parsed.sessions || typeof parsed.sessions !== 'object' || Array.isArray(parsed.sessions)) parsed.sessions = {}
      // Legacy global state (before per-conversation scope) belongs to the DSH
      // session that was active when this profile last ran.  Later conversations
      // start with their own empty scope instead of inheriting that history.
      const legacySession = process.env.DSH_SESSION_ID ? normalizeSessionId(process.env.DSH_SESSION_ID) : LEGACY_SESSION
      let legacyActive = null
      if (typeof parsed.activeProjectId === 'string' && parsed.projects[parsed.activeProjectId]) legacyActive = parsed.activeProjectId
      delete parsed.activeProjectId
      for (const project of Object.values(parsed.projects)) {
        if (!project || typeof project !== 'object') continue
        project.events = Array.isArray(project.events) ? project.events : []
        project.refs = project.refs && typeof project.refs === 'object' ? project.refs : {}
        project.nextRef = Number.isFinite(project.nextRef) ? project.nextRef : 1
        project.seq = Number.isFinite(project.seq) ? project.seq : project.events.length
        project.status = project.status === 'done' ? 'done' : 'writing'
        if (typeof project.sessionId !== 'string' || !project.sessionId.trim() || project.sessionId === UNBOUND_SESSION) {
          project.sessionId = legacySession
        } else {
          project.sessionId = project.sessionId.trim()
        }
        if (!parsed.sessions[project.sessionId]) parsed.sessions[project.sessionId] = { activeProjectId: null, updatedAt: nowIso() }
      }
      for (const [sessionId, scope] of Object.entries(parsed.sessions)) {
        if (!scope || typeof scope !== 'object' || Array.isArray(scope)) {
          parsed.sessions[sessionId] = { activeProjectId: null, updatedAt: nowIso() }
          continue
        }
        if (scope.activeProjectId && parsed.projects[scope.activeProjectId]?.sessionId !== sessionId) scope.activeProjectId = null
      }
      if (legacyActive !== null) {
        const owner = parsed.projects[legacyActive]?.sessionId
        if (owner && !parsed.sessions[owner].activeProjectId) parsed.sessions[owner].activeProjectId = legacyActive
      }
      return parsed
    } catch {
      try { copyFileSync(file, `${file}.corrupt-${Date.now()}`) } catch { /* best effort */ }
      return this._emptyState()
    }
  }

  _writeState() {
    const file = this.config.studioFile
    mkdirSync(dirname(file), { recursive: true })
    if (existsSync(file)) { try { copyFileSync(file, `${file}.bak`) } catch { /* best effort */ } }
    atomicWrite(file, `${JSON.stringify(this.state, null, 2)}\n`)
  }

  _commit(previousState) {
    this.state.rev = (previousState.rev ?? 0) + 1
    try {
      this._writeState()
    } catch (error) {
      this.state = previousState
      throw new Error(`写入创作状态失败：${error instanceof Error ? error.message : String(error)}`)
    }
  }

  _snapshotState() {
    return JSON.parse(JSON.stringify(this.state))
  }

  /** State bucket for one conversation; null for an unbound draft (read-only empty). */
  _scope(sessionId, create = false) {
    const key = normalizeSessionId(sessionId)
    if (key === UNBOUND_SESSION) return null
    let scope = this.state.sessions[key]
    if (!scope && create) {
      scope = { activeProjectId: null, updatedAt: nowIso() }
      this.state.sessions[key] = scope
    }
    return scope ?? null
  }

  /**
   * Attach pre-scope legacy history to the first real DSH conversation that
   * opens the studio/tools after upgrade.  DSH does not expose its current
   * session id to the Host process environment, so this claim is what keeps
   * the existing history in its original conversation while every later
   * conversation starts empty.
   */
  _claimLegacy(sessionId) {
    const key = normalizeSessionId(sessionId)
    if (key === UNBOUND_SESSION || key === DEFAULT_SESSION || key === LEGACY_SESSION) return
    const legacy = this.state.sessions[LEGACY_SESSION]
    if (!legacy || this.state.sessions[key]) return
    this.state.sessions[key] = legacy
    delete this.state.sessions[LEGACY_SESSION]
    for (const project of Object.values(this.state.projects)) {
      if (project.sessionId === LEGACY_SESSION) project.sessionId = key
    }
    this._lastPayload = null
    try { this._writeState() } catch { /* best effort; the next commit persists it */ }
  }

  _activeProject(sessionId) {
    const scope = this._scope(sessionId)
    const project = scope?.activeProjectId ? this.state.projects[scope.activeProjectId] : null
    return project ?? null
  }

  _setActive(project) {
    const scope = this._scope(project.sessionId, true)
    if (!scope) throw new Error('无法记录：当前对话还没有 Session。')
    scope.activeProjectId = project.id
    scope.updatedAt = nowIso()
  }

  _requireActive(sessionId) {
    const project = this._activeProject(sessionId)
    if (!project) throw new Error('当前对话还没有活动工程。请先调用 mpython_open 打开一个 .mxml，或在 create:true 下新建工程。')
    return project
  }

  _findProjectByPath(filePath, sessionId) {
    const key = normalizeSessionId(sessionId)
    for (const project of Object.values(this.state.projects)) {
      if (project.sessionId === key && samePath(project.path, filePath)) return project
    }
    return null
  }

  _pruneProjects(keepId, sessionId) {
    const key = normalizeSessionId(sessionId)
    const entries = Object.values(this.state.projects).filter(project => project.sessionId === key)
    if (entries.length <= MAX_PROJECTS) return
    entries.sort((a, b) => String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')))
    // Keep the project that was just opened even if it is older than the
    // newest MAX_PROJECTS entries; drop the next-oldest project instead.
    const keep = entries.find(project => project.id === keepId)
    const rest = entries.filter(project => project.id !== keepId)
    const survivors = keep ? [keep, ...rest.slice(0, MAX_PROJECTS - 1)] : rest.slice(0, MAX_PROJECTS)
    const survivorIds = new Set(survivors.map(project => project.id))
    for (const project of entries) {
      if (survivorIds.has(project.id)) continue
      delete this.state.projects[project.id]
      const scope = this.state.sessions[key]
      if (scope?.activeProjectId === project.id) scope.activeProjectId = null
    }
  }

  _appendEvent(project, data) {
    const seq = Number.isFinite(project.seq) ? project.seq : 0
    const event = {
      id: newId('evt'),
      seq,
      at: nowIso(),
      kind: data.kind,
      title: cleanText(data.title, 140) || data.kind,
      detail: cleanText(data.detail, MAX_SUMMARY),
      changes: Array.isArray(data.changes) ? data.changes.slice(0, 24).map(item => cleanText(item, 500)) : [],
      beforeXml: data.beforeXml ?? null,
      afterXml: data.afterXml ?? project.xml,
      ...(data.meta ? { meta: data.meta } : {}),
    }
    project.events.push(event)
    if (project.events.length > MAX_EVENTS_PER_PROJECT) {
      project.events = project.events.slice(project.events.length - MAX_EVENTS_PER_PROJECT)
    }
    project.seq = seq + 1
    project.updatedAt = event.at
    return event
  }

  /* ── system info ─────────────────────────────────────────────────── */

  async initSystem() {
    this.mpythonInfo = await getMpythonRuntime(this.config)
    this.mpythonWeb = resolveMpythonWebBuild(this.mpythonInfo, this.config)
    return this.mpythonInfo
  }

  async refreshSystem() {
    this.mpythonInfo = await getMpythonRuntime(this.config)
    this.mpythonWeb = resolveMpythonWebBuild(this.mpythonInfo, this.config)
    return this.mpythonInfo
  }

  /* ── view payload ────────────────────────────────────────────────── */

  _projectPayload(project) {
    return {
      id: project.id,
      title: project.title,
      path: project.path,
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      startedAt: project.startedAt ?? project.createdAt,
      finishedAt: project.finishedAt ?? null,
      source: project.source ?? 'existing',
      seq: project.seq ?? 0,
      xml: project.xml,
      events: project.events,
    }
  }

  /** Lightweight project list for the conversation's project switcher. */
  _projectList(sessionId, activeProjectId) {
    const key = normalizeSessionId(sessionId)
    if (key === UNBOUND_SESSION) return []
    return Object.values(this.state.projects)
      .filter(project => project.sessionId === key)
      .sort((a, b) => String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')))
      .map(project => ({
        id: project.id,
        title: project.title,
        path: project.path,
        status: project.status === 'done' ? 'done' : 'writing',
        stepCount: project.seq ?? project.events?.length ?? 0,
        createdAt: project.createdAt ?? null,
        updatedAt: project.updatedAt ?? null,
        active: project.id === activeProjectId,
      }))
  }

  statePayload({ sinceRev, sessionId } = {}) {
    const key = normalizeSessionId(sessionId)
    // `rev` is global, so an unchanged short-circuit is only safe when the
    // last full response was for this same conversation scope.  Otherwise a
    // client that switches conversations with a stale rev would receive no
    // payload at all.
    if (
      sinceRev !== undefined && sinceRev !== null && Number(sinceRev) === this.state.rev
      && (
        (this._lastPayload && this._lastPayload.rev === this.state.rev && this._lastPayload.sessionId === key)
        // Backwards compatibility for legacy callers that omit sessionId on a
        // freshly reloaded Studio: the default scope cannot have been switched.
        || (this._lastPayload === null && sessionId === undefined)
      )
    ) {
      return { ok: true, rev: this.state.rev, sessionId: key === UNBOUND_SESSION ? null : key, unchanged: true }
    }
    const project = this._activeProject(key)
    const payload = {
      ok: true,
      rev: this.state.rev,
      unchanged: false,
      sessionId: key === UNBOUND_SESSION ? null : key,
      activeProjectId: project?.id ?? null,
      active: project ? this._projectPayload(project) : null,
      projects: this._projectList(key, project?.id ?? null),
      mpython: this.mpythonInfo,
      mpythonWeb: this.mpythonWeb
        ? {
            available: this.mpythonWeb.available,
            version: this.mpythonWeb.version,
            source: this.mpythonWeb.source ?? null,
            entryUrl: this.mpythonWeb.available ? '/mpython-blocks/mpython-app/index.html' : null,
            ...(this.mpythonWeb.available ? {} : { reason: this.mpythonWeb.reason }),
          }
        : { available: false, version: null, entryUrl: null },
      paths: {
        projectDir: this.config.projectDir,
        studioFile: this.config.studioFile,
        backupDir: this.config.backupDir,
      },
      limits: {
        maxEventsPerProject: MAX_EVENTS_PER_PROJECT,
        maxProjects: MAX_PROJECTS,
        note: '创作记录和工程快照只保存在这台电脑上。',
      },
    }
    this._lastPayload = { rev: payload.rev, sessionId: key }
    return payload
  }

  /* ── paths & templates ───────────────────────────────────────────── */

  _resolveUserPath(input) {
    const value = pathWithExtension(String(input ?? '').trim().replace(/^["']|["']$/g, ''))
    if (!value) throw new Error('缺少工程文件路径 path。')
    const full = isAbsolute(value) ? normalize(value) : resolve(this.config.projectDir, value)
    const ext = extname(full).toLowerCase()
    if (ext !== '.mxml' && ext !== '.xml') throw new Error('工程文件必须使用 .mxml 扩展名（也接受 .xml）。')
    return full
  }

  _templateProgram(template) {
    if (template === undefined || template === null || template === '') template = 'blank'
    if (template === 'blank') return { program: blankProgram(), description: '空白工程（只有主程序积木）' }
    if (template === 'sync_time') {
      const file = templatePath()
      if (!existsSync(file)) throw new Error('内置的「从网络同步时间」模板文件缺失，无法新建。')
      const parsed = parseMxml(readFileSync(file, 'utf8'))
      if (!parsed.ok) throw new Error(`内置模板无法解析：${parsed.error.message}`)
      return { program: parsed.program, description: '官方示例「从网络同步时间」' }
    }
    throw new Error('template 只能是 "blank" 或 "sync_time"。')
  }

  _result(project, extra = {}) {
    const parsed = parseMxml(project.xml)
    const program = parsed.ok ? parsed.program : null
    const summary = program ? summarizeProgram(program) : null
    const outline = program ? outlineProgram(program, project.refs) : []
    const hints = program ? fieldHints(program) : ''
    const preview = program ? generateCode(program) : { ok: false, warnings: [] }
    return {
      project: {
        id: project.id,
        title: project.title,
        path: project.path,
        status: project.status,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        startedAt: project.startedAt ?? project.createdAt,
        finishedAt: project.finishedAt ?? null,
        source: project.source ?? 'existing',
        stepCount: project.seq ?? project.events.length,
      },
      summary,
      outline,
      fieldHints: hints,
      codePreview: { ok: preview.ok, warnings: preview.warnings },
      ...extra,
    }
  }

  /* ── open / create ───────────────────────────────────────────────── */

  resume(options = {}) {
    const project = this._requireActive(options.sessionId)
    return this._result(project)
  }

  _readProjectFile(filePath) {
    if (!existsSync(filePath)) throw new Error(`找不到工程文件：${filePath}`)
    const stat = statSync(filePath)
    if (!stat.isFile()) throw new Error(`路径不是文件：${filePath}`)
    if (stat.size > 2 * 1024 * 1024) throw new Error('工程文件超过 2 MiB，暂不支持在创作台中打开。')
    const raw = readFileSync(filePath, 'utf8')
    const parsed = parseMxml(raw)
    if (!parsed.ok) throw new Error(`无法读取 ${filePath}：${parsed.error.message}`)
    return { program: parsed.program, xml: serializeProgram(parsed.program) }
  }

  _backupFile(filePath, reason = 'backup') {
    if (!existsSync(filePath)) return null
    mkdirSync(this.config.backupDir, { recursive: true })
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const suffix = reason === 'backup' ? '' : `.${reason}`
    let target = join(this.config.backupDir, `${basename(filePath)}.${stamp}${suffix}.bak`)
    let counter = 2
    while (existsSync(target)) { target = join(this.config.backupDir, `${basename(filePath)}.${stamp}-${counter}${suffix}.bak`); counter += 1 }
    copyFileSync(filePath, target)
    return target
  }

  _writeArtifact(filePath, xml) {
    let backupPath = null
    if (existsSync(filePath)) {
      const old = readFileSync(filePath, 'utf8')
      if (old !== xml) backupPath = this._backupFile(filePath)
    }
    atomicWrite(filePath, xml)
    return backupPath
  }

  open(args = {}, options = {}) {
    const sessionId = normalizeSessionId(options.sessionId)
    if (sessionId === UNBOUND_SESSION) throw new Error('当前对话还没有 Session，无法记录创作过程。')
    const hasPath = typeof args.path === 'string' && args.path.trim() !== ''
    const create = args.create === true
    if (!hasPath) {
      if (create) throw new Error('create:true 需要提供 path。')
      if (args.template !== undefined) throw new Error('template 只能和 create:true 一起使用。')
      return this.resume({ sessionId })
    }
    let filePath = this._resolveUserPath(args.path)
    if (existsSync(filePath)) {
      // Writing through a symlink/junction would replace the link itself, so
      // operate on the real target and keep the user's link intact.
      try { filePath = realpathSync(filePath) } catch { /* keep the resolved path */ }
    }
    if (create && args.template !== undefined && !['blank', 'sync_time'].includes(args.template)) {
      throw new Error('template 只能是 "blank" 或 "sync_time"。')
    }
    this._claimLegacy(sessionId)
    const note = cleanText(args.note, MAX_NOTE)
    const previousState = this._snapshotState()
    let openedXml = ''
    let createRollback = null
    try {
      let project = this._findProjectByPath(filePath, sessionId)
      let templateDescription = ''
      let event
      const now = nowIso()
      if (create) {
        const template = this._templateProgram(args.template)
        templateDescription = template.description
        openedXml = serializeProgram(template.program)
        let overwriteBackup = null
        if (existsSync(filePath)) {
          if (!args.overwrite) {
            throw new Error(`目标文件已存在：${filePath}。如需覆盖请传 overwrite:true（旧文件会先备份）。`)
          }
          overwriteBackup = this._backupFile(filePath, 'before-create')
        } else if (existsSync(dirname(filePath)) === false) {
          mkdirSync(dirname(filePath), { recursive: true })
        }
        atomicWrite(filePath, openedXml)
        createRollback = { path: filePath, backupPath: overwriteBackup }
        if (!project) {
          project = {
            id: newId('prj'), sessionId, title: safeTitleFromPath(filePath), path: filePath, xml: openedXml,
            status: 'writing', createdAt: now, startedAt: now, updatedAt: now, finishedAt: null,
            source: `template:${args.template ?? 'blank'}`, refs: {}, nextRef: 1, seq: 0, events: [],
          }
          this.state.projects[project.id] = project
        } else {
          Object.assign(project, { title: safeTitleFromPath(filePath), xml: openedXml, status: 'writing', startedAt: project.startedAt ?? now, updatedAt: now, finishedAt: null, source: `template:${args.template ?? 'blank'}` })
        }
        // Template content is new to the studio; old refs may point at deleted ids.
        ;({ refs: project.refs, nextRef: project.nextRef } = refreshRefs(template.program, project.refs, project.nextRef))
        event = this._appendEvent(project, {
          kind: 'create',
          title: note || (args.template === 'sync_time' ? '从官方「从网络同步时间」示例开始' : '新建空白工程'),
          detail: `模板：${templateDescription} · 保存为 ${filePath}`,
          changes: [],
          beforeXml: null,
          afterXml: openedXml,
          meta: { path: filePath, template: args.template ?? 'blank', created: true },
        })
        project.title = safeTitleFromPath(filePath)
      } else {
        if (args.template !== undefined) throw new Error('template 只能和 create:true 一起使用。')
        const loaded = this._readProjectFile(filePath)
        openedXml = loaded.xml
        if (!project) {
          project = {
            id: newId('prj'), sessionId, title: safeTitleFromPath(filePath), path: filePath, xml: openedXml,
            status: 'writing', createdAt: now, startedAt: now, updatedAt: now, finishedAt: null,
            source: 'existing', refs: {}, nextRef: 1, seq: 0, events: [],
          }
          this.state.projects[project.id] = project
        } else {
          Object.assign(project, { title: safeTitleFromPath(filePath), xml: openedXml, status: 'writing', startedAt: project.startedAt ?? now, updatedAt: now, finishedAt: null })
        }
        ;({ refs: project.refs, nextRef: project.nextRef } = refreshRefs(loaded.program, project.refs, project.nextRef))
        event = this._appendEvent(project, {
          kind: 'open',
          title: note || `打开工程《${project.title}》`,
          detail: `读取 ${filePath} · ${loaded.program.chains?.length ? '已是 mPython .mxml 工程' : '空工程'}`,
          changes: [],
          beforeXml: null,
          afterXml: openedXml,
          meta: { path: filePath },
        })
      }
      this._setActive(project)
      this._pruneProjects(project.id, project.sessionId)
      this._commit(previousState)
      return this._result(project, { eventSeq: event.seq, created: create, template: create ? (args.template ?? 'blank') : null, outline: outlineProgram(parseMxml(openedXml).program, project.refs) })
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      if (createRollback) {
        // The project file was written but the state commit (or a later step)
        // failed.  Put the previous file back so disk and state agree again.
        try {
          if (existsSync(createRollback.path) && readFileSync(createRollback.path, 'utf8') === openedXml) {
            if (createRollback.backupPath) copyFileSync(createRollback.backupPath, createRollback.path)
            else unlinkSync(createRollback.path)
          }
        } catch { /* best effort */ }
      }
      throw error
    }
  }

  /* ── edit ────────────────────────────────────────────────────────── */

  edit(args = {}, options = {}) {
    const sessionId = normalizeSessionId(options.sessionId)
    this._claimLegacy(sessionId)
    const project = this._requireActive(sessionId)
    const hasOps = args.ops !== undefined
    const hasXml = args.xml !== undefined
    if (hasOps && hasXml) throw new Error('ops 和 xml 只能提供一种。')
    if (!hasOps && !hasXml) throw new Error('需要提供 ops（结构化操作）或 xml（完整替换）。')
    const note = cleanText(args.note, MAX_NOTE)
    const parsed = parseMxml(project.xml)
    if (!parsed.ok) throw new Error(`当前工程快照无法解析：${parsed.error.message}`)
    const beforeProgram = parsed.program
    let newProgram
    let refsState
    let changes
    let refsReset = false

    if (hasXml) {
      if (typeof args.xml !== 'string' || args.xml.trim() === '') throw new Error('xml 必须是非空字符串。')
      const nextParsed = parseMxml(args.xml)
      if (!nextParsed.ok) throw new Error(`新 XML 无法解析：${nextParsed.error.message}`)
      newProgram = nextParsed.program
      refsState = refreshRefs(newProgram, {}, 1)
      changes = describeSnapshotChanges(beforeProgram, newProgram)
      refsReset = true
    } else {
      const applied = applyOps(beforeProgram, { refs: project.refs, nextRef: project.nextRef }, args.ops)
      newProgram = applied.program
      refsState = { refs: applied.refs, nextRef: applied.nextRef }
      changes = applied.changes
    }

    const newXml = serializeProgram(newProgram)
    if (newXml === project.xml) throw new Error('这次编辑没有产生任何新的改动。')
    const recheck = parseMxml(newXml)
    if (!recheck.ok) throw new Error(`编辑后的 XML 校验失败：${recheck.error.message}`)

    const previousState = this._snapshotState()
    const beforeXml = project.xml
    try {
      const backupPath = this._writeArtifact(project.path, newXml)
      project.xml = newXml
      project.refs = refsState.refs
      project.nextRef = refsState.nextRef
      project.status = 'writing'
      project.finishedAt = null
      project.updatedAt = nowIso()
      const title = note || (changes.length === 1 ? changes[0] : `修改了 ${changes.length} 处`)
      const event = this._appendEvent(project, {
        kind: 'edit',
        title,
        detail: '',
        changes,
        beforeXml,
        afterXml: newXml,
        meta: { opCount: hasOps ? args.ops.length : 0, refsReset, backupPath: backupPath ?? null },
      })
      this._setActive(project)
      this._commit(previousState)
      return this._result(project, { changes, eventSeq: event.seq, refsReset, backupPath: backupPath ?? null })
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      // Restore the file when the write succeeded but the state commit did
      // not, so a reported failure never leaves the project silently changed.
      try {
        if (existsSync(project.path) && readFileSync(project.path, 'utf8') === newXml) {
          atomicWrite(project.path, beforeXml)
        }
      } catch { /* best effort; the backup in backupDir remains available */ }
      throw error
    }
  }

  /* ── finish / launch ─────────────────────────────────────────────── */

  _ensureArtifact(project) {
    const parsed = parseMxml(project.xml)
    if (!parsed.ok) throw new Error(`工程 XML 无法解析：${parsed.error.message}`)
    if (!existsSync(project.path)) {
      const backupPath = this._writeArtifact(project.path, project.xml)
      return { backupPath }
    }
    return { backupPath: null }
  }

  async finish(args = {}, options = {}) {
    const sessionId = normalizeSessionId(options.sessionId)
    this._claimLegacy(sessionId)
    const project = this._requireActive(sessionId)
    const summary = cleanText(args.summary, MAX_SUMMARY)
    const note = cleanText(args.note, MAX_NOTE)
    const previousState = this._snapshotState()
    let event
    let diskDiffers = false
    try {
      const parsed = parseMxml(project.xml)
      if (!parsed.ok) throw new Error(`工程 XML 无法解析：${parsed.error.message}`)
      if (existsSync(project.path)) {
        try { diskDiffers = readFileSync(project.path, 'utf8') !== project.xml } catch { diskDiffers = false }
      }
      // Ensure the current snapshot exists on disk; do not overwrite a newer external edit.
      if (!existsSync(project.path)) atomicWrite(project.path, project.xml)
      project.status = 'done'
      project.finishedAt = nowIso()
      project.updatedAt = nowIso()
      const detail = summary || `工程已保存：${project.path}`
      event = this._appendEvent(project, {
        kind: 'finish',
        title: note || '编写完成',
        detail: diskDiffers
          ? `${detail}（注意：磁盘文件与创作台快照不同，可能是外部修改；创作台没有覆盖它。）`
          : detail,
        changes: [],
        beforeXml: project.xml,
        afterXml: project.xml,
        meta: { summary, openInMpythonRequested: args.open_in_mpython === true, diskDiffers },
      })
      this._setActive(project)
      this._commit(previousState)
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      throw error
    }
    let launch = null
    if (args.open_in_mpython === true) {
      launch = await this.launchActive({ note: '用 mPython 打开成品' }, options)
    }
    return this._result(project, { eventSeq: event.seq, summaryText: summary, launch, diskDiffers })
  }

  async launchActive(args = {}, options = {}) {
    const sessionId = normalizeSessionId(options.sessionId)
    this._claimLegacy(sessionId)
    const project = this._requireActive(sessionId)
    if (this._launchLock) throw new Error('上一次打开 mPython 的操作还在进行中。')
    const note = cleanText(args.note, MAX_NOTE)
    let runtime = this.mpythonInfo ?? await this.initSystem()
    if (!runtime?.exe || !existsSync(runtime.exe)) runtime = await this.refreshSystem()
    let filePath = project.path
    if (!existsSync(filePath)) {
      atomicWrite(filePath, project.xml)
    }
    this._launchLock = true
    let result
    try {
      result = await launchMpython({ exe: runtime?.exe, filePath, cwd: runtime?.exe ? dirname(runtime.exe) : undefined, elevate: this.config.elevate, preferUac: this.config.preferUac })
    } catch (error) {
      result = { ok: false, code: 'launch-failed', message: error instanceof Error ? error.message : String(error) }
    } finally {
      this._launchLock = false
    }
    if (result.ok) {
      result.note = `${result.note || '已启动 mPython。'} 如果 mPython 先打开旧程序并提示「是否覆盖源程序？」，请点「覆盖」，就会载入这份新工程。`
    }
    // The launch awaits for the grace period or a UAC prompt.  Other edits and
    // project switches may have happened meanwhile, so snapshot and append only
    // after the await, and never force the user's active project back.
    if (this.state.projects[project.id] !== project) {
      return { ...result, eventSeq: null, filePath, projectPath: project.path, runtime, warning: '工程在打开 mPython 期间已从创作台移除，未记录这一步。' }
    }
    const diskDiffers = existsSync(filePath) && readFileSync(filePath, 'utf8') !== project.xml
    const previousState = this._snapshotState()
    try {
      const event = this._appendEvent(project, {
        kind: 'launch',
        title: note || (result.ok ? '在 mPython 中打开' : '尝试在 mPython 中打开（未成功）'),
        detail: result.ok
          ? (diskDiffers ? '磁盘上的文件与创作台当前快照不同，mPython 打开的是磁盘版本。' : (result.note || '已启动 mPython。'))
          : (result.message || '未能启动 mPython。'),
        changes: [],
        beforeXml: project.xml,
        afterXml: project.xml,
        meta: {
          ok: Boolean(result.ok), code: result.code ?? null, elevated: Boolean(result.elevated),
          exe: runtime?.exe ?? null, shortcutPath: runtime?.shortcutPath ?? null,
          diskDiffers, message: result.message ?? null,
        },
      })
      const activeNow = this._activeProject(sessionId)?.id ?? null
      if (activeNow === null || activeNow === project.id) this._setActive(project)
      this._commit(previousState)
      return { ...result, eventSeq: event.seq, filePath, projectPath: project.path, runtime }
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      throw error
    }
  }

  /* ── shortcuts ───────────────────────────────────────────────────── */

  async shortcut(args = {}, options = {}) {
    const action = args.action ?? 'inspect'
    if (action === 'inspect') {
      const runtime = this.mpythonInfo ?? await this.initSystem()
      return { ok: true, action: 'inspect', mpython: runtime }
    }
    if (action !== 'create') throw new Error('action 只能是 "inspect" 或 "create"。')
    const sessionId = normalizeSessionId(options.sessionId)
    this._claimLegacy(sessionId)
    const project = this._requireActive(sessionId)
    const runtime = this.mpythonInfo?.exe && existsSync(this.mpythonInfo.exe) ? this.mpythonInfo : await this.refreshSystem()
    if (!runtime?.exe || !existsSync(runtime.exe)) throw new Error('找不到 mPython 可执行文件，无法创建快捷方式。')
    const desktopDir = this.config.desktopDir
      ? resolve(this.config.desktopDir)
      : await resolveDesktopDirectory()
    let shortcutPath
    if (args.shortcut_path) {
      const value = String(args.shortcut_path).trim().replace(/^["']|["']$/g, '')
      shortcutPath = isAbsolute(value) ? normalize(value) : resolve(desktopDir, value)
    } else {
      shortcutPath = join(desktopDir, `${project.title}.lnk`)
    }
    if (extname(shortcutPath).toLowerCase() !== '.lnk') shortcutPath = `${shortcutPath}.lnk`
    if (runtime.shortcutPath && samePath(shortcutPath, runtime.shortcutPath)) {
      if (args.shortcut_path) throw new Error('不能覆盖 mPython 应用本身的快捷方式（mPython.lnk）；请给工程快捷方式换一个名字或路径。')
      shortcutPath = join(dirname(shortcutPath), `${project.title} 工程.lnk`)
    }
    if (existsSync(shortcutPath) && args.overwrite !== true) {
      throw new Error(`快捷方式已存在：${shortcutPath}。如需替换请传 overwrite:true。`)
    }
    const previousState = this._snapshotState()
    try {
      await writeProjectShortcut({ shortcutPath, targetExe: runtime.exe, filePath: project.path, workingDir: dirname(runtime.exe), iconPath: `${runtime.exe},0` })
      const event = this._appendEvent(project, {
        kind: 'shortcut',
        title: cleanText(args.note, MAX_NOTE) || '创建工程快捷方式',
        detail: `${shortcutPath} → ${runtime.exe} "${project.path}"`,
        changes: [],
        beforeXml: project.xml,
        afterXml: project.xml,
        meta: { shortcutPath, targetExe: runtime.exe, projectPath: project.path },
      })
      this._setActive(project)
      this._commit(previousState)
      return { ok: true, action: 'create', shortcutPath, targetExe: runtime.exe, projectPath: project.path, eventSeq: event.seq }
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      throw error
    }
  }

  selectProject(projectId, options = {}) {
    const key = normalizeSessionId(options.sessionId)
    if (key === UNBOUND_SESSION) throw new Error('当前对话还没有 Session，无法切换工程。')
    const id = typeof projectId === 'string' ? projectId.trim() : ''
    if (!id) throw new Error('缺少 projectId。')
    this._claimLegacy(key)
    const project = this.state.projects[id]
    if (!project || project.sessionId !== key) throw new Error('这个对话里找不到该项目，可能已被清理。请刷新后再试。')
    const scope = this._scope(key, true)
    if (scope.activeProjectId === project.id) {
      return { ok: true, activeProjectId: project.id, changed: false, project: this._result(project).project }
    }
    const previousState = this._snapshotState()
    try {
      scope.activeProjectId = project.id
      scope.updatedAt = nowIso()
      this._commit(previousState)
      return { ok: true, activeProjectId: project.id, changed: true, project: this._result(project).project }
    } catch (error) {
      if (this.state !== previousState) this.state = previousState
      throw error
    }
  }

  revealActive(options = {}) {
    const project = this._requireActive(options.sessionId)
    if (!existsSync(project.path)) throw new Error('工程文件尚未写入磁盘。')
    return { ok: true, path: project.path }
  }
}

export function studioDefaults() {
  return { ...DEFAULTS }
}

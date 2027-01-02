/**
 * Host half of the mPython authoring studio.
 *
 * It gives the DSH agent structured tools for reading and writing real mPython
 * `.mxml` projects (plus launching mPython through the user's `mPython.lnk`),
 * records every step with before/after snapshots, and serves that process to
 * the Web panel through an owner-only route.
 *
 * Every result is explicit: a launch that hit UAC/another instance reports
 * `ok:false` rather than claiming success.  Files are written atomically with a
 * backup of the previous content under the configured backup directory.
 */

import { readFile } from 'node:fs/promises'
import { statSync } from 'node:fs'
import { extname, isAbsolute, join, relative, resolve as resolvePath } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Studio } from './studio.js'
import { registerAuthoringTools } from './tools.js'
import { revealInExplorer } from './mpython-system.js'
import { MPYTHON_WEB_ROUTE } from './mpython-web.js'

export const name = 'mpython-blocks'

/** Host services this plugin needs. */
export const inject = ['webServer', 'tools', 'sessions']

const MAX_BODY_BYTES = 64 * 1024
const BLOCKLY_MEDIA_ROUTE = '/mpython-blocks/blockly-media'
const BLOCKLY_MEDIA_PREFIX = `${BLOCKLY_MEDIA_ROUTE}/`
const BLOCKLY_MEDIA_ROOT = fileURLToPath(new URL('./assets/blockly-media/', import.meta.url))
const BLOCKLY_MEDIA_TYPES = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.cur': 'image/x-icon',
  '.mp3': 'audio/mpeg',
}
const MPYTHON_WEB_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.mxml': 'application/xml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.wasm': 'application/wasm',
}

/**
 * mPython's web bundle switches to its Electron startup path when
 * `navigator.appVersion` mentions Electron; that path waits forever for the
 * desktop preload's `window.router_desk` and never mounts the Vue app inside
 * our iframe.  Strip the Electron token before mPython's scripts run so it
 * takes its normal web startup path (the same one online.mpython.cn uses).
 */
const MPYTHON_EMBED_BOOT = `<script id="mx-embed-boot">(function(){try{var strip=function(v){return v.replace(/\\s*Electron\\/[^\\s]+/ig,'').replace(/\\s*DeepSeek Harness\\/[^\\s]+/ig,'');};var ua=strip(navigator.userAgent);if(ua!==navigator.userAgent)Object.defineProperty(navigator,'userAgent',{get:function(){return ua;},configurable:true});var av=strip(navigator.appVersion);if(av!==navigator.appVersion)Object.defineProperty(navigator,'appVersion',{get:function(){return av;},configurable:true});}catch(e){}})();</script>`

async function serveMpythonWeb(req, res, peer, studio) {
  if (peer?.principal?.kind !== 'owner') {
    res.statusCode = 403
    res.end()
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.setHeader('allow', 'GET, HEAD')
    res.end()
    return
  }
  const build = studio.mpythonWeb
  if (!build?.available || !build.dir) {
    res.statusCode = 404
    res.setHeader('content-type', 'text/plain; charset=utf-8')
    res.end('mPython 原版 Web 构建不可用。')
    return
  }
  let pathname
  try {
    pathname = new URL(req.url ?? '/', 'http://mpython.invalid').pathname
  } catch {
    pathname = ''
  }
  if (pathname === MPYTHON_WEB_ROUTE) {
    res.statusCode = 302
    res.setHeader('location', `${MPYTHON_WEB_ROUTE}/index.html`)
    res.end()
    return
  }
  if (!pathname.startsWith(`${MPYTHON_WEB_ROUTE}/`)) {
    res.statusCode = 404
    res.end()
    return
  }
  let rel
  try {
    rel = decodeURIComponent(pathname.slice(MPYTHON_WEB_ROUTE.length + 1))
  } catch {
    rel = ''
  }
  if (!rel) rel = 'index.html'
  if (rel.includes('\0')) {
    res.statusCode = 404
    res.end()
    return
  }
  const file = resolvePath(build.dir, rel)
  const relFromRoot = relative(build.dir, file)
  if (!relFromRoot || relFromRoot.startsWith('..') || isAbsolute(relFromRoot)) {
    res.statusCode = 404
    res.end()
    return
  }
  let bytes
  try {
    const stat = statSync(file)
    if (!stat.isFile()) throw new Error('not a file')
    bytes = await readFile(file)
  } catch {
    res.statusCode = 404
    res.end()
    return
  }
  const ext = extname(file).toLowerCase()
  let body = bytes
  if (ext === '.html' && rel.replace(/\\/g, '/') === 'index.html') {
    body = Buffer.from(bytes.toString('utf8').replace(/<head([^>]*)>/i, match => `${match}${MPYTHON_EMBED_BOOT}`), 'utf8')
  }
  res.statusCode = 200
  res.setHeader('content-type', MPYTHON_WEB_TYPES[ext] ?? 'application/octet-stream')
  res.setHeader('content-length', body.byteLength)
  res.setHeader('x-content-type-options', 'nosniff')
  res.setHeader('cache-control', ext === '.html' ? 'no-store' : 'private, max-age=300')
  if (ext === '.html') res.setHeader('x-frame-options', 'SAMEORIGIN')
  res.end(req.method === 'HEAD' ? undefined : body)
}

async function serveBlocklyMedia(req, res, peer) {
  if (peer?.principal?.kind !== 'owner') {
    res.statusCode = 403
    res.end()
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.setHeader('allow', 'GET, HEAD')
    res.end()
    return
  }
  let name
  try {
    name = decodeURIComponent(new URL(req.url ?? '/', 'http://mpython.invalid').pathname.slice(BLOCKLY_MEDIA_PREFIX.length))
  } catch {
    name = ''
  }
  // Flat allow-list only: no separators, no dot-files, no traversal.
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) {
    res.statusCode = 404
    res.end()
    return
  }
  try {
    const bytes = await readFile(join(BLOCKLY_MEDIA_ROOT, name))
    res.statusCode = 200
    res.setHeader('content-type', BLOCKLY_MEDIA_TYPES[extname(name).toLowerCase()] ?? 'application/octet-stream')
    res.setHeader('content-length', bytes.byteLength)
    res.setHeader('cache-control', 'private, max-age=300')
    res.setHeader('x-content-type-options', 'nosniff')
    res.end(req.method === 'HEAD' ? undefined : bytes)
  } catch {
    res.statusCode = 404
    res.end()
  }
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(payload))
}

function methodNotAllowed(res, allow) {
  res.statusCode = 405
  res.setHeader('allow', allow)
  res.end()
}

async function readBoundedBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume?.()
      return null
    }
    chunks.push(buffer)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

/**
 * @param ctx - Cordis Host context carrying webServer and tools.
 * @param config - optional overrides from the bundle patch (see README).
 */
export async function apply(ctx, config = {}) {
  const studio = new Studio(config)
  await studio.initSystem()

  ctx.effect(() => registerAuthoringTools(ctx, studio), 'mpython-blocks: authoring tools')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: '/mpython-blocks/api',
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { ok: false, code: 'forbidden', message: 'owner access required' })
        return
      }
      if (req.method !== 'POST') {
        methodNotAllowed(res, 'POST')
        return
      }
      const essence = String(req.headers?.['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
      if (essence !== 'application/json') {
        sendJson(res, 415, { ok: false, code: 'unsupported-media-type', message: 'content-type must be application/json' })
        return
      }
      let text
      try {
        text = await readBoundedBody(req)
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad-request', message: 'request body could not be read' })
        return
      }
      if (text === null) {
        sendJson(res, 413, { ok: false, code: 'payload-too-large', message: 'request body is too large' })
        return
      }
      let body
      try { body = JSON.parse(text) } catch {
        sendJson(res, 400, { ok: false, code: 'bad-request', message: 'body must be JSON' })
        return
      }
      if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.op !== 'string') {
        sendJson(res, 400, { ok: false, code: 'bad-request', message: 'body must contain an "op" string' })
        return
      }
      let sessionId
      if (Object.prototype.hasOwnProperty.call(body, 'sessionId')) {
        if (body.sessionId !== null && typeof body.sessionId !== 'string') {
          sendJson(res, 400, { ok: false, code: 'bad-request', message: 'sessionId must be a string or null' })
          return
        }
        sessionId = body.sessionId === null ? null : body.sessionId.slice(0, 256)
      }

      try {
        if (body.op === 'studio.get') {
          const sinceRev = body.sinceRev === undefined || body.sinceRev === null ? undefined : Number(body.sinceRev)
          sendJson(res, 200, studio.statePayload({ sinceRev: Number.isFinite(sinceRev) ? sinceRev : undefined, sessionId }))
          return
        }
        if (body.op === 'studio.select') {
          if (typeof body.projectId !== 'string' || body.projectId.trim() === '') {
            sendJson(res, 400, { ok: false, code: 'bad-request', message: 'studio.select needs a projectId string' })
            return
          }
          const result = studio.selectProject(body.projectId, { sessionId })
          sendJson(res, 200, { ok: true, result, rev: studio.state.rev })
          return
        }
        if (body.op === 'studio.launch') {
          const result = await studio.launchActive({ note: typeof body.note === 'string' ? body.note : '从创作台在 mPython 中打开' }, { sessionId })
          sendJson(res, 200, { ok: true, result, rev: studio.state.rev })
          return
        }
        if (body.op === 'studio.reveal') {
          const active = studio.revealActive({ sessionId })
          revealInExplorer(active.path)
          sendJson(res, 200, { ok: true, path: active.path })
          return
        }
        sendJson(res, 400, { ok: false, code: 'unknown-op', message: `unknown op: ${body.op}` })
      } catch (error) {
        sendJson(res, 400, {
          ok: false,
          code: 'studio-error',
          message: error instanceof Error ? error.message : String(error),
          rev: studio.state.rev,
        })
      }
    },
  }), 'mpython-blocks: POST /mpython-blocks/api')

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    auth: 'required',
    path: BLOCKLY_MEDIA_ROUTE,
    handler: serveBlocklyMedia,
  }), 'mpython-blocks: GET /mpython-blocks/blockly-media/*')

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    auth: 'required',
    path: MPYTHON_WEB_ROUTE,
    handler: (req, res, peer) => serveMpythonWeb(req, res, peer, studio),
  }), 'mpython-blocks: GET /mpython-blocks/mpython-app/* (official mPython engine)')
}

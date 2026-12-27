import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { apply } from '../index.js'
import { buildElevationScript } from '../mpython-system.js'

const OWNER = { principal: { kind: 'owner' } }
const GUEST = { principal: { kind: 'user' } }

async function makeHarness(extraConfig = {}) {
  const root = await mkdtemp(join(tmpdir(), 'mpython-blocks-host-'))
  const config = {
    studioFile: join(root, 'studio', 'studio.json'),
    projectDir: join(root, 'projects'),
    backupDir: join(root, 'backups'),
    mpythonShortcut: join(root, 'missing', 'mPython.lnk'),
    mpythonExe: join(root, 'missing', 'mPython.exe'),
    ...extraConfig,
  }
  const registrations = new Map()
  const tools = new Map()
  const disposers = []
  const ctx = {
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(dispose)
      return dispose
    },
    tools: {
      register(tool) {
        assert.equal(tools.has(tool.name), false, `duplicate tool ${tool.name}`)
        tools.set(tool.name, tool)
        return () => tools.delete(tool.name)
      },
    },
    webServer: {
      register(definition) {
        registrations.set(definition.path, definition)
        return () => { if (registrations.get(definition.path) === definition) registrations.delete(definition.path) }
      },
    },
  }
  await apply(ctx, config)

  async function callRoute(routePath, { method = 'POST', body, headers = {}, peer = OWNER, url } = {}) {
    const route = registrations.get(routePath)
    assert.ok(route, `route registered: ${routePath}`)
    const payload = body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]
    const req = Readable.from(payload)
    req.method = method
    req.url = url ?? route.path
    req.headers = { 'content-type': 'application/json', ...headers }
    const result = { status: 200, headers: {}, text: '' }
    const res = {
      statusCode: 200,
      setHeader(name, value) { this.headers[name.toLowerCase()] = value },
      end(data) { result.status = this.statusCode; result.text = data === undefined ? '' : String(data) },
      get headers() { return result.headers },
      set headers(value) { result.headers = value },
    }
    await route.handler(req, res, peer)
    let json = null
    try { json = JSON.parse(result.text) } catch { /* not JSON */ }
    return { status: result.status, headers: result.headers, json, text: result.text }
  }

  async function call(options = {}) {
    return callRoute('/mpython-blocks/api', options)
  }

  return {
    get registration() { return registrations.get('/mpython-blocks/api') },
    get routes() { return [...registrations.values()] },
    tools,
    config,
    root,
    call,
    callRoute,
    async dispose() {
      for (const dispose of disposers.splice(0)) { try { await dispose() } catch { /* best effort */ } }
      await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
    },
  }
}

test('the API route is exact, owner-only, JSON-only and POST-only', async () => {
  const harness = await makeHarness()
  try {
    assert.equal(harness.registration.kind, 'exact')
    assert.equal(harness.registration.auth, 'required')
    assert.equal(harness.registration.path, '/mpython-blocks/api')
    assert.equal((await harness.call({ peer: GUEST, body: { op: 'studio.get' } })).status, 403)
    assert.equal((await harness.call({ method: 'GET' })).status, 405)
    assert.equal((await harness.call({ headers: { 'content-type': 'text/plain' }, body: { op: 'studio.get' } })).status, 415)
    assert.equal((await harness.call({ body: 'not json' })).status, 400)
    assert.equal((await harness.call({ body: { noOp: true } })).status, 400)
    assert.equal((await harness.call({ body: { op: 'nope' } })).status, 400)
    const first = await harness.call({ body: { op: 'studio.get' } })
    assert.equal(first.status, 200)
    assert.equal(first.json.ok, true)
    assert.equal(first.json.active, null)
    assert.equal(first.json.rev, 0)
    assert.equal(first.json.mpythonWeb.available, true)
    assert.equal(first.json.mpythonWeb.source, 'bundled')
    assert.match(first.json.mpythonWeb.version, /^mPython 0\.8\.8/)
    assert.equal(first.json.mpythonWeb.entryUrl, '/mpython-blocks/mpython-app/index.html')
    // An unchanged revision returns a tiny response.
    assert.equal((await harness.call({ body: { op: 'studio.get', sinceRev: 0 } })).json.unchanged, true)
  } finally {
    await harness.dispose()
  }
})

test('Blockly media is served only to the owner and only as flat bundled files', async () => {
  const harness = await makeHarness()
  try {
    const media = harness.routes.find(route => route.path === '/mpython-blocks/blockly-media')
    assert.ok(media, 'media route registered')
    assert.equal(media.kind, 'prefix')
    assert.equal(media.auth, 'required')

    const svg = await harness.callRoute(media.path, {
      method: 'GET', url: '/mpython-blocks/blockly-media/sprites.svg', headers: {},
    })
    assert.equal(svg.status, 200)
    assert.equal(svg.headers['content-type'], 'image/svg+xml')
    assert.equal(svg.headers['x-content-type-options'], 'nosniff')
    assert.match(svg.text, /<svg/)

    const head = await harness.callRoute(media.path, {
      method: 'HEAD', url: '/mpython-blocks/blockly-media/sprites.svg', headers: {},
    })
    assert.equal(head.status, 200)
    assert.equal(head.text, '')
    assert.ok(Number(head.headers['content-length']) > 0)

    assert.equal((await harness.callRoute(media.path, {
      method: 'GET', url: '/mpython-blocks/blockly-media/sprites.svg', headers: {}, peer: GUEST,
    })).status, 403)
    assert.equal((await harness.callRoute(media.path, {
      method: 'POST', url: '/mpython-blocks/blockly-media/sprites.svg', headers: {},
    })).status, 405)
    for (const bad of [
      '/mpython-blocks/blockly-media/..%2Findex.js',
      '/mpython-blocks/blockly-media/%2e%2e%2findex.js',
      '/mpython-blocks/blockly-media/.hidden',
      '/mpython-blocks/blockly-media/no-such.svg',
    ]) {
      assert.equal((await harness.callRoute(media.path, { method: 'GET', url: bad, headers: {} })).status, 404, bad)
    }
    // The API route remains the exact, named route used by the panel.
    assert.equal(harness.registration.kind, 'exact')
    assert.equal(harness.registration.path, '/mpython-blocks/api')
    assert.equal(harness.routes.length, 3)
  } finally {
    await harness.dispose()
  }
})

test('a configured mPython Web build overrides the bundled engine and is served owner-only', async () => {
  const installRoot = await mkdtemp(join(tmpdir(), 'mpython-blocks-web-'))
  try {
    const buildDir = join(installRoot, 'resources', 'app', 'build')
    await mkdir(join(buildDir, 'js'), { recursive: true })
    await mkdir(join(buildDir, 'img'), { recursive: true })
    await writeFile(join(buildDir, 'index.html'), '<!doctype html><html><head><title>mPython 9.9.9-web-test</title></head><body><script src="js/app.abc123.js"></script></body></html>')
    await writeFile(join(buildDir, 'js', 'app.abc123.js'), 'window.__mpythonWebTest = true')
    await writeFile(join(buildDir, 'img', '图标.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]))

    const harness = await makeHarness({
      mpythonExe: join(installRoot, 'mPython.exe'),
      mpythonShortcut: join(installRoot, 'missing.lnk'),
      mpythonBuildDir: buildDir,
    })
    try {
      const state = await harness.call({ body: { op: 'studio.get' } })
      assert.equal(state.status, 200)
      assert.equal(state.json.mpythonWeb.available, true)
      assert.equal(state.json.mpythonWeb.version, 'mPython 9.9.9-web-test')
      assert.equal(state.json.mpythonWeb.source, 'config')
      assert.equal(state.json.mpythonWeb.entryUrl, '/mpython-blocks/mpython-app/index.html')

      const web = harness.routes.find(route => route.path === '/mpython-blocks/mpython-app')
      assert.ok(web, 'official web route registered')
      assert.equal(web.kind, 'prefix')
      assert.equal(web.auth, 'required')

      const html = await harness.callRoute(web.path, {
        method: 'GET', url: '/mpython-blocks/mpython-app/index.html', headers: {},
      })
      assert.equal(html.status, 200)
      assert.match(html.headers['content-type'], /^text\/html/)
      assert.match(html.text, /mPython 9\.9\.9-web-test/)
      assert.equal(html.headers['x-frame-options'], 'SAMEORIGIN')
      assert.equal(html.headers['cache-control'], 'no-store')
      assert.match(html.text, /id="mx-embed-boot"/)
      assert.match(html.text, /navigator\.appVersion/)
      assert.doesNotMatch(html.text, /id="mx-diag"/)

      const js = await harness.callRoute(web.path, {
        method: 'GET', url: '/mpython-blocks/mpython-app/js/app.abc123.js', headers: {},
      })
      assert.equal(js.status, 200)
      assert.match(js.headers['content-type'], /^text\/javascript/)
      assert.equal(js.text, 'window.__mpythonWebTest = true')

      const image = await harness.callRoute(web.path, {
        method: 'GET', url: '/mpython-blocks/mpython-app/img/' + encodeURIComponent('图标.png'), headers: {},
      })
      assert.equal(image.status, 200)
      assert.equal(image.headers['content-type'], 'image/png')

      const root = await harness.callRoute(web.path, {
        method: 'GET', url: '/mpython-blocks/mpython-app', headers: {},
      })
      assert.equal(root.status, 302)
      assert.equal(root.headers.location, '/mpython-blocks/mpython-app/index.html')

      const head = await harness.callRoute(web.path, {
        method: 'HEAD', url: '/mpython-blocks/mpython-app/index.html', headers: {},
      })
      assert.equal(head.status, 200)
      assert.equal(head.text, '')
      assert.ok(Number(head.headers['content-length']) > 0)

      assert.equal((await harness.callRoute(web.path, {
        method: 'GET', url: '/mpython-blocks/mpython-app/index.html', headers: {}, peer: GUEST,
      })).status, 403)
      assert.equal((await harness.callRoute(web.path, {
        method: 'POST', url: '/mpython-blocks/mpython-app/index.html', headers: {},
      })).status, 405)
      for (const bad of [
        '/mpython-blocks/mpython-app/..%2F..%2Findex.js',
        '/mpython-blocks/mpython-app/%2e%2e/%2e%2e/index.js',
        '/mpython-blocks/mpython-app/no-such-file.js',
        '/mpython-blocks/mpython-app/js',
      ]) {
        assert.equal((await harness.callRoute(web.path, { method: 'GET', url: bad, headers: {} })).status, 404, bad)
      }
    } finally {
      await harness.dispose()
    }
  } finally {
    await rm(installRoot, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('the four authoring tools are registered as model-callable definitions', async () => {
  const harness = await makeHarness()
  try {
    assert.deepEqual([...harness.tools.keys()].sort(), ['mpython_edit', 'mpython_finish', 'mpython_open', 'mpython_shortcut'])
    for (const tool of harness.tools.values()) {
      assert.equal(typeof tool.description, 'string')
      assert.ok(tool.description.length > 20)
      assert.equal(tool.parameters.type, 'object')
      assert.equal(typeof tool.execute, 'function')
      assert.equal(typeof tool.output.render, 'function')
      assert.equal(typeof tool.output.schema, 'object')
      assert.equal(tool.host, 'independent')
    }
    const open = harness.tools.get('mpython_open')
    assert.ok(open.guidance?.text.includes('mpython_open'))
    assert.equal(open.guidance?.order, 'TOOL_WRITE')
    assert.equal(open.parameters.properties.create.type, 'boolean')
    const edit = harness.tools.get('mpython_edit')
    assert.ok(edit.parameters.properties.ops.items.properties.kind.enum.includes('set_field'))
    assert.ok(edit.parameters.properties.ops.items.properties.kind.enum.includes('add_block'))
    assert.equal(edit.parameters.properties.ops.items.properties.parent_ref.type, 'string')
  } finally {
    await harness.dispose()
  }
})

test('agent tool flow writes real mxml and the process API reflects each step', async () => {
  const harness = await makeHarness()
  try {
    const open = harness.tools.get('mpython_open')
    const edit = harness.tools.get('mpython_edit')
    const finish = harness.tools.get('mpython_finish')
    const opened = await open.execute({ path: 'agent-demo.mxml', create: true, template: 'sync_time', note: '先读官方示例' }, {})
    assert.equal(opened.project.stepCount, 1)
    assert.match(opened.outline.join('\n'), /b\d+\s+同步网络时间 · 时区\(timezone\)=8 · 授时服务器\(server\)=time\.windows\.com/)
    const ref = opened.outline.join('\n').match(/(b\d+)\s+同步网络时间/)[1]

    const edited = await edit.execute({ note: '把授时服务器换成阿里云', ops: [{ kind: 'set_field', ref, field: 'server', value: 'ntp.aliyun.com' }] }, {})
    assert.equal(edited.project.stepCount, 2)
    assert.match(edited.changes[0], /ntp\.aliyun\.com/)
    assert.ok(readFileSync(join(harness.config.projectDir, 'agent-demo.mxml'), 'utf8').includes('ntp.aliyun.com'))

    const done = await finish.execute({ summary: '改好了，文件在项目目录。', note: '编写完成' }, {})
    assert.equal(done.project.status, 'done')
    assert.equal(done.project.stepCount, 3)

    const payload = (await harness.call({ body: { op: 'studio.get' } })).json
    assert.equal(payload.active.title, 'agent-demo')
    assert.equal(payload.active.status, 'done')
    assert.equal(payload.active.events.length, 3)
    assert.deepEqual(payload.active.events.map(event => event.kind), ['create', 'edit', 'finish'])
    assert.equal(payload.active.events[1].title, '把授时服务器换成阿里云')
    assert.match(payload.active.events[1].afterXml, /ntp\.aliyun\.com/)
    assert.equal(payload.paths.projectDir, harness.config.projectDir)
    assert.equal(typeof payload.mpython, 'object')

    // A changed revision returns full state; the same revision is unchanged.
    const meta = (await harness.call({ body: { op: 'studio.get', sinceRev: payload.rev - 1 } })).json
    assert.equal(meta.unchanged, false)
    assert.equal(meta.active.events.length, 3)
    assert.equal((await harness.call({ body: { op: 'studio.get', sinceRev: payload.rev } })).json.unchanged, true)

    // Tool text is readable for the user/model, not raw JSON.
    const text = edit.output.render({}, edited)[0].text
    assert.match(text, /第 2 步已保存/)
    assert.match(text, /本步改动/)
    assert.match(text, /ntp\.aliyun\.com/)
    const finishText = finish.output.render({}, done)[0].text
    assert.match(finishText, /编写完成/)
    assert.match(finishText, /改好了/)
  } finally {
    await harness.dispose()
  }
})

test('conversation sessions are isolated: a new chat does not inherit the previous studio history', async () => {
  const harness = await makeHarness()
  try {
    const open = harness.tools.get('mpython_open')
    const finish = harness.tools.get('mpython_finish')
    const sessionA = { agent: { session: { id: 'session-a' } } }
    const sessionB = { agent: { session: { id: 'session-b' } } }

    await open.execute({ path: 'session-a.mxml', create: true, template: 'sync_time', note: 'A 对话开始' }, sessionA)
    await open.execute({ path: 'session-b.mxml', create: true, template: 'blank', note: 'B 对话开始' }, sessionB)
    await finish.execute({ summary: 'A 对话完成。', note: '完成 A' }, sessionA)

    const a = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-a' } })).json
    const b = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-b' } })).json
    assert.equal(a.sessionId, 'session-a')
    assert.equal(a.active.title, 'session-a')
    assert.equal(a.active.events.length, 2)
    assert.equal(b.sessionId, 'session-b')
    assert.equal(b.active.title, 'session-b')
    assert.equal(b.active.events.length, 1)
    assert.equal(b.active.status, 'writing')

    // A new conversation (and a draft with no Session yet) starts clean.
    const fresh = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-new' } })).json
    assert.equal(fresh.active, null)
    assert.equal(fresh.activeProjectId, null)
    const draft = (await harness.call({ body: { op: 'studio.get', sessionId: null } })).json
    assert.equal(draft.sessionId, null)
    assert.equal(draft.active, null)
    // Callers that omit sessionId (older clients/tests) still use their own default scope.
    const legacyDefault = (await harness.call({ body: { op: 'studio.get' } })).json
    assert.equal(legacyDefault.sessionId, 'default')
    assert.equal(legacyDefault.active, null)
    // Malformed session ids are rejected rather than silently leaking a scope.
    assert.equal((await harness.call({ body: { op: 'studio.get', sessionId: 42 } })).status, 400)
    assert.equal((await harness.call({ body: { op: 'studio.get', sessionId: { id: 'session-a' } } })).status, 400)
  } finally {
    await harness.dispose()
  }
})

test('the project picker lists and switches projects inside one conversation only', async () => {
  const harness = await makeHarness()
  try {
    const open = harness.tools.get('mpython_open')
    const picker = { agent: { session: { id: 'session-picker' } } }
    const other = { agent: { session: { id: 'session-other' } } }
    const first = await open.execute({ path: 'picker-one.mxml', create: true, template: 'sync_time', note: '先写第一个' }, picker)
    const second = await open.execute({ path: 'picker-two.mxml', create: true, template: 'blank', note: '再写第二个' }, picker)
    const otherOpened = await open.execute({ path: 'picker-other.mxml', create: true, template: 'blank', note: '另一个对话' }, other)

    let payload = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-picker' } })).json
    assert.equal(payload.active.id, second.project.id)
    assert.equal(payload.projects.length, 2)
    const firstSummary = payload.projects.find(project => project.id === first.project.id)
    assert.equal(firstSummary.title, 'picker-one')
    assert.equal(firstSummary.stepCount, 1)
    assert.equal(firstSummary.active, false)
    assert.equal(payload.projects.find(project => project.id === second.project.id).active, true)

    const revBefore = payload.rev
    const switched = await harness.call({ body: { op: 'studio.select', sessionId: 'session-picker', projectId: first.project.id } })
    assert.equal(switched.status, 200)
    assert.equal(switched.json.ok, true)
    assert.equal(switched.json.result.changed, true)
    assert.equal(switched.json.rev, revBefore + 1)
    payload = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-picker' } })).json
    assert.equal(payload.active.id, first.project.id)
    assert.equal(payload.active.title, 'picker-one')
    assert.equal(payload.active.events.length, 1, 'switching projects must not add a writing step')
    assert.equal(payload.projects.length, 2)
    assert.equal(payload.projects.find(project => project.id === first.project.id).active, true)
    assert.equal(payload.projects.find(project => project.id === second.project.id).active, false)

    const again = (await harness.call({ body: { op: 'studio.select', sessionId: 'session-picker', projectId: first.project.id } })).json
    assert.equal(again.result.changed, false)
    assert.equal(again.rev, payload.rev)

    const otherPayload = (await harness.call({ body: { op: 'studio.get', sessionId: 'session-other' } })).json
    assert.equal(otherPayload.projects.length, 1)
    assert.equal(otherPayload.projects[0].title, 'picker-other')
    const cross = await harness.call({ body: { op: 'studio.select', sessionId: 'session-picker', projectId: otherOpened.project.id } })
    assert.equal(cross.status, 400)
    assert.match(cross.json.message, /找不到该项目/)
    const draft = (await harness.call({ body: { op: 'studio.get', sessionId: null } })).json
    assert.deepEqual(draft.projects, [])
    assert.equal((await harness.call({ body: { op: 'studio.select', sessionId: null, projectId: first.project.id } })).status, 400)
    const missing = await harness.call({ body: { op: 'studio.select', sessionId: 'session-picker' } })
    assert.equal(missing.status, 400)
    assert.equal(missing.json.code, 'bad-request')
  } finally {
    await harness.dispose()
  }
})

test('a UI launch without a usable mPython reports the failure and records it instead of claiming success', async () => {
  const harness = await makeHarness()
  try {
    const opened = await harness.tools.get('mpython_open').execute({ path: 'launch-missing.mxml', create: true, template: 'sync_time' }, {})
    assert.equal(opened.project.stepCount, 1)
    const launched = await harness.call({ body: { op: 'studio.launch', note: '在 mPython 中打开' } })
    assert.equal(launched.status, 200)
    assert.equal(launched.json.ok, true)
    assert.equal(launched.json.result.ok, false)
    assert.equal(launched.json.result.code, 'mpython-missing')
    const state = (await harness.call({ body: { op: 'studio.get' } })).json
    assert.equal(state.active.events.length, 2)
    assert.equal(state.active.events[1].kind, 'launch')
    assert.equal(state.active.events[1].meta.ok, false)
    assert.match(state.active.events[1].detail, /找不到 mPython|不存在|未配置|未能启动/)
  } finally {
    await harness.dispose()
  }
})

test('the UAC fallback script quotes paths and exits 1223 when cancelled', () => {
  const script = buildElevationScript("C:\\Program Files\\m'Python\\mPython.exe", 'D:\\work\\a b\\工程.mxml')
  assert.match(script, /Start-Process -FilePath 'C:\\Program Files\\m''Python\\mPython\.exe'/)
  assert.match(script, /-ArgumentList \$arg -Verb RunAs/)
  assert.match(script, /\$arg = '"D:\\work\\a b\\工程\.mxml"'/)
  assert.match(script, /exit 1223/)
  assert.match(script, /exit 0/)
})

test('open validation rejects unsafe or unsupported paths without touching files', async () => {
  const harness = await makeHarness()
  try {
    const open = harness.tools.get('mpython_open')
    await assert.rejects(() => open.execute({ path: 'bad.txt', create: true, template: 'blank' }, {}), /\.mxml/)
    await assert.rejects(() => open.execute({ create: true, template: 'blank' }, {}), /需要提供 path/)
    await assert.rejects(() => open.execute({ path: 'x.mxml' }, {}), /找不到工程文件/)
    await assert.rejects(() => open.execute({ path: 'x.mxml', create: true, template: 'nope' }, {}), /template 只能是/)
    assert.equal(existsSync(join(harness.config.projectDir, 'bad.txt')), false)
    assert.equal(existsSync(join(harness.config.projectDir, 'x.mxml')), false)
    assert.equal((await harness.call({ body: { op: 'studio.get' } })).json.active, null)
  } finally {
    await harness.dispose()
  }
})

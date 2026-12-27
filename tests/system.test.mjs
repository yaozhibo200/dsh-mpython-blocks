import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { launchEnvironment, launchMpython, getMpythonRuntime } from '../mpython-system.js'

test('launchEnvironment strips the ELECTRON_RUN_AS_NODE inherited from DSH', () => {
  const original = process.env.ELECTRON_RUN_AS_NODE
  process.env.ELECTRON_RUN_AS_NODE = '1'
  try {
    const env = launchEnvironment({ __COMPAT_LAYER: 'RunAsInvoker', CUSTOM: 'yes' })
    assert.equal(Object.prototype.hasOwnProperty.call(env, 'ELECTRON_RUN_AS_NODE'), false)
    assert.equal(env.__COMPAT_LAYER, 'RunAsInvoker')
    assert.equal(env.CUSTOM, 'yes')
    // The caller's environment is not mutated.
    assert.equal(process.env.ELECTRON_RUN_AS_NODE, '1')
  } finally {
    if (original === undefined) delete process.env.ELECTRON_RUN_AS_NODE
    else process.env.ELECTRON_RUN_AS_NODE = original
  }
})

test('getMpythonRuntime falls back to the configured exe and reports the shortcut state', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-runtime-'))
  try {
    const fakeExe = join(root, 'fake-mPython.exe')
    await writeFile(fakeExe, '')
    const runtime = await getMpythonRuntime({ mpythonShortcut: join(root, 'none.lnk'), mpythonExe: fakeExe })
    assert.equal(runtime.shortcutExists, false)
    assert.equal(runtime.shortcutTarget, null)
    assert.equal(runtime.exe, fakeExe)
    assert.equal(runtime.exeExists, true)
    assert.equal(runtime.via, 'config')
    assert.equal((await getMpythonRuntime({ mpythonShortcut: join(root, 'none.lnk'), mpythonExe: join(root, 'none.exe') })).via, 'none')
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('launchMpython reports missing files/executables explicitly instead of claiming success', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-launch-'))
  try {
    const file = join(root, 'demo.mxml')
    await writeFile(file, '<xml></xml>', 'utf8')
    const missingFile = await launchMpython({ exe: process.execPath, filePath: join(root, 'missing.mxml'), elevate: false })
    assert.equal(missingFile.ok, false)
    assert.equal(missingFile.code, 'file-missing')
    const missingExe = await launchMpython({ exe: join(root, 'missing.exe'), filePath: file, elevate: false })
    assert.equal(missingExe.ok, false)
    assert.equal(missingExe.code, 'mpython-missing')
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('launchMpython detects a child that exits immediately instead of trusting spawn', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-launch-'))
  try {
    const file = join(root, 'not-javascript.mxml')
    await writeFile(file, '<xml><block type="x"></block></xml>', 'utf8')
    const result = await launchMpython({ exe: process.execPath, filePath: file, elevate: false })
    assert.equal(result.ok, false)
    assert.equal(result.code, 'exited-early')
    assert.match(result.message, /启动后立即退出/)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

test('launchMpython reports success after the child stays alive for the grace period', async () => {
  const root = await mkdtemp(join(tmpdir(), 'mpython-launch-'))
  try {
    const file = join(root, 'alive.mxml')
    // launchMpython passes only the file path to the executable.  A real Node
    // script that stays alive exercises the positive grace-period path without
    // requiring mPython or UAC.  It exits on its own shortly after the test.
    await writeFile(file, 'setTimeout(() => {}, 3200);\n', 'utf8')
    const result = await launchMpython({ exe: process.execPath, filePath: file, elevate: false })
    assert.equal(result.ok, true)
    assert.equal(result.launched, true)
    assert.equal(result.elevated, false)
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 15, retryDelay: 100 })
  }
})

/**
 * Windows integration helpers for the mPython authoring studio.
 *
 * mPython ships with a requireAdministrator manifest.  We first try a normal
 * spawn with Windows' documented RunAsInvoker compatibility layer (no extra
 * privilege), which is enough to open the editor for most desktop workflows.
 * If Windows still refuses the launch we fall back to the standard UAC prompt;
 * the file is always saved before either path is attempted.
 */

import { spawn, execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

const PS = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
export const ELEVATION_TIMEOUT_MS = 120_000

export function psLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`
}

export function encodePowerShell(script) {
  return Buffer.from(script, 'utf16le').toString('base64')
}

/**
 * DSH runs its shell/tool environment with ELECTRON_RUN_AS_NODE=1.  Inheriting
 * that into mPython.exe makes Electron execute the .mxml as Node code instead
 * of launching the app, so every child launch must drop it explicitly.
 */
export function launchEnvironment(extra = {}) {
  const env = { ...process.env, ...extra }
  delete env.ELECTRON_RUN_AS_NODE
  return env
}

function runPowerShell(script, { timeoutMs = 20_000 } = {}) {
  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      resolve(result)
    }
    let child
    try {
      child = execFile(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodePowerShell(script)], {
        windowsHide: true,
        timeout: timeoutMs,
        maxBuffer: 256 * 1024,
        encoding: 'utf8',
      }, (error, stdout, stderr) => {
        if (error) finish({ ok: false, code: error.code ?? 1, message: (stderr || error.message || 'PowerShell failed').trim() })
        else finish({ ok: true, stdout: String(stdout).trim(), stderr: String(stderr ?? '').trim() })
      })
    } catch (error) {
      finish({ ok: false, code: 'spawn-failed', message: error instanceof Error ? error.message : String(error) })
    }
  })
}

/** Read the target of a .lnk through the standard WScript.Shell shortcut API. */
export async function resolveShortcutTarget(shortcutPath) {
  if (!shortcutPath || !existsSync(shortcutPath)) return null
  const script = [
    "$ErrorActionPreference = 'Stop'",
    '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
    '$ws = New-Object -ComObject WScript.Shell',
    `$sc = $ws.CreateShortcut(${psLiteral(shortcutPath)})`,
    '[Console]::Out.Write($sc.TargetPath)',
  ].join('\r\n')
  const result = await runPowerShell(script)
  if (!result.ok) return null
  const target = (result.stdout || '').trim().replace(/^"|"$/g, '')
  return target || null
}

/** Resolve the configured shortcut first, then fall back to the explicit exe. */
export async function getMpythonRuntime(config = {}) {
  const shortcutPath = config.mpythonShortcut ? String(config.mpythonShortcut) : ''
  const configuredExe = config.mpythonExe ? String(config.mpythonExe) : ''
  let shortcutTarget = null
  if (shortcutPath && existsSync(shortcutPath)) shortcutTarget = await resolveShortcutTarget(shortcutPath)
  const exe = shortcutTarget && existsSync(shortcutTarget) ? shortcutTarget : configuredExe
  const exeExists = Boolean(exe && existsSync(exe))
  return {
    shortcutPath,
    shortcutExists: Boolean(shortcutPath && existsSync(shortcutPath)),
    shortcutTarget,
    exe,
    exeExists,
    via: !exeExists ? 'none' : (shortcutTarget && shortcutTarget === exe ? 'shortcut' : 'config'),
  }
}

/** Build the helper script used for the UAC fallback (exported for tests). */
export function buildElevationScript(exe, filePath) {
  const argument = `"${String(filePath).replace(/"/g, '\\"')}"`
  return [
    "$ErrorActionPreference = 'Stop'",
    'try {',
    `  $arg = ${psLiteral(argument)}`,
    `  Start-Process -FilePath ${psLiteral(exe)} -ArgumentList $arg -Verb RunAs -ErrorAction Stop | Out-Null`,
    '  exit 0',
    '} catch {',
    '  [Console]::Error.WriteLine($_.Exception.Message)',
    "  if ($_.Exception.Message -match 'cancel|取消') { exit 1223 }",
    '  exit 1',
    '}',
  ].join('\r\n')
}

function launchElevated(exe, filePath) {
  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      resolve(result)
    }
    let child
    try {
      child = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-EncodedCommand', encodePowerShell(buildElevationScript(exe, filePath))], {
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'ignore'],
        env: launchEnvironment(),
      })
    } catch (error) {
      finish({ ok: false, code: 'elevation-failed', message: error instanceof Error ? error.message : String(error) })
      return
    }
    child.once('error', (error) => {
      finish({ ok: false, code: 'elevation-failed', message: error instanceof Error ? error.message : String(error) })
    })
    child.once('close', (code) => {
      if (code === 0) finish({ ok: true, elevated: true })
      else if (code === 1223) finish({ ok: false, code: 'elevation-cancelled', message: '你取消了管理员权限请求。' })
      else finish({ ok: false, code: 'elevation-failed', message: '无法请求管理员权限（UAC 提权失败）。' })
    })
    const timer = setTimeout(() => {
      try { child.kill() } catch { /* helper may have exited */ }
      finish({ ok: false, code: 'elevation-timeout', message: '等待管理员权限超时（120 秒）。' })
    }, ELEVATION_TIMEOUT_MS)
    timer.unref?.()
  })
}

function isMpythonAlreadyRunning(exe) {
  // Only apply the single-instance guard to the real mPython executable; test
  // harnesses may point mpythonExe at any executable.
  if (!exe || basename(exe).toLowerCase() !== 'mpython.exe') return Promise.resolve(false)
  return new Promise((resolve) => {
    execFile('tasklist.exe', ['/FI', 'IMAGENAME eq mPython.exe', '/FO', 'CSV', '/NH'], { windowsHide: true, timeout: 5000 }, (error, stdout) => {
      if (error) resolve(false)
      else resolve(/mpython\.exe/i.test(String(stdout)))
    })
  })
}

/**
 * Launch mPython with a saved project file.  The caller is responsible for
 * writing the file first.  Returns an explicit outcome rather than claiming
 * success for a failed or blocked launch.
 */
export async function launchMpython({ exe, filePath, cwd, elevate = true, preferUac = false }) {
  if (!filePath || !existsSync(filePath)) return { ok: false, code: 'file-missing', message: '工程文件不存在，尚未启动 mPython。' }
  if (!exe || !existsSync(exe)) return { ok: false, code: 'mpython-missing', message: `找不到 mPython：${exe || '（未配置）'}`, exe }
  if (await isMpythonAlreadyRunning(exe)) {
    return {
      ok: false,
      code: 'already-running',
      message: 'mPython 已经在运行。它是单实例程序，直接再启动不会加载新文件；请先在 mPython 窗口里关闭它，再点一次「在 mPython 中打开」。',
      exe,
    }
  }
  if (!preferUac) {
    const direct = await new Promise((resolve) => {
      let settled = false
      const finish = (result) => { if (!settled) { settled = true; resolve(result) } }
      let child
      try {
        child = spawn(exe, [filePath], {
          cwd: cwd && existsSync(cwd) ? cwd : dirname(exe),
          detached: true,
          stdio: 'ignore',
          windowsHide: false,
          env: launchEnvironment({ __COMPAT_LAYER: 'RunAsInvoker' }),
        })
      } catch (error) {
        finish({ ok: false, code: error?.code || 'launch-failed', message: error instanceof Error ? error.message : String(error) })
        return
      }
      child.once('error', (error) => finish({ ok: false, code: error?.code || 'launch-failed', message: error instanceof Error ? error.message : String(error) }))
      let aliveTimer = null
      child.once('spawn', () => {
        // A spawn event only means CreateProcess succeeded.  Electron can still
        // exit immediately (e.g. when started as Node, or when it rejects a
        // non-elevated start); report success only after the main process has
        // stayed alive for a short grace period.
        aliveTimer = setTimeout(() => {
          if (settled) return
          try { child.unref() } catch {}
          finish({ ok: true, launched: true, elevated: false })
        }, 2000)
      })
      child.once('exit', (code, signal) => {
        if (settled) return
        if (aliveTimer) clearTimeout(aliveTimer)
        try { child.unref() } catch {}
        finish({
          ok: false,
          code: 'exited-early',
          message: `mPython 启动后立即退出（exit ${code ?? signal ?? '?'}）。可能是它需要管理员权限，或当前环境无法直接启动它。`,
        })
      })
    })
    if (direct.ok) return { ok: true, ...direct, exe, filePath, via: 'mPython.lnk target', note: '已直接打开 mPython（非提权）。' }
    const canFallback = direct.code === 'EACCES' || direct.code === 'exited-early'
    if (!canFallback || process.platform !== 'win32' || !elevate) {
      return { ...direct, ok: false, exe, filePath, message: direct.message || '未能启动 mPython。' }
    }
    const elevated = await launchElevated(exe, filePath)
    if (elevated.ok) return { ok: true, launched: true, elevated: true, exe, filePath, via: 'UAC', note: '已请求管理员权限并打开 mPython。' }
    return { ...elevated, ok: false, exe, filePath, message: elevated.message || '未能启动 mPython。' }
  }
  const elevated = await launchElevated(exe, filePath)
  if (elevated.ok) return { ok: true, launched: true, elevated: true, exe, filePath, via: 'UAC', note: '已请求管理员权限并打开 mPython。' }
  return { ...elevated, ok: false, exe, filePath, message: elevated.message || '未能启动 mPython。' }
}

/** Create a .lnk that opens a project file in mPython. */
export async function writeProjectShortcut({ shortcutPath, targetExe, filePath, workingDir, iconPath }) {
  if (!shortcutPath) throw new Error('缺少快捷方式路径。')
  if (!targetExe || !existsSync(targetExe)) throw new Error(`找不到 mPython 可执行文件：${targetExe || '（未配置）'}`)
  const argumentsText = `"${String(filePath).replace(/"/g, '\\"')}"`
  const script = [
    "$ErrorActionPreference = 'Stop'",
    '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
    '$ws = New-Object -ComObject WScript.Shell',
    `$sc = $ws.CreateShortcut(${psLiteral(shortcutPath)})`,
    `$sc.TargetPath = ${psLiteral(targetExe)}`,
    `$sc.Arguments = ${psLiteral(argumentsText)}`,
    `$sc.WorkingDirectory = ${psLiteral(workingDir || dirname(targetExe))}`,
    `$sc.IconLocation = ${psLiteral(iconPath || `${targetExe},0`)}`,
    `$sc.Description = ${psLiteral(`用 mPython 打开 ${basename(filePath)}`)}`,
    '$sc.Save()',
  ].join('\r\n')
  const result = await runPowerShell(script)
  if (!result.ok) throw new Error(result.message || '创建快捷方式失败。')
  return shortcutPath
}

/** Show the file in Windows Explorer. */
export function revealInExplorer(filePath) {
  if (!filePath || !existsSync(filePath)) throw new Error('文件不存在。')
  const child = spawn('explorer.exe', ['/select,', filePath], { detached: true, stdio: 'ignore', windowsHide: false })
  child.once('error', () => {})
  child.unref()
}

/**
 * Discover the Web build that ships inside the locally installed mPython
 * desktop application.
 *
 * mPython's own renderer + Python generator are a Vue/Blockly application
 * under `<mPython install>/resources/app/build`.  The desktop app and the
 * official online edition run the same web build; serving that directory from
 * our owner-only route lets the studio embed the real editor (all blocks and
 * its own `teachPyCode`) instead of reimplementing thousands of blocks.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MPYTHON_WEB_ROUTE = '/mpython-blocks/mpython-app'
/** The mPython Web engine bundled with this plugin (version-matched to mPython.lnk). */
export const BUNDLED_MPYTHON_WEB_DIR = fileURLToPath(new URL('./assets/mpython-web/', import.meta.url))

/** Best-effort version from the build's <title>. */
function readVersion(html) {
  const match = /<title>([^<]*)<\/title>/i.exec(html)
  return match ? match[1].trim() : null
}

function hasAppScript(buildDir) {
  try {
    return readdirSync(join(buildDir, 'js')).some(name => /^app\.[a-z0-9]+\.js$/i.test(name))
  } catch {
    return false
  }
}

/**
 * Resolve the mPython Web build.
 *
 * `config.mpythonBuildDir` wins when set; otherwise the bundled build is used,
 * then the build beside the resolved `mPython.exe`.  Returns
 * `{ available, dir, version }` and never throws for a missing/corrupt install.
 */
export function resolveMpythonWebBuild(mpythonInfo = {}, config = {}) {
  const candidates = []
  if (config.mpythonBuildDir) candidates.push({ dir: resolve(String(config.mpythonBuildDir)), source: 'config' })
  candidates.push({ dir: BUNDLED_MPYTHON_WEB_DIR, source: 'bundled' })
  if (mpythonInfo?.exe) candidates.push({ dir: join(dirname(mpythonInfo.exe), 'resources', 'app', 'build'), source: 'install' })

  let lastReason = '未找到 mPython 原版 Web 构建（内置 assets/mpython-web 与安装目录中均缺失）。'
  for (const { dir, source } of candidates) {
    try {
      const index = join(dir, 'index.html')
      if (!existsSync(index) || !hasAppScript(dir)) continue
      const version = readVersion(readFileSync(index, 'utf8'))
      return { available: true, dir, version, source }
    } catch (error) {
      lastReason = `读取 mPython Web 构建失败：${error instanceof Error ? error.message : String(error)}`
    }
  }
  return { available: false, dir: null, version: null, source: null, reason: lastReason }
}

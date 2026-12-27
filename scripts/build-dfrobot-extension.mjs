/**
 * Generate the mPython "自制扩展" files for every DFRobot device and package
 * each device as its own installable ZIP.
 *
 * Output layout (extensions/dfrobot-gravity/):
 *   block_other_data.json                  registry for all generated devices
 *   blockly_other/<id>/{blocks.js,generators.js,toolbox.xml}
 *   packages/<id>.zip                      one independent extension + installer
 *   dfrobot-mpython-extensions-collection.zip   collection of the packages
 *   install.* / uninstall.*                installer that installs every device
 *                                          in the root manifest (kept separate
 *                                          in mPython's extension list)
 *
 * A per-device package contains exactly one `block_other_data.json` entry, so
 * install.cmd only installs (or uninstalls) that device.
 *
 * Usage: node scripts/build-dfrobot-extension.mjs
 */
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { DFR_EXTENSIONS, DFR_DEVICES, DFR_METADATA, DFR_BLOCK_DEFS } from '../src/dfrobot-extension.js'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const root = resolve(scriptDir, '..')
const extensionRoot = join(root, 'extensions', 'dfrobot-gravity')
const customRoot = join(extensionRoot, 'blockly_other')
const packagesRoot = join(extensionRoot, 'packages')

// ── deterministic minimal ZIP (deflate, UTF-8 names) ──────────────────────
function crc32(buffer) {
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i]
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1))
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}
function dosDateTime(date) {
  const year = Math.max(1980, date.getFullYear())
  const time = ((date.getHours() & 0x1F) << 11) | ((date.getMinutes() & 0x3F) << 5) | (Math.floor(date.getSeconds() / 2) & 0x1F)
  const day = (((year - 1980) & 0x7F) << 9) | (((date.getMonth() + 1) & 0x0F) << 5) | (date.getDate() & 0x1F)
  return { time, day }
}
function makeZip(entries) {
  const local = []
  const central = []
  let offset = 0
  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8')
    const data = entry.data
    const compressed = deflateRawSync(data, { level: 9 })
    const crc = crc32(data)
    const { time, day } = dosDateTime(entry.mtime ?? new Date())
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034B50, 0)
    header.writeUInt16LE(20, 4)
    header.writeUInt16LE(0x0800, 6)
    header.writeUInt16LE(8, 8)
    header.writeUInt16LE(time, 10)
    header.writeUInt16LE(day, 12)
    header.writeUInt32LE(crc, 14)
    header.writeUInt32LE(compressed.length, 18)
    header.writeUInt32LE(data.length, 22)
    header.writeUInt16LE(name.length, 26)
    header.writeUInt16LE(0, 28)
    local.push(header, name, compressed)

    const record = Buffer.alloc(46)
    record.writeUInt32LE(0x02014B50, 0)
    record.writeUInt16LE(20, 4)
    record.writeUInt16LE(20, 6)
    record.writeUInt16LE(0x0800, 8)
    record.writeUInt16LE(8, 10)
    record.writeUInt16LE(time, 12)
    record.writeUInt16LE(day, 14)
    record.writeUInt32LE(crc, 16)
    record.writeUInt32LE(compressed.length, 20)
    record.writeUInt32LE(data.length, 24)
    record.writeUInt16LE(name.length, 28)
    record.writeUInt16LE(0, 30)
    record.writeUInt16LE(0, 32)
    record.writeUInt16LE(0, 34)
    record.writeUInt16LE(0, 36)
    record.writeUInt32LE(0, 38)
    record.writeUInt32LE(offset, 42)
    central.push(record, name)
    offset += header.length + name.length + compressed.length
  }
  const centralSize = central.reduce((sum, buffer) => sum + buffer.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054B50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(centralSize, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)
  return Buffer.concat([...local, ...central, end])
}

const sorted = entries => [...entries].sort((a, b) => a.name.localeCompare(b.name))

// ── generate extension files ──────────────────────────────────────────────
await rm(customRoot, { recursive: true, force: true })
await rm(packagesRoot, { recursive: true, force: true })
await mkdir(customRoot, { recursive: true })
await mkdir(packagesRoot, { recursive: true })
for (const extension of DFR_EXTENSIONS) {
  const dir = join(customRoot, extension.id)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'blocks.js'), extension.blocksJs, 'utf8')
  await writeFile(join(dir, 'generators.js'), extension.generatorsJs, 'utf8')
  await writeFile(join(dir, 'toolbox.xml'), `${extension.toolboxXml}\n`, 'utf8')
}
await writeFile(join(extensionRoot, 'block_other_data.json'), `${JSON.stringify(DFR_METADATA, null, 2)}\n`, 'utf8')

// Windows PowerShell 5.1 treats a UTF-8 file without a BOM as ANSI.
for (const name of ['install.ps1', 'uninstall.ps1']) {
  const path = join(extensionRoot, name)
  const text = await readFile(path, 'utf8')
  if (!text.startsWith('\uFEFF')) await writeFile(path, `\uFEFF${text}`, 'utf8')
}
const installerFiles = {}
for (const name of ['install.cmd', 'install.ps1', 'uninstall.cmd', 'uninstall.ps1']) {
  installerFiles[name] = await readFile(join(extensionRoot, name))
}

// ── per-device README ─────────────────────────────────────────────────────
function esc(text) {
  return String(text).replace(/\|/g, '\\|').replace(/\n/g, ' ')
}
function deviceInterfaceLine(device) {
  if (device.kind === 'analog') return `模拟输入仅支持 **P0–P3**（ADC）；默认接口 **P${device.defaultPin ?? 0}**，可在积木里改。`
  if (device.kind === 'digital') return `数字接口可选 **P0–P16、P19、P20**；默认接口 **P${device.defaultPin ?? 8}**，可在积木里改。`
  if (device.kind === 'i2c') return `I2C 接口为 **SCL / SDA 两个引脚**，默认 **P19 / P20**，可在积木里改；器件地址由驱动内部处理${device.addressNote ? `（${device.addressNote}）` : '（能自动探测的已做探测）'}。`
  const pin = device.blocks?.[0]?.fields?.find(f => f.name === 'PIN')?.default
  return `控制接口在积木里下拉选择${pin != null ? `，默认 **P${pin}**` : ''}。`
}
function deviceReadme(device, extension) {
  const types = extension.blocks
  const blocks = types.map(type => ({ type, ...(DFR_BLOCK_DEFS[type] || {}) })).filter(block => block.message)
  const lines = [
    `# ${extension.title} · mPython 自制扩展`,
    '',
    `本 ZIP 只包含 **${device.name}** 这一个设备的扩展（扩展 ID：\`${extension.id}\`），不会和本仓库其它 DFRobot 设备融在一起。`,
    '',
    `- SKU：${device.sku}`,
    `- 分组：${device.group || '—'}`,
    `- wiki：${device.wiki}`,
    `- 扩展类型：\`${extension.category}\``,
    '',
    '## 安装 / 卸载',
    '',
    '1. 完全退出 mPython（任务栏/托盘里也不要留）。',
    '2. 把本 ZIP 解压到任意空文件夹。',
    '3. 双击 `install.cmd`；脚本只登记本设备，保留其它自制扩展，并在修改前备份 `block_other_data.json`。',
    '4. 重新打开 mPython →「扩展」→ 找到「' + extension.title + '」。',
    '5. 卸载：运行同目录 `uninstall.cmd`（只移除本设备）。',
    '',
    '## 接口与接线',
    '',
    `- ${deviceInterfaceLine(device)}`,
    ...(device.notes ? [`- ${device.notes}`] : []),
    '- 接线前请对照 wiki 的引脚定义和供电要求；不要把执行器/5V 大电流直接接到 P19/P20（I2C 复用）。',
    '',
    '## 积木',
    '',
    '| 积木类型 | 积木文字 |',
    '| --- | --- |',
    ...blocks.map(block => `| \`${block.type}\` | ${esc(block.message)} |`),
    '',
    '> 在 mPython 中，拖出积木后直接在字段里选接口；不需要填写 I2C 地址码。',
    '',
    '## 验证与限制',
    '',
    '- 已做生成器一致性与仿真/静态测试；**未接实物**，实际读数精度、供电和带载能力以实物与 wiki 为准。',
    '- 驱动函数内联在本扩展里，不依赖额外 Python 库。',
    '- 支持主控：`mPython,mPython_V3`。',
    '',
  ]
  return lines.join('\n')
}

// ── build per-device packages ─────────────────────────────────────────────
const packageZips = []
const mtime = new Date('2026-12-27T00:00:00+08:00')
for (const extension of DFR_EXTENSIONS) {
  const device = DFR_DEVICES.find(item => item.id === extension.deviceId)
  const entry = DFR_METADATA.find(item => item.id === extension.id)
  const extDir = join(customRoot, extension.id)
  const files = [
    { name: 'README.md', data: Buffer.from(deviceReadme(device, extension), 'utf8') },
    ...Object.entries(installerFiles).map(([name, data]) => ({ name, data })),
    { name: 'block_other_data.json', data: Buffer.from(`${JSON.stringify([entry], null, 2)}\n`, 'utf8') },
    ...[
      ['blocks.js', extension.blocksJs],
      ['generators.js', extension.generatorsJs],
      ['toolbox.xml', `${extension.toolboxXml}\n`],
    ].map(([name, data]) => ({ name: `blockly_other/${extension.id}/${name}`, data: Buffer.from(data, 'utf8') })),
  ]
  // Make sure the files that were written above really match the package.
  for (const name of ['blocks.js', 'generators.js', 'toolbox.xml']) {
    const onDisk = await readFile(join(extDir, name))
    const inZip = files.find(file => file.name.endsWith(`/${name}`))
    if (!onDisk.equals(inZip.data)) throw new Error(`${extension.id}/${name} mismatch`)
  }
  const zip = makeZip(sorted(files.map(file => ({ ...file, mtime }))))
  const zipPath = join(packagesRoot, `${extension.id}.zip`)
  await writeFile(zipPath, zip)
  packageZips.push({ name: `packages/${extension.id}.zip`, data: zip, mtime })
}

// ── collection zip + root README ──────────────────────────────────────────
const rootReadme = await readFile(join(extensionRoot, 'README.md'))
const collection = makeZip(sorted([
  { name: 'README.md', data: rootReadme, mtime },
  ...packageZips,
  { name: 'block_other_data.json', data: Buffer.from(`${JSON.stringify(DFR_METADATA, null, 2)}\n`, 'utf8'), mtime },
]))
const collectionPath = join(extensionRoot, 'dfrobot-mpython-extensions-collection.zip')
await writeFile(collectionPath, collection)
// Remove the old two-extension bundle if it is still lying around.
await rm(join(extensionRoot, 'dfrobot-gravity-mpython-extension.zip'), { force: true })

const sha = buffer => createHash('sha256').update(buffer).digest('hex').toUpperCase()
console.log(`[dfrobot] generated ${DFR_EXTENSIONS.length} independent mPython custom extensions`)
console.log(`[dfrobot] ${DFR_EXTENSIONS.length} package zips in ${packagesRoot}`)
console.log(`[dfrobot] collection: ${collectionPath} (${collection.length} bytes, SHA-256 ${sha(collection)})`)
console.log(`[dfrobot] root metadata: ${join(extensionRoot, 'block_other_data.json')}`)

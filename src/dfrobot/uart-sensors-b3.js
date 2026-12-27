/**
 * DFRobot wiki 传感器 → UART 第三批（3.5.0，每设备一个独立扩展）.
 *
 * TF03（SEN0328/SEN0329）、TF02（SEN0238）、24GHz 微波测距雷达（SEN0306）。
 * 积木只暴露 TX/RX（默认 P16/P15），波特率与帧解析在驱动里。
 */

import { pinField } from './extension-builder.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const uartField = (name, def) => pinField(name, name, def, 'uart')

function uartDevice(device) {
  const id = device.id
  const short = device.short
  const updateTitle = device.updateTitle || `更新 ${short} ${device.updateLabel}`
  const fields = [uartField('TX', device.tx ?? 16), uartField('RX', device.rx ?? 15)]
  const blocks = [
    {
      suffix: 'update',
      title: updateTitle,
      subtitle: `通过 UART 读取；TX 默认 P${device.tx ?? 16}、RX 默认 P${device.rx ?? 15}，可在积木里改接口`,
      message: `${updateTitle}（TX %1 / RX %2）`,
      tooltip: `${device.name}（${device.sku}）：UART ${device.baud} bps；接口为 TX/RX 引脚。${device.notes || ''}`.trim(),
      fields,
      inputs: [],
      code: `_dfr_${id}_update({{TX}}, {{RX}})\n`,
    },
    ...device.readings.map((reading) => ({
      suffix: reading.suffix,
      role: 'expression',
      title: `${short} ${reading.label}`,
      subtitle: reading.unit ? `最近一次更新值，单位 ${reading.unit}` : '最近一次更新值',
      message: `${short} ${reading.label}${reading.unit ? `（${reading.unit}）` : ''}`,
      tooltip: reading.tooltip || `${reading.label}；先执行「${updateTitle}」积木。`,
      fields: [],
      inputs: [],
      code: reading.expr,
    })),
  ]
  return {
    kind: 'uart', colour: 'sensor', group: '传感器',
    interfaceText: `UART 接口 TX/RX（默认 TX=P${device.tx ?? 16}、RX=P${device.rx ?? 15}），${device.baud} bps；可在积木里改接口`,
    ...device, blocks,
  }
}

/* ── TF03：0x59 0x59 DIST_L DIST_H + 4 保留 + 校验和（前 8 字节和低 8 位） ── */
function tf03Driver(id, baud) {
  return [
    `_dfr_${id}_distance = 0`,
    `_dfr_${id}_valid = 0`,
    '',
    `def _dfr_${id}_update(tx, rx):`,
    `    global _dfr_${id}_distance, _dfr_${id}_valid`,
    `    u = _dfr_uart(tx, rx, ${baud})`,
    '    d = u.read(18)',
    `    _dfr_${id}_valid = 0`,
    '    if d is None:',
    '        return',
    '    for i in range(len(d) - 8):',
    "        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):",
    `            _dfr_${id}_distance = d[i + 2] | (d[i + 3] << 8)`,
    `            _dfr_${id}_valid = 1`,
    '            break',
  ].join('\n')
}

const tf03Readings = (id) => [
  { suffix: 'distance', label: '距离', unit: 'cm', expr: `_dfr_${id}_distance` },
  { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: `_dfr_${id}_valid` },
]

/* ── TF02 / TF Mini 系列：0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH SUM ── */
function tf02Driver(id, baud) {
  return [
    `_dfr_${id}_distance = 0`,
    `_dfr_${id}_strength = 0`,
    `_dfr_${id}_valid = 0`,
    '',
    `def _dfr_${id}_update(tx, rx):`,
    `    global _dfr_${id}_distance, _dfr_${id}_strength, _dfr_${id}_valid`,
    `    u = _dfr_uart(tx, rx, ${baud})`,
    '    d = u.read(18)',
    `    _dfr_${id}_valid = 0`,
    '    if d is None:',
    '        return',
    '    for i in range(len(d) - 8):',
    "        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):",
    `            _dfr_${id}_distance = d[i + 2] | (d[i + 3] << 8)`,
    `            _dfr_${id}_strength = d[i + 4] | (d[i + 5] << 8)`,
    `            _dfr_${id}_valid = 1`,
    '            break',
  ].join('\n')
}

const tf02Readings = (id) => [
  { suffix: 'distance', label: '距离', unit: 'cm', expr: `_dfr_${id}_distance` },
  { suffix: 'strength', label: '信号强度', expr: `_dfr_${id}_strength` },
  { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: `_dfr_${id}_valid` },
]

/* ── 24GHz 微波雷达：0xFF 0xFF 0xFF + 距离高/低（cm）+ 0x00 0x00 0x00 ── */
function radarDriver(id, baud) {
  return [
    `_dfr_${id}_distance = 0`,
    `_dfr_${id}_valid = 0`,
    '',
    `def _dfr_${id}_update(tx, rx):`,
    `    global _dfr_${id}_distance, _dfr_${id}_valid`,
    `    u = _dfr_uart(tx, rx, ${baud})`,
    '    d = u.read(16)',
    `    _dfr_${id}_valid = 0`,
    '    if d is None:',
    '        return',
    '    for i in range(len(d) - 7):',
    "        if d[i] == 0xFF and d[i + 1] == 0xFF and d[i + 2] == 0xFF and d[i + 5] == 0 and d[i + 6] == 0 and d[i + 7] == 0:",
    `            _dfr_${id}_distance = (d[i + 3] << 8) | d[i + 4]`,
    `            _dfr_${id}_valid = 1`,
    '            break',
  ].join('\n')
}

const radarReadings = (id) => [
  { suffix: 'distance', label: '距离', unit: 'cm', expr: `_dfr_${id}_distance` },
  { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: `_dfr_${id}_valid` },
]

export const UART_MORE_DFR_DEVICES = [
  uartDevice({
    id: 'sen0328', sku: 'SEN0328', name: 'TF03 ToF 激光测距（100m）', short: 'TF03 100m',
    group: '激光传感器', wiki: wiki('_SKU_SEN0328___SKU_SEN0329_TF03__ToF__激光测距_100m__TF03__ToF__激光测距_180m_'),
    baud: 115200, updateLabel: '距离',
    notes: 'TF03 100m：115200bps 8N1，LVTTL（0–3.3V）；9 字节帧 0x59 0x59 DIST_L DIST_H 4 保留字节 SUM（前 8 字节和低 8 位），距离 cm；量程 0.1–100m（90% 反射率）；5–24V 供电（LVTTL 通信电平）；默认主动输出。',
    readings: tf03Readings('sen0328'), driver: tf03Driver('sen0328', 115200),
  }),
  uartDevice({
    id: 'sen0329', sku: 'SEN0329', name: 'TF03 ToF 激光测距（180m）', short: 'TF03 180m',
    group: '激光传感器', wiki: wiki('_SKU_SEN0328___SKU_SEN0329_TF03__ToF__激光测距_100m__TF03__ToF__激光测距_180m_'),
    baud: 115200, updateLabel: '距离',
    notes: 'TF03 180m：与 100m 版同协议（115200bps、0x59 0x59、9 字节帧、距离 cm）；量程 0.1–180m（90% 反射率，强光下 130m）；5–24V 供电、LVTTL（0–3.3V）通信电平；默认主动输出。',
    readings: tf03Readings('sen0329'), driver: tf03Driver('sen0329', 115200),
  }),
  uartDevice({
    id: 'sen0238', sku: 'SEN0238', name: 'DE-LIDAR TF02 ToF 激光测距（22m）', short: 'TF02',
    group: '激光传感器', wiki: wiki('_SKU_SEN0238_DE-LIDAR_TF02_ToF__Laser_Rangefinder__22m_'),
    baud: 115200, updateLabel: '距离与信号强度',
    notes: 'wiki 现标题为 TF02（22m）：默认 115200bps（TF 系列常规默认值，wiki 未单列），9 字节帧 0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH SUM，距离 cm、强度为相对值；量程 0.4–22m（40–2200cm），4.5–6V 供电、TTL 0–3.3V；若测量超出 40–2200cm 读数会异常。',
    readings: tf02Readings('sen0238'), driver: tf02Driver('sen0238', 115200),
  }),
  uartDevice({
    id: 'sen0306', sku: 'SEN0306', name: '24GHz 微波测距雷达', short: '微波雷达',
    group: '测距雷达', wiki: wiki('_SKU_SEN0306__24GHz微波测距雷达'),
    baud: 57600, updateLabel: '距离',
    notes: '24GHz FMCW 微波测距：57600bps、3.3V TTL；4–8V 供电（>100mA）；默认距离帧 0xFF 0xFF 0xFF + 距离高/低（cm）+ 0x00 0x00 0x00，量程 0.5–20m，刷新 10Hz。wiki 的「距离+频谱」模式（模式选择端口 6 接地）帧长不同，本驱动只解析默认距离帧。',
    readings: radarReadings('sen0306'), driver: radarDriver('sen0306', 57600),
  }),
]

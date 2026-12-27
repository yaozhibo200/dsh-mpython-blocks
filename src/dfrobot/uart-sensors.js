/**
 * DFRobot wiki 传感器 → UART 批次（每设备一个独立扩展）.
 *
 * 积木只暴露 TX / RX 两个引脚下拉（默认 TX=P16、RX=P15，可改）；波特率、
 * 帧格式、固定设备地址（URM 的 0x11）都在驱动里。共享 helper `_dfr_uart`
 * 按 (tx, rx, baud) 缓存 UART(1, ...) 端口。
 *
 * ⚠ 同一项目同时使用多个 UART 设备时，mPython 只有一个 UART(1) 对象；请一次
 * 只接一个，或给另一路改用软串口/自行改 UART 编号。国产 ToF 默认 115200，
 * 超声波/PM2.5/CO₂ 为 9600 或 19200，均以各 wiki 页面为准。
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

/* ── 0xFF + DATA_H + DATA_L + SUM 超声波（A02YYUW / ME007YS / A01NYUB）── */
function frame4Driver(id) {
  return [
    `_dfr_${id}_distance = 0`,
    `_dfr_${id}_valid = 0`,
    '',
    `def _dfr_${id}_update(tx, rx):`,
    `    global _dfr_${id}_distance, _dfr_${id}_valid`,
    '    u = _dfr_uart(tx, rx, 9600)',
    '    d = u.read(8)',
    `    _dfr_${id}_valid = 0`,
    '    if d is None:',
    '        return',
    '    for i in range(len(d) - 3):',
    "        if d[i] == 0xFF and ((0xFF + d[i + 1] + d[i + 2]) & 0xFF) == d[i + 3]:",
    `            _dfr_${id}_distance = (d[i + 1] << 8) | d[i + 2]`,
    `            _dfr_${id}_valid = 1`,
    '            break',
  ].join('\n')
}

const frame4Readings = (id) => [
  { suffix: 'distance', label: '距离', unit: 'mm', expr: `_dfr_${id}_distance` },
  { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: `_dfr_${id}_valid` },
]

/* ── URM 命令帧 0x55 0xAA 0x11 0x00 0x02 0x12 → 0x55 0xAA 0x11 0x02 0x02 D_H D_L SUM ── */
function urmDriver(id, baud) {
  return [
    `_dfr_${id}_distance = 0`,
    `_dfr_${id}_valid = 0`,
    '',
    `def _dfr_${id}_update(tx, rx):`,
    `    global _dfr_${id}_distance, _dfr_${id}_valid`,
    `    u = _dfr_uart(tx, rx, ${baud})`,
    "    u.write(b'\\x55\\xAA\\x11\\x00\\x02\\x12')",
    '    d = u.read(8)',
    `    _dfr_${id}_valid = 0`,
    '    if d is None:',
    '        return',
    '    for i in range(len(d) - 7):',
    "        if d[i] == 0x55 and d[i + 1] == 0xAA and d[i + 3] == 0x02 and d[i + 4] == 0x02 and ((sum(d[i:i + 7]) & 0xFF) == d[i + 7]):",
    `            _dfr_${id}_distance = (d[i + 5] << 8) | d[i + 6]`,
    `            _dfr_${id}_valid = 1`,
    '            break',
  ].join('\n')
}

/** TFmini / TFmini Plus：0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH Checksum */
function tfminiDriver(id, baud) {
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

const tfminiReadings = (id) => [
  { suffix: 'distance', label: '距离', unit: 'cm', expr: `_dfr_${id}_distance` },
  { suffix: 'strength', label: '信号强度', expr: `_dfr_${id}_strength` },
  { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: `_dfr_${id}_valid` },
]

export const UART_DFR_DEVICES = [
  uartDevice({
    id: 'sen0311', sku: 'SEN0311', name: 'A02YYUW 防水超声波传感器', short: 'A02YYUW',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0311_A02YYUW_防水超声波传感器'),
    baud: 9600, updateLabel: '距离',
    notes: '9600bps 8N1；每 100/500ms 主动输出 4 字节帧：0xFF + DATA_H + DATA_L + SUM，距离=(H<<8|L) mm；3–450cm（30–4500mm）。RX 悬空/高电平为处理值（500ms），上电前拉低为实时值（100ms）。3.3–5V 供电。',
    readings: frame4Readings('sen0311'), driver: frame4Driver('sen0311'),
  }),
  uartDevice({
    id: 'sen0312', sku: 'SEN0312', name: 'ME007YS 防水超声波传感器', short: 'ME007YS',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0312_ME007YS_防水超声波传感器'),
    baud: 9600, updateLabel: '距离',
    notes: '9600bps 8N1；0xFF + DATA_H + DATA_L + SUM，距离=(H<<8|L) mm；量程 28–450cm（280–4500mm），盲区 0–28cm；3.3–5V 供电，平均电流 <8mA。',
    readings: frame4Readings('sen0312'), driver: frame4Driver('sen0312'),
  }),
  uartDevice({
    id: 'sen0313', sku: 'SEN0313', name: 'A01NYUB 防水超声波传感器', short: 'A01NYUB',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0313_A01NYUB_防水超声波传感器'),
    baud: 9600, updateLabel: '距离',
    notes: '9600bps 8N1；0xFF + DATA_H + DATA_L + SUM，距离=(H<<8|L) mm；量程 28–750cm（280–7500mm），分辨率 1mm；3.3–5V 供电。',
    readings: frame4Readings('sen0313'), driver: frame4Driver('sen0313'),
  }),
  uartDevice({
    id: 'sen0153', sku: 'SEN0153', name: 'URM07-UART 单探头超声波传感器', short: 'URM07',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0153_URM07-UART单探头超低功耗超声波测距传感器'),
    baud: 19200, tx: 16, rx: 15, updateLabel: '距离',
    notes: '19200bps 8N1，固定地址 0x11（封装在驱动中）；发送 55 AA 11 00 02 12，读 8 字节应答，距离=高字节×256+低字节，单位 cm；量程 20–750cm。3.0–5.5V 供电，超低功耗。',
    readings: [
      { suffix: 'distance', label: '距离', unit: 'cm', expr: '_dfr_sen0153_distance' },
      { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: '_dfr_sen0153_valid' },
    ],
    driver: urmDriver('sen0153', 19200),
  }),
  uartDevice({
    id: 'sen0150', sku: 'SEN0150', name: 'URM06-UART 大功率超声波测距模块', short: 'URM06',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0150_URM06-UART_大功率超声波测距模块'),
    baud: 19200, updateLabel: '距离',
    notes: '19200bps 8N1，固定地址 0x11；命令 55 AA 11 00 02 12，应答 8 字节，距离为 mm（wiki：0x1234 = 4660mm）；3.3V TTL 串口，但模块需 6–12V / 2A 独立供电，请与掌控板共地并确认电平。',
    readings: [
      { suffix: 'distance', label: '距离', unit: 'mm', expr: '_dfr_sen0150_distance' },
      { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: '_dfr_sen0150_valid' },
    ],
    driver: urmDriver('sen0150', 19200),
  }),
  uartDevice({
    id: 'sen0243', sku: 'SEN0243', name: 'URM08-UART 防水超声波测距传感器', short: 'URM08',
    group: '超声波传感器', wiki: wiki('_SKU_SEN0243_URM08-UART_Waterproof_Sonar_Range_Finder'),
    baud: 19200, updateLabel: '距离',
    notes: '19200bps 8N1，固定地址 0x11；命令 55 AA 11 00 02 12，应答 8 字节，距离为 cm；模块需 6–12V 独立供电，TTL 串口与掌控板共地。',
    readings: [
      { suffix: 'distance', label: '距离', unit: 'cm', expr: '_dfr_sen0243_distance' },
      { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: '_dfr_sen0243_valid' },
    ],
    driver: urmDriver('sen0243', 19200),
  }),
  uartDevice({
    id: 'sen0259', sku: 'SEN0259', name: 'TF Mini LiDAR ToF 激光测距（12m）', short: 'TF Mini',
    group: '激光传感器', wiki: wiki('_SKU_SEN0259_TF_Mini_LiDAR_ToF__激光测距传感器'),
    baud: 115200, updateLabel: '距离与信号强度',
    notes: 'TFmini：115200bps（出厂默认；如被上位机改过波特率需自行改回）；9 字节帧 0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH SUM，距离单位 cm，0.3–12m；4.5–6V 供电（5V 外接），UART TTL 与掌控板共地。',
    readings: tfminiReadings('sen0259'), driver: tfminiDriver('sen0259', 115200),
  }),
  uartDevice({
    id: 'sen0309', sku: 'SEN0309', name: 'TFmini Plus 激光测距传感器（12m）', short: 'TFmini Plus',
    group: '激光传感器', wiki: wiki('/SKU_SEN0309_TF_Mini_LiDAR_ToF__激光测距传感器_TFmini_Plus__ToF__激光测距_12m_'),
    baud: 115200, updateLabel: '距离与信号强度',
    notes: 'TFmini Plus：wiki 页与 TFmini 共用协议（0x59 0x59 帧、距离 cm、0.1–12m）；使用 UART 115200bps（若模块被配置成其它波特率需改回）；4.5–6V 供电与共地。',
    readings: tfminiReadings('sen0309'), driver: tfminiDriver('sen0309', 115200),
  }),
  uartDevice({
    id: 'sen0177', sku: 'SEN0177', name: 'PM2.5 激光粉尘传感器', short: 'PM2.5',
    group: '其他传感器', wiki: wiki('_SKU_SEN0177_PM2.5激光粉尘传感器'),
    baud: 9600, updateLabel: 'PM1.0、PM2.5 与 PM10',
    notes: 'PMS 系列 32 字节帧：0x42 0x4D + 帧长 + 数据 + 校验和（前 30 字节累加）；PM1.0/PM2.5/PM10（CF=1）在 data[4..9]，单位 μg/m³；9600bps 8N1。wiki 要求 4.95–5.05V 供电且电流较大，请独立 5V 供电并共地；TTL 电平以模块版本为准。',
    readings: [
      { suffix: 'pm1', label: 'PM1.0', unit: 'μg/m³', expr: '_dfr_sen0177_pm1' },
      { suffix: 'pm25', label: 'PM2.5', unit: 'μg/m³', expr: '_dfr_sen0177_pm25' },
      { suffix: 'pm10', label: 'PM10', unit: 'μg/m³', expr: '_dfr_sen0177_pm10' },
      { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: '_dfr_sen0177_valid' },
    ],
    driver: [
      '_dfr_sen0177_pm1 = 0',
      '_dfr_sen0177_pm25 = 0',
      '_dfr_sen0177_pm10 = 0',
      '_dfr_sen0177_valid = 0',
      '',
      'def _dfr_sen0177_update(tx, rx):',
      '    global _dfr_sen0177_pm1, _dfr_sen0177_pm25, _dfr_sen0177_pm10, _dfr_sen0177_valid',
      '    u = _dfr_uart(tx, rx, 9600)',
      '    d = u.read(32)',
      '    _dfr_sen0177_valid = 0',
      '    if d is None or len(d) < 32:',
      '        return',
      '    for i in range(len(d) - 31):',
      '        if d[i] == 0x42 and d[i + 1] == 0x4D:',
      '            f = d[i:i + 32]',
      '            if (sum(f[:30]) & 0xFFFF) == ((f[30] << 8) | f[31]):',
      '                _dfr_sen0177_pm1 = (f[4] << 8) | f[5]',
      '                _dfr_sen0177_pm25 = (f[6] << 8) | f[7]',
      '                _dfr_sen0177_pm10 = (f[8] << 8) | f[9]',
      '                _dfr_sen0177_valid = 1',
      '                break',
    ].join('\n'),
  }),
  uartDevice({
    id: 'sen0220', sku: 'SEN0220', name: '红外二氧化碳传感器（0–50000ppm）', short: 'CO₂ 红外',
    group: '气体类传感器', wiki: wiki('_SKU_SEN0220_Infrared_CO2_Sensor_0-50000ppm_Wide_Range__二氧化碳传感器模块'),
    baud: 9600, updateLabel: 'CO₂ 浓度',
    notes: '9600bps；发送 9 字节命令 FF 01 86 00 00 00 00 00 79，等 450ms 读 9 字节应答，浓度 = 应答[2]<<8 | 应答[3]，单位 ppm，量程 0–50000ppm；预热约 3 分钟。4.5–5.5V / 平均 <85mA，请 5V 独立供电并共地。',
    readings: [
      { suffix: 'co2', label: 'CO₂ 浓度', unit: 'ppm', expr: '_dfr_sen0220_co2' },
      { suffix: 'valid', label: '数据有效', unit: '1=有效', expr: '_dfr_sen0220_valid' },
    ],
    driver: [
      '_dfr_sen0220_co2 = 0',
      '_dfr_sen0220_valid = 0',
      '',
      'def _dfr_sen0220_update(tx, rx):',
      '    global _dfr_sen0220_co2, _dfr_sen0220_valid',
      '    u = _dfr_uart(tx, rx, 9600)',
      "    u.write(b'\\xFF\\x01\\x86\\x00\\x00\\x00\\x00\\x00\\x79')",
      '    sleep_ms(450)',
      '    d = u.read(9)',
      '    _dfr_sen0220_valid = 0',
      '    if d is None or len(d) < 4:',
      '        return',
      '    _dfr_sen0220_co2 = (d[2] << 8) | d[3]',
      '    _dfr_sen0220_valid = 1',
    ].join('\n'),
  }),
]

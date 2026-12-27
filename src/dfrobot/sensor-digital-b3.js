/**
 * DFRobot wiki 传感器 → 数字量第三批（3.5.0）.
 *
 * 两个单线数字传感器（SEN0289 数字晃动、SEN0017 Mini 寻线）用 kind:'digital'；
 * DFR0721/DFR0722 8421 BCD 编码开关是 4 路数字输入，用显式积木读取 0–15。
 */

import { pinField } from './extension-builder.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const digital = (device) => ({ kind: 'digital', colour: 'sensor', group: '传感器', ...device })

function encoder8421(id, sku, name, short, path, notes) {
  return {
    id, sku, name, short, kind: 'custom', colour: 'sensor', group: '编码器',
    wiki: wiki(path),
    interfaceText: '8421 编码器的 8/4/2/1 四个输出引脚（默认 P8/P9/P10/P11，可在积木里改）',
    notes,
    driver: [
      `_dfr_${id}_code = 0`,
      '',
      `def _dfr_${id}_read(p8, p4, p2, p1):`,
      `    global _dfr_${id}_code`,
      '    code = 0',
      '    if MPythonPin(p8, PinMode.IN).read_digital():',
      '        code |= 8',
      '    if MPythonPin(p4, PinMode.IN).read_digital():',
      '        code |= 4',
      '    if MPythonPin(p2, PinMode.IN).read_digital():',
      '        code |= 2',
      '    if MPythonPin(p1, PinMode.IN).read_digital():',
      '        code |= 1',
      `    _dfr_${id}_code = code`,
    ].join('\n'),
    blocks: [
      {
        suffix: 'update', role: 'statement',
        title: `读取 ${short} 编码（8421）`,
        subtitle: '读取 8/4/2/1 四路电平并合成 0–15 的编码；默认 P8/P9/P10/P11，可在积木里改',
        message: `读取 ${short} 编码（8=%1 / 4=%2 / 2=%3 / 1=%4）`,
        tooltip: `${name}（${sku}）：8421 BCD 编码开关，从 8/4/2/1 四个端口读电平；公共端 C 接 VCC、X 接 GND。${notes}`,
        fields: [
          pinField('P8', '8', 8, 'digital'), pinField('P4', '4', 9, 'digital'),
          pinField('P2', '2', 10, 'digital'), pinField('P1', '1', 11, 'digital'),
        ],
        inputs: [], code: `_dfr_${id}_read({{P8}}, {{P4}}, {{P2}}, {{P1}})\n`,
      },
      {
        suffix: 'code', role: 'expression',
        title: `${short} 编码值`,
        subtitle: '最近一次读取的 8421 BCD 编码（0–15，对应 0–F）',
        message: `${short} 编码值（0–15）`,
        tooltip: '8421 BCD：8/4/2/1 四位电平合成的十进制数 0–15；先执行「读取编码」积木。',
        fields: [], inputs: [], code: `_dfr_${id}_code`,
      },
    ],
  }
}

export const DIGITAL_MORE_DFR_DEVICES = [
  digital({
    id: 'sen0289', sku: 'SEN0289', name: '数字晃动传感器', short: '数字晃动',
    group: '震动传感器', defaultPin: 8,
    wiki: wiki('_SKU_SEN0289__数字晃动传感器'),
    notes: '3.3–5.0V；静止输出高电平（1），沿模块箭头方向（+Y→Y-）甩动时输出低电平脉冲（0），单方向敏感；状态 1=静止、0=检测到晃动。',
  }),
  digital({
    id: 'sen0017', sku: 'SEN0017', name: 'Mini 寻线传感器', short: 'Mini 寻线',
    group: '巡线传感器', defaultPin: 8,
    wiki: wiki('_SKU_SEN0017_Mini寻线传感器'),
    notes: '3–5V；黑线输出低电平（0），白底输出高电平（1）；探测距离 1–2cm；状态 1=白/无黑线、0=检测到黑线。',
  }),
  encoder8421(
    'dfr0721', 'DFR0721', '8421 Encoder - Vertical（垂直版 16 档编码开关）', '8421 编码器 V',
    '_SKU_DFR0721_8421_Encoder-Vertical',
    'DFR0721 垂直版：16 档（0–F），8/4/2/1 四路输出，公共端 C 接 VCC、X 接 GND；无上拉时读数可能不稳，可按 wiki/硬件加 10k 上拉或下拉。',
  ),
  encoder8421(
    'dfr0722', 'DFR0722', '8421 Encoder - Horizontal（水平版 16 档编码开关）', '8421 编码器 H',
    '_SKU_DFR0722_8421_Encoder-Horizontal',
    'DFR0722 水平版：16 档（0–F），8/4/2/1 四路输出，公共端 C 接 VCC、X 接 GND；无上拉时读数可能不稳，可按 wiki/硬件加 10k 上拉或下拉。',
  ),
]

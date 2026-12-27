/**
 * DFRobot wiki 传感器 → DHT11 / DHT22 单总线温湿度（3.5.0）.
 *
 * 使用 MicroPython 固件内置的 `dht` 模块（ESP32/mPython 固件自带）：
 *   import dht; d = dht.DHT11(Pin(8)); d.measure(); d.temperature(); d.humidity()
 * 若固件的 dht 模块不可用会抛 ImportError/OSError，notes 里已写明。
 */

import { pinField } from './extension-builder.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

function dhtDriver(id, cls) {
  return [
    `_dfr_${id}_t = 0.0`,
    `_dfr_${id}_rh = 0.0`,
    `_dfr_${id}_sensor = None`,
    `_dfr_${id}_pin = None`,
    '',
    `def _dfr_${id}_update(pin):`,
    `    global _dfr_${id}_t, _dfr_${id}_rh, _dfr_${id}_sensor, _dfr_${id}_pin`,
    `    if _dfr_${id}_sensor is None or _dfr_${id}_pin != pin:`,
    `        _dfr_${id}_sensor = dht.${cls}(Pin(pin))`,
    `        _dfr_${id}_pin = pin`,
    `    _dfr_${id}_sensor.measure()`,
    `    _dfr_${id}_t = _dfr_${id}_sensor.temperature()`,
    `    _dfr_${id}_rh = _dfr_${id}_sensor.humidity()`,
  ].join('\n')
}

function dhtDevice({ id, sku, name, short, wikiPath, cls, notes }) {
  const fields = [pinField('PIN', '接口', 8, 'digital')]
  return {
    id, sku, name, short, kind: 'custom', colour: 'sensor', group: '温度湿度传感器',
    wiki: wiki(wikiPath),
    imports: ['dht'],
    interfaceText: 'DHT 单总线数据引脚（默认 P8，可选 P0–P16、P19、P20，可在积木里改）',
    notes,
    driver: dhtDriver(id, cls),
    blocks: [
      {
        suffix: 'update', role: 'statement',
        title: `更新 ${short} 温湿度`,
        subtitle: '通过单总线读取一次温度与湿度；接口默认 P8，可在积木里改',
        message: `更新 ${short} 温湿度（接口 %1）`,
        tooltip: `${name}（${sku}）：单总线温湿度传感器，使用固件内置 dht 模块。${notes}`,
        fields, inputs: [], code: `_dfr_${id}_update({{PIN}})\n`,
      },
      {
        suffix: 'temperature', role: 'expression',
        title: `${short} 温度`,
        subtitle: '最近一次更新得到的温度，单位 ℃',
        message: `${short} 温度（℃）`,
        tooltip: '温度；先执行「更新」积木。',
        fields: [], inputs: [], code: `_dfr_${id}_t`,
      },
      {
        suffix: 'humidity', role: 'expression',
        title: `${short} 湿度`,
        subtitle: '最近一次更新得到的相对湿度，单位 %RH',
        message: `${short} 湿度（%RH）`,
        tooltip: '相对湿度；先执行「更新」积木。',
        fields: [], inputs: [], code: `_dfr_${id}_rh`,
      },
    ],
  }
}

export const DHT_DFR_DEVICES = [
  dhtDevice({
    id: 'dfr0067', sku: 'DFR0067', name: 'DHT11 数字温湿度传感器 V2', short: 'DHT11',
    wikiPath: '_SKU_DFR0067_DHT11数字温湿度传感器V2', cls: 'DHT11',
    notes: 'DHT11（V2）：0–50℃（±2℃）、20–90%RH（±5%RH），分辨率 1℃/1%RH。wiki 标 +5V 供电；建议 3.3V 供电（多数模块 3.3V 可工作），避免 5V 数据线超过掌控板 IO 电平；数据线通常需 4.7–10kΩ 上拉（模块多自带）。依赖固件内置 dht 模块，读取间隔建议 ≥1s。',
  }),
  dhtDevice({
    id: 'sen0137', sku: 'SEN0137', name: '高精度 DHT22 温湿度传感器', short: 'DHT22',
    wikiPath: '_SKU_SEN0137_高精度DHT22温湿度传感器', cls: 'DHT22',
    notes: 'DHT22：3.3–5V，-40–80℃（±0.5℃）、0–100%RH（±2%RH），分辨率 0.1℃/0.1%RH。默认接 P8；数据线通常需 4.7–10kΩ 上拉（模块/底板自带时可不加）。依赖固件内置 dht 模块，读取间隔建议 ≥2s。',
  }),
]

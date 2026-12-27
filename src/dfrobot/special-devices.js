/**
 * DFRobot wiki 传感器 / 继电器 → 模拟水质、Sharp 红外、摇杆、风扇与
 * DFR0144 四路继电器（显式积木的设备）。
 *
 * 这些设备不走 kind: 'analog' 的单一读数模板：要么多路引脚、要么输出的是
 * PWM、要么是带强警告的 Arduino Relay Shield。每个仍然是一个独立扩展。
 */

import { pinField, numberField, selectField } from './extension-builder.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const analog = (device) => ({ kind: 'analog', colour: 'sensor', group: '传感器', ...device })

const RELAY_STATE = () => selectField('STATE', '状态', [
  ['1', '吸合（高电平）'],
  ['0', '断开（低电平）'],
], '1')

const relaySwitchBlock = (suffix, label, defaultPin) => ({
  suffix,
  title: `DFR0144 继电器 ${label}`,
  subtitle: `四路继电器 Shield 的通道 ${label}；默认接口 P${defaultPin}（Arduino D${defaultPin}），可在积木里改`,
  message: `DFR0144 继电器 ${label}（接口 %1）%2`,
  tooltip: 'Arduino Relay Shield V2.1：需 7–12V 外部供电；控制电平 5V，3.3V 直接驱动未验证；建议先低压小负载测试。',
  fields: [pinField('PIN', '接口', defaultPin, 'digital'), RELAY_STATE()],
  code: '_dfr_dfr0144_set({{PIN}}, {{STATE}})\n',
})

export const SPECIAL_DFR_DEVICES = [
  /* ── Sharp 红外测距（模拟、5V 供电；输出可能超过 3.3V，需先分压） ── */
  analog({
    id: 'sen0013', sku: 'SEN0013', name: 'Sharp GP2Y0A02YK 红外测距传感器（20–150cm）', short: 'GP2Y0A02YK',
    group: '红外传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0013_Sharp_GP2Y0A02YK_红外测距传感器__20~150cm_'),
    reading: { label: '距离', unit: 'cm', formula: 'round(max(20.0, min(150.0, 65.0 * (max({v}, 0.1) ** -1.10))), 1)' },
    notes: 'wiki 公式：距离(cm)=65×V^-1.10（由曲线拟合）；4.5–5.5V 供电、模拟输出。信号可能超过 3.3V，接掌控板前请分压/限幅；结果按标称 20–150cm 钳位，仅作趋势/参考。',
  }),
  analog({
    id: 'sen0014', sku: 'SEN0014', name: 'Sharp GP2Y0A21 红外测距传感器（10–80cm）', short: 'GP2Y0A21',
    group: '红外传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0014_Sharp_GP2Y0A21_红外测距传感器_10~80cm_'),
    reading: {
      label: '距离', unit: 'cm',
      formula: 'round(max(10.0, min(80.0, ((67870.0 / (max({raw} * 1023.0 / 4095.0 - 3.0, 0.1))) - 40.0) / 10.0)), 1)',
    },
    notes: 'wiki 公式（10 位 ADC）：距离(mm)=67870/(value−3)−40，本扩展换算成 cm 并把 12 位 raw 折算为 10 位；10–80cm。4.5–5.5V 供电，输出可能超 3.3V，请先分压；结果按标称范围钳位。',
  }),
  analog({
    id: 'sen0143', sku: 'SEN0143', name: 'Sharp GP2D120X 红外测距传感器（4–30cm）', short: 'GP2D120X',
    group: '红外传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0143_SHARP_GP2D120X红外距离传感器__4-30cm_'),
    reading: {
      label: '距离', unit: 'cm',
      formula: 'round(max(4.0, min(30.0, 2076.0 / (max({raw} * 1023.0 / 4095.0 - 11.0, 0.1)))), 1)',
    },
    notes: 'wiki 公式（10 位 ADC）：距离(cm)=2076/(value−11)，本扩展把 12 位 raw 折算为 10 位；4–30cm。4.5–5.5V 供电，输出可能超 3.3V，请先分压；结果按标称范围钳位。',
  }),
  analog({
    id: 'sen0085', sku: 'SEN0085', name: 'Sharp GP2Y0A710K 红外测距传感器（100–550cm）', short: 'GP2Y0A710K',
    group: '红外传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0085_Sharp_GP2Y0A710K__100-550cm_红外测距传感器'),
    reading: {
      label: '距离', unit: 'cm',
      formula: 'round(max(100.0, min(550.0, 28250.0 / (max({raw} * 1023.0 / 4095.0 - 229.5, 0.1)))), 1)',
    },
    notes: 'wiki 公式（10 位 ADC）：距离(cm)=28250/(value−229.5)，本扩展把 12 位 raw 折算为 10 位；100–550cm。模块 4.5–5.5V 供电、PH2.0-5P；输出可能超 3.3V，请先分压；结果按标称范围钳位。',
  }),

  /* ── 模拟水质：ORP / pH Pro / TDS ──────────────────────────────────── */
  analog({
    id: 'sen0165', sku: 'SEN0165', name: 'Analog ORP Meter 模拟 ORP 计', short: 'ORP 计',
    group: '溶液检测传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0165_Analog_ORP_Meter_模拟ORP计'),
    reading: {
      label: '氧化还原电位', unit: 'mV',
      formula: 'round(2000.0 - ({raw} * 1023.0 / 4095.0) * 5000.0 / 1024.0, 1)',
    },
    notes: 'wiki 公式（OFFSET=0、V=5V）：ORP=2000−(10 位 ADC 值)×5000/1024，单位 mV；本扩展把 12 位 raw 折算为 10 位。需用标准液/偏移量校准；wiki 特别提醒：接上 ORP 电极时严禁按 calibration 键，否则会损坏电极。',
  }),
  analog({
    id: 'sen0169', sku: 'SEN0169', name: 'Analog pH Meter Pro 模拟 pH 计专业版', short: 'pH Pro',
    group: '溶液检测传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0169_Analog_pH_Meter_Pro_模拟pH计专业版'),
    reading: { label: 'pH', formula: 'round(max(0.0, min(14.0, 3.5 * {v})), 2)' },
    notes: 'wiki 示例公式：pH=3.5×V+Offset（Offset=0）；本扩展按 3.3V ADC 的电压换算并钳位 0–14。专业版需要先用 pH 7.00 / 4.00 / 9.18 标准液调板上电位器校准，未校准时读数只作参考；wiki 的 5V 公式在 3.3V ADC 下需对应调整，使用前请自行验证。',
  }),
  analog({
    id: 'sen0244', sku: 'SEN0244', name: '模拟 TDS 传感器', short: 'TDS',
    group: '溶液检测传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0244_模拟TDS传感器'),
    reading: {
      label: 'TDS', unit: 'ppm',
      formula: 'round(max(0.0, (133.42 * ({v} ** 3) - 255.86 * ({v} ** 2) + 857.39 * {v}) * 0.5), 1)',
    },
    notes: 'DFRobot 公式：TDS=(133.42V³−255.86V²+857.39V)×0.5，单位 ppm，量程 0–1000ppm；本扩展未做温度补偿（按 25℃ 近似）。信号板 3.3–5.5V 供电、模拟输出 0–2.3V；探头不能用于 >55℃ 的水。',
  }),

  /* ── JoyStick 摇杆（双模拟 + 数字按键） ───────────────────────────── */
  {
    id: 'dfr0061', sku: 'DFR0061', name: 'JoyStick 摇杆模块', short: 'JoyStick',
    group: '其他传感器', kind: 'custom', colour: 'sensor',
    wiki: wiki('_SKU_DFR0061_JoyStick摇杆模块'),
    interfaceText: 'X/Y 轴用模拟接口（仅 P0–P3），Z 按键用数字接口；默认 X=P0、Y=P1、Z=P8，都可在积木里改',
    notes: 'Gravity 模拟 x2 + 数字 x1；X/Y 轴 ADC 原始值 0–4095（中位约 2048），Z 按键 0/1（按下为高电平）；3.3–5V 供电。',
    driver: [
      '_dfr_dfr0061_x = 0',
      '_dfr_dfr0061_y = 0',
      '_dfr_dfr0061_z = 0',
      '',
      'def _dfr_dfr0061_update(px, py, pz):',
      '    global _dfr_dfr0061_x, _dfr_dfr0061_y, _dfr_dfr0061_z',
      '    _dfr_dfr0061_x = MPythonPin(px, PinMode.ANALOG).read_analog()',
      '    _dfr_dfr0061_y = MPythonPin(py, PinMode.ANALOG).read_analog()',
      '    _dfr_dfr0061_z = MPythonPin(pz, PinMode.IN).read_digital()',
    ].join('\n'),
    blocks: [
      {
        suffix: 'update', title: '更新 JoyStick 摇杆',
        subtitle: 'X/Y 默认 P0/P1（模拟，仅 P0–P3）、Z 按键默认 P8（数字）',
        message: '更新 JoyStick 摇杆 X 轴（%1）Y 轴（%2）Z 按键（%3）',
        tooltip: 'DFR0061 摇杆：X/Y 为模拟 ADC（0–4095），Z 为数字按键（0/1）。',
        fields: [pinField('X', 'X 轴', 0, 'analog'), pinField('Y', 'Y 轴', 1, 'analog'), pinField('Z', 'Z 按键', 8, 'digital')],
        code: '_dfr_dfr0061_update({{X}}, {{Y}}, {{Z}})\n',
      },
      { suffix: 'x', role: 'expression', title: 'JoyStick X 轴', subtitle: 'X 轴原始 ADC 值（0–4095）', message: 'JoyStick X 轴（0–4095）', tooltip: 'X 轴 ADC 原始值。', fields: [], inputs: [], code: '_dfr_dfr0061_x' },
      { suffix: 'y', role: 'expression', title: 'JoyStick Y 轴', subtitle: 'Y 轴原始 ADC 值（0–4095）', message: 'JoyStick Y 轴（0–4095）', tooltip: 'Y 轴 ADC 原始值。', fields: [], inputs: [], code: '_dfr_dfr0061_y' },
      { suffix: 'z', role: 'expression', title: 'JoyStick Z 按键', subtitle: 'Z 按键数字状态（0/1）', message: 'JoyStick Z 按键（0/1）', tooltip: 'Z 按键状态，按下为高电平。', fields: [], inputs: [], code: '_dfr_dfr0061_z' },
    ],
  },

  /* ── 风扇（PWM 输出；wiki 在传感器板块“其他传感器”中） ────────────── */
  {
    id: 'dfr0332', sku: 'DFR0332', name: 'FAN Module 风扇模块', short: 'DFR0332 风扇',
    group: '其他传感器', kind: 'actuator', extensionType: 'Actuator_extension', colour: 'actuator',
    wiki: wiki('_SKU_DFR0332_FAN_Module风扇模块'),
    interfaceText: 'PWM 接口（接口）默认 P8，可选 P0–P16',
    notes: 'wiki 标 3–6V 供电、PWM 控制；本扩展用 mPython 的 MPythonPin(pin, PinMode.PWM).write_analog(0–1023) 输出占空比；扇叶/电流较大时请外部供电并共地，3.3V 供电时转速可能偏低。',
    driver: [
      'def _dfr_dfr0332_set(pin, duty):',
      '    MPythonPin(pin, PinMode.PWM).write_analog(duty)',
    ].join('\n'),
    blocks: [
      {
        suffix: 'set', title: 'DFR0332 风扇',
        subtitle: '设置风扇 PWM 占空比（0–1023）；接口默认 P8（PWM 引脚可选 P0–P16）',
        message: 'DFR0332 风扇（接口 %1）占空比 %2',
        tooltip: 'DFR0332 风扇模块：PWM 占空比 0–1023（mPython write_analog），3–6V 供电。',
        fields: [pinField('PIN', '接口', 8, 'pwm'), numberField('DUTY', '占空比', 512, 0, 1023)],
        code: '_dfr_dfr0332_set({{PIN}}, {{DUTY}})\n',
      },
    ],
  },

  /* ── DFR0144 Relay Shield（4 路；带 Arduino Shield 警告） ──────────── */
  {
    id: 'dfr0144', sku: 'DFR0144', name: 'Relay Shield for Arduino V2.1（4 路继电器）', short: 'DFR0144',
    group: '继电器', kind: 'actuator', extensionType: 'Actuator_extension', colour: 'actuator',
    wiki: wiki('_SKU_DFR0144_Relay_Shield_for_Arduino_V2.1'),
    interfaceText: '数字控制接口 P0–P16/P19/P20；默认 P2/P7/P8/P10（对应 Arduino D2/D7/D8/D10）',
    notes: '⚠ Arduino Relay Shield V2.1（4 路，数字口 2/7/8/10），需 7–12V 外部供电；wiki 的控制电平是 Arduino 5V 数字口，掌控板 3.3V 直接驱动是否可靠未验证，建议加电平转换并先用低压小负载试验。wiki 样例：高电平触发、低电平释放（以实物/实测为准）。强电负载请断电接线并由成人操作。',
    driver: [
      'def _dfr_dfr0144_set(pin, state):',
      '    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)',
    ].join('\n'),
    blocks: [
      relaySwitchBlock('ch1', '1', 2),
      relaySwitchBlock('ch2', '2', 7),
      relaySwitchBlock('ch3', '3', 8),
      relaySwitchBlock('ch4', '4', 10),
    ],
  },
]

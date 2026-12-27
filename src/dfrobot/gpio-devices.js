/**
 * DFRobot wiki 传感器 → 基础模拟 / 数字量 / 蜂鸣器（每设备一个独立扩展）.
 *
 * Only modules whose wiki documents a simple analog voltage or digital level
 * output are listed here.  Wiki warnings (5V output, ESP32 ADC accuracy,
 * conflicting polarity notes, …) are carried into the device notes so the
 * generated README and block tooltips never overstate what the hardware does.
 *
 * The list is deliberately conservative: I2C / UART / pulse / interrupt /
 * calibration-heavy sensors live in their own later batches instead of being
 * guessed here.
 */

import { pinField, selectField } from './extension-builder.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const analog = (device) => ({
  kind: 'analog', group: '传感器', colour: 'sensor', ...device,
})
const digital = (device) => ({
  kind: 'digital', defaultPin: 8, colour: 'sensor', group: '传感器', ...device,
})

export const GPIO_DFR_DEVICES = [
  /* ── 模拟量传感器 ──────────────────────────────────────────────────── */
  analog({
    id: 'lm35', sku: 'DFR0023', name: 'LM35 线性模拟温度传感器', short: 'LM35',
    group: '温度湿度传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0023_LM35线性模拟温度传感器'),
    reading: { label: '温度', unit: '℃', formula: 'round({v} * 100.0, 1)' },
    notes: '灵敏度 10mV/℃。wiki 明确提示：掌控板（ESP32）模拟输入不准，读数只能反映相对温度变化，不能当准确温度计；需要准确测温请用 SHT31 或 DS18B20。',
  }),
  analog({
    id: 'dfr0026', sku: 'DFR0026', name: '模拟环境光线传感器', short: '模拟光线',
    group: '光线传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0026_模拟环境光线传感器'),
    reading: { label: '光照', formula: '{raw}' },
    notes: '光照越强读数越大；wiki 标模拟输出 0–5V，请用 3.3V 供电并确认信号不超过 3.3V。',
  }),
  analog({
    id: 'dfr0034', sku: 'DFR0034', name: '模拟声音传感器', short: '模拟声音',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0034_模拟声音传感器_V2'),
    reading: { label: '声音', formula: '{raw}' },
    notes: '声音越大读数越大，板上电位器可调增益；wiki 标 5V 供电，若用 5V 请确认输出不超过 3.3V（建议用 3.3V 供电/先分压）。',
  }),
  analog({
    id: 'dfr0051', sku: 'DFR0051', name: '模拟电压检测模块 V2', short: '电压检测',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0051_模拟电压检测模块_V2'),
    reading: { label: '电压', unit: 'V', formula: 'round({v} * 5.0, 2)' },
    notes: '模块把被测电压缩小 5 倍；掌控板 ADC 量程 3.3V，因此本扩展最多测约 16.5V（wiki 的 25V 是 5V ADC 下的上限）。信号脚不要超过 3.3V，被测电压请勿超过模块额定值。',
  }),
  analog({
    id: 'dfr0052', sku: 'DFR0052', name: '模拟压电陶瓷震动传感器', short: '压电震动',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0052_模拟压电陶瓷震动传感器'),
    reading: { label: '震动', formula: '{raw}' },
    notes: '压电片受敲击时产生电压，静止时约 0；敲击瞬间电压可能超过 3.3V，建议先做限幅/分压保护再接入。',
  }),
  analog({
    id: 'dfr0053', sku: 'DFR0053', name: '60 行程模拟直滑传感器', short: '直滑传感器',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0053_60行程模拟直滑传感器'),
    reading: { label: '电压', unit: 'V', formula: 'round({v}, 2)' },
    notes: '滑动位置与输出电压近似线性；滑到两端时读数接近 0V / 供电电压。',
  }),
  analog({
    id: 'dfr0054', sku: 'DFR0054', name: '300° 模拟旋转角度传感器 V1', short: '旋转角度V1',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0054_300度模拟旋转角度传感器'),
    reading: { label: '电压', unit: 'V', formula: 'round({v}, 2)' },
    notes: '转动范围 300°；输出电压随角度近似线性变化，可用作角度/位置输入。',
  }),
  analog({
    id: 'dfr0058', sku: 'DFR0058', name: '模拟多圈旋转角度传感器 V2', short: '多圈角度V2',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0058_模拟多圈旋转角度传感器'),
    reading: { label: '电压', unit: 'V', formula: 'round({v}, 2)' },
    notes: 'wiki 样例只做了原始 ADC 读取；此处同时给出 0–3.3V 电压换算。多圈旋转时电压会在两端回绕。',
  }),
  analog({
    id: 'dfr0022', sku: 'DFR0022', name: '模拟灰度传感器', short: '模拟灰度',
    group: '颜色传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0022_模拟灰度传感器'),
    reading: { label: '灰度', formula: '{raw}' },
    notes: '模拟输出，不同颜色/距离的读数不同；wiki 提示明亮环境和反光材质上效果不佳。',
  }),
  analog({
    id: 'dfr0076', sku: 'DFR0076', name: '火焰传感器（模拟）', short: '火焰',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0076_Flame_sensor火焰传感器_V2'),
    reading: { label: '火焰强度', formula: '{raw}' },
    notes: '火焰越近/红外越强，输出电压越高（探测波长 760–1100nm）；请用 3.3V 供电并避免信号超过 3.3V。',
  }),
  analog({
    id: 'dfr0075', sku: 'DFR0075', name: 'ADKeyboard 模拟五按键模块', short: 'ADKeyboard',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_DFR0075_ADKeyboard_模拟5按键模块'),
    reading: {
      label: '按键', formula: '0 if {raw} < 2402 else (1 if {raw} < 2602 else (2 if {raw} < 2802 else (3 if {raw} < 3202 else (4 if {raw} < 3603 else -1))))',
    },
    notes: '返回值 0–4 对应 S1–S5，-1 表示没有按键（或阈值不匹配）。阈值由 wiki 的 10 位示例值（600/650/700/800/900）换算到 12 位 ADC，模块个体差异较大，建议先实测校准。',
  }),
  analog({
    id: 'sen0172', sku: 'SEN0172', name: 'LX1972 模拟环境光传感器', short: 'LX1972 光线',
    group: '光线传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0172_LX1972模拟环境光传感器'),
    reading: { label: '光照', formula: '{raw}' },
    notes: 'wiki 标 5V 时输出 0–3.6V；请用 3.3V 供电（或分压）确保 ADC 输入不超过 3.3V。',
  }),
  analog({
    id: 'sen0043', sku: 'SEN0043', name: 'TEMT6000 模拟环境光传感器', short: 'TEMT6000 光线',
    group: '光线传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0043_TEMT6000模拟环境光传感器'),
    reading: { label: '光照', formula: '{raw}' },
    notes: 'wiki 标 5V 时输出 0–5V；请用 3.3V 供电（或分压）确保 ADC 输入不超过 3.3V。',
  }),
  analog({
    id: 'sen0175', sku: 'SEN0175', name: 'ML8511 紫外线传感器', short: 'ML8511 UV',
    group: '光线传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0175_UV_Sensor_V1.0-ML8511紫外线传感器'),
    reading: {
      label: '紫外线强度', unit: 'mW/cm²',
      formula: 'round(max(0.0, min(15.0, ({v} - 0.99) * 15.0 / (2.8 - 0.99))), 2)',
    },
    notes: '输出 1.0–2.8V 对应 UV 强度；wiki 的线性映射为 0.99–2.8V ⇒ 0–15mW/cm²（另有 2.9V 的版本参数），超出范围会钳位到 0–15。',
  }),
  analog({
    id: 'sen0114', sku: 'SEN0114', name: 'Moisture Sensor 土壤湿度传感器', short: '土壤湿度',
    group: '温度湿度传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0114_Moisture_Sensor土壤湿度传感器'),
    reading: { label: '湿度', formula: '{raw}' },
    notes: '土壤越湿读数越大（wiki 的 10 位参考：0–300 干燥、300–700 湿润、700–950 浸水）；输出电压 0–2.3V，可用 3.3V 供电。',
  }),
  analog({
    id: 'sen0121', sku: 'SEN0121', name: '水分传感器', short: '水分',
    group: '温度湿度传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0121_水分传感器'),
    reading: { label: '湿度', formula: '{raw}' },
    notes: '输出电压随湿度变化；用 3.3V 供电时输出约 0–3.0V，请勿用 5V 供电后直接接 ADC。',
  }),
  analog({
    id: 'sen0132', sku: 'SEN0132', name: 'Gravity 模拟一氧化碳传感器（MQ-7）', short: 'MQ-7 一氧化碳',
    group: '气体类传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0132_Gravity__模拟一氧化碳气体传感器__MQ7_'),
    reading: { label: '一氧化碳', formula: '{raw}' },
    notes: '原始模拟读数（越大表示浓度越高）；MQ-7 需要预热，准确 ppm 标定需要专门校准电路/算法。wiki 标 5V 供电，用 5V 时请确认输出不超过 3.3V。',
  }),
  analog({
    id: 'sen0307', sku: 'SEN0307', name: 'URM09 模拟超声波传感器', short: 'URM09 模拟',
    group: '超声波传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0307_URM09_Ultrasonic_Sensor_Gravity_Analog__V1.0_超声波传感器'),
    reading: { label: '距离', unit: 'cm', formula: 'round({raw} * 520.0 / 4095.0, 1)' },
    notes: '模拟输出与距离成正比；wiki 公式以 10 位 ADC 为例，这里按 12 位满量程 4095 换算。有效量程 2–500cm，分辨率 1cm；请用 3.3V 供电并避免信号超过 3.3V。',
  }),
  analog({
    id: 'sen0232', sku: 'SEN0232', name: '模拟声级计（分贝计）', short: '声级计',
    group: '其他传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0232_模拟分贝计'),
    reading: { label: '声级', unit: 'dBA', formula: 'round({v} * 50.0, 1)' },
    notes: 'wiki 公式：分贝值（dBA）= 输出电压（V）× 50；标称 30–130dBA（输出 0.6–2.6V）。读数有波动属正常。',
  }),

  /* ── 数字量传感器 ──────────────────────────────────────────────────── */
  digital({
    id: 'dfr0027', sku: 'DFR0027', name: '数字震动传感器', short: '震动传感器',
    wiki: wiki('_SKU_DFR0027_数字震动传感器'),
    notes: '平时输出高电平，震动时输出低电平脉冲（低电平有效）；脉冲很短时轮询可能漏检。',
  }),
  digital({
    id: 'dfr0028', sku: 'DFR0028', name: '数字钢球倾角传感器', short: '钢球倾角',
    wiki: wiki('_SKU_DFR0028_数字钢球倾角传感器'),
    notes: 'wiki 样例以高电平表示倾斜触发、低电平表示未触发；安装方向会影响触发，请以实测为准。',
  }),
  digital({
    id: 'dfr0029', sku: 'DFR0029', name: '数字大按钮模块 V2', short: '大按钮',
    wiki: wiki('_SKU_DFR0029_数字大按钮模块_V2'),
    notes: '按下输出高电平，松开输出低电平（wiki V2）。',
  }),
  digital({
    id: 'dfr0030', sku: 'DFR0030', name: '数字触摸传感器', short: '触摸开关',
    wiki: wiki('_SKU_DFR0030_数字触摸传感器'),
    notes: '触摸时输出高电平，松开输出低电平。',
  }),
  digital({
    id: 'dfr0033', sku: 'DFR0033', name: '数字贴片磁感应传感器', short: '磁感应',
    wiki: wiki('_SKU_DFR0033_数字贴片磁感应传感器'),
    notes: 'wiki 页面对触发电平的前后表述不一致（一处写“平时高、检测到磁性低”，另一处写“磁性靠近输出高”）。本扩展只如实返回接口电平（0/1），请以板载指示灯/实测为准。',
  }),
  digital({
    id: 'dfr0423', sku: 'DFR0423', name: '自锁按钮模块', short: '自锁按钮',
    wiki: wiki('_SKU_DFR0423_自锁按钮模块_Self-Locking_Switch'),
    notes: '按一下锁存、再按一下释放；数字输出脚反映锁存状态（具体高低以实测为准）。',
  }),
  digital({
    id: 'sen0018', sku: 'SEN0018', name: '数字人体红外热释电运动传感器', short: '人体红外',
    wiki: wiki('_SKU_SEN0018_数字人体红外热释电运动传感器'),
    notes: '探测到活动（人/动物在范围内）输出高电平，无信号为低电平；输出高电平 wiki 标称约 4V，建议用 3.3V 供电并确认 IO 电平安全。',
  }),
  digital({
    id: 'sen0019', sku: 'SEN0019', name: '红外数字避障传感器', short: '红外避障',
    wiki: wiki('_SKU_SEN0019_红外数字避障传感器'),
    notes: 'NPN 常开：平时输出高电平，检测到目标时输出低电平（低电平有效）。wiki 建议 5V±2% 供电；若用 5V，请确认输出高电平不超过 3.3V 或加分压/电平转换。',
  }),
  digital({
    id: 'sen0042', sku: 'SEN0042', name: '数字防跌落传感器', short: '防跌落',
    wiki: wiki('_SKU_SEN0042_数字防跌落传感器'),
    notes: '检测距离：2–10cm 输出低电平，<2cm 或 >10cm 输出高电平。高电平约 VCC−0.6V，请用 3.3V 供电。',
  }),
  digital({
    id: 'sen0185', sku: 'SEN0185', name: '数字霍尔磁传感器', short: '数字霍尔',
    wiki: wiki('_SKU_SEN0185_数字霍尔磁传感器'),
    notes: '平时输出低电平，检测到磁性时输出高电平（同时板载 LED 亮）。',
  }),
  digital({
    id: 'sen0192', sku: 'SEN0192', name: '微波运动传感器', short: '微波运动',
    wiki: wiki('_SKU_SEN0192__Microwave_sensor微波传感器模块'),
    notes: '5V±0.25V 供电；检测到移动物体时输出由高变低约 0.5s。5V 高电平可能超过掌控板 IO 耐压，请先确认并做分压/电平转换。',
  }),
  digital({
    id: 'sen0223', sku: 'SEN0223', name: '电导开关传感器', short: '电导开关',
    wiki: wiki('_SKU_SEN0223_电导开关传感器Conductivity_Switch_Sensor'),
    notes: '两个电极接触导电物体时输出高电平，离开时输出低电平。',
  }),
  digital({
    id: 'sen0239', sku: 'SEN0239', name: '漫反射红外线光电开关', short: '光电开关',
    wiki: wiki('_SKU_SEN0239_漫反射红外线光电开关'),
    notes: '数字输出：0 = 范围内无检测物，1 = 范围内有检测物；供电 3–5V，检测范围 0–2m。',
  }),

  /* ── 数字输出（蜂鸣器）──────────────────────────────────────────────── */
  {
    id: 'dfr0032', sku: 'DFR0032', name: '数字蜂鸣器模块', short: '蜂鸣器',
    group: '其他传感器', kind: 'actuator', extensionType: 'Actuator_extension', colour: 'actuator',
    wiki: wiki('_SKU_DFR0032_数字蜂鸣器模块'),
    interfaceText: '数字输出接口（接口）默认 P8，可选 P0–P16、P19、P20',
    notes: '高电平发声、低电平停止；wiki 标供电 +5V DC，接入前请确认模块实际供电/电平不超过掌控板 IO 耐压。',
    driver: [
      'def _dfr_dfr0032_set(pin, state):',
      '    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)',
    ].join('\n'),
    blocks: [
      {
        suffix: 'set',
        title: 'DFR0032 数字蜂鸣器',
        subtitle: '高电平发声、低电平停止；接口默认 P8（数字引脚可选 P0–P16、P19、P20）',
        message: 'DFR0032 蜂鸣器（接口 %1）%2',
        tooltip: 'DFR0032 数字蜂鸣器：高电平发声，低电平停止。wiki 标供电 +5V，请确认电平安全。',
        fields: [
          pinField('PIN', '接口', 8, 'digital'),
          selectField('STATE', '状态', [['1', '发声（高电平）'], ['0', '停止（低电平）']], '1'),
        ],
        code: '_dfr_dfr0032_set({{PIN}}, {{STATE}})\n',
      },
    ],
  },
]

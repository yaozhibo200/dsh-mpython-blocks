/**
 * DFRobot wiki 传感器 → 模拟量第三批（3.5.0，kind: 'analog'）.
 *
 * 全部只用掌控板 P0–P3 四个 ADC 引脚；公式里的 {v} 由构建器替换为
 * raw*3.3/4096 的电压换算值。需要分压/外接电源的设备在 notes 里写明，
 * 不把 5V 输出直接说成能直连。
 */

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const analog = (device) => ({ kind: 'analog', colour: 'sensor', group: '传感器', ...device })

const FILM_NOTE = '薄膜压力传感器（SEN0293–SEN0299 系列）：压敏电阻，wiki 示例用 10kΩ 下拉构成分压（Vcc=5V）；压力越大电阻越小，只适合定性测量。本公式按 3.3V 供电 + 10kΩ 下推：R=(3.3−V)×10/V（kΩ）；用 5V 供电需按 5V 重算并注意 ADC 量程。各型号量程/触发力见 wiki。'

export const ANALOG_MORE_DFR_DEVICES = [
  analog({
    id: 'sen0161', sku: 'SEN0161-V2', name: 'Gravity 模拟 pH 计 V2', short: 'pH V2',
    group: '水质传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0161-V2_Gravity__Analog_pH_Meter_V2_模拟pH计V2'),
    reading: { label: 'pH 值', unit: 'pH', formula: 'round(max(0.0, min(14.0, 7.0 - ({v} - 1.5) * 5.6343)), 2)' },
    notes: '3.3–5.5V 供电、0–3.0V 输出，可直接接掌控板 P0–P3。默认曲线取自 DFRobot_PH 库（1.500V≈pH7.0、2.032V≈pH4.0，未做电极校准）；实测前需用 4.0/7.0 标准液校准，本驱动不写 EEPROM。精度 ±0.1@25℃。',
  }),
  analog({
    id: 'sen0189', sku: 'SEN0189', name: '浊度传感器', short: '浊度',
    group: '水质传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0189__Turbidity_sensor浊度传感器模块'),
    reading: { label: '输出电压', unit: 'V', formula: 'round({v}, 3)' },
    notes: '3.3–5V 供电；模块 A/D 开关拨到 A；模拟输出随浊度增大而减小。5V 供电时输出 0–4.5V（清水约 4.1V），掌控板 ADC 仅 3.3V，5V 使用需分压；wiki 注明 3.3V 供电时标定曲线不适用、只宜作相对比较，因此本扩展只给电压/原始值，不输出 NTU。',
  }),
  analog({
    id: 'sen0308', sku: 'SEN0308', name: 'Gravity 模拟防水土壤湿度传感器', short: '防水土壤',
    group: '土壤传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0308_Gravity_模拟防水土壤湿度传感器'),
    reading: { label: '输出电压', unit: 'V', formula: 'round({v}, 3)' },
    notes: '3.3–5.5V 供电、0–2.9V 输出，可直接接 ADC。wiki 的 UNO 示例 AirValue=570、WaterValue=0 是 10 位 ADC 值；掌控板为 12 位（0–4095），请在实际空气/水中各读一次自行定标，本扩展输出电压与原始值。',
  }),
  analog({
    id: 'sen0214', sku: 'SEN0214', name: '20A 电流传感器（ACS712）', short: '20A 电流',
    group: '电流传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0214__20A电流传感器'),
    reading: { label: '电流读数', unit: 'A', formula: 'round(({v} - 2.5) / 0.1, 2)' },
    notes: 'ACS712-20A：+5V 供电，输出 2.5V 零点、100mV/A（±20A DC / 17A RMS AC），0.5–4.5V。掌控板 ADC 上限 3.3V，5V 供电输出会超量程，必须先分压再按分压比重新换算；本公式是未分压的 2.5V 零点参考，仅说明换算关系。',
  }),
  analog({
    id: 'sen0257', sku: 'SEN0257', name: '水压传感器', short: '水压',
    group: '压力传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0257__Water_pressure_sensor水压传感器'),
    reading: { label: '压力', unit: 'MPa', formula: 'round(({v} - 0.5) * 1.6 / 4.0, 3)' },
    notes: 'Gravity 水压传感器：+5V 供电，0.5–4.5V 对应 0–1.6MPa；掌控板 ADC 仅 3.3V，5V 供电需分压并重新换算，零点 0.5V 也可能需校准。介质限无腐蚀性液体/气体，IP68 探头，精度 0.5%~1%FS。',
  }),
  analog({
    id: 'sen0262', sku: 'SEN0262', name: '电流转电压传感器', short: '电流转电压',
    group: '电流传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0262__Current_to_Voltage_Converter电流转电压传感器'),
    reading: { label: '电流读数', unit: 'mA', formula: 'round({v} * 25.0 / 3.0, 2)' },
    notes: '3.3–5.5V 供电，0–25mA 线性转 0–3V，可直接接掌控板 ADC（4–20mA 对应 0.48–2.4V）。精度 ±0.5%FS@16bit、±2%FS@10bit；wiki 建议先用万用表实测 ADC 参考电压校准。',
  }),
  analog({
    id: 'sen0256', sku: 'SEN0256', name: 'TS01 红外线温度传感器（0–3V）', short: 'TS01',
    group: '红外测温', defaultPin: 0,
    wiki: wiki('_SKU_SEN0256_TS01红外线温度传感器0-3V'),
    reading: { label: '温度', unit: '℃', formula: 'round({v} / 3.0 * 340.0 - 70.0, 1)' },
    notes: 'TS01 红外测温：5–24V 直流供电（需外接供电并与掌控板共地），输出 0–3V；wiki 公式 T=U/3×340−70，若读数明显不对可把 340 改成 450；精度 ±0.5~±4℃。',
  }),
  analog({
    id: 'sen0249', sku: 'SEN0249', name: '模拟锥形 pH 计', short: '锥形 pH',
    group: '水质传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0249_模拟锥形pH计'),
    reading: { label: 'pH 值', unit: 'pH', formula: 'round(max(0.0, min(10.0, 3.5 * {v})), 2)' },
    notes: '锥形 pH 计：信号板 +5.0V 供电、输出 0–4.0V（0–10pH）；掌控板 ADC 仅 3.3V，直接接会超量程，需先分压并按分压比重算，再按 4.0/7.0 标准液校准（wiki 有 OFFSET 调零）；公式 3.5×V 是未分压、OFFSET=0 的参考换算。',
  }),
  analog({
    id: 'sen0293', sku: 'SEN0293', name: '薄膜压力传感器 SEN0293（<20g 触发，20g–10kg+）', short: '薄膜压力 293',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0293：厚 0.35mm，<20g 触发，量程 20g~10kg 或更大。',
  }),
  analog({
    id: 'sen0294', sku: 'SEN0294', name: '薄膜压力传感器 SEN0294（20g 触发，20g–6kg）', short: '薄膜压力 294',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0294：厚 0.4mm，20g 触发，量程 20g~6kg。',
  }),
  analog({
    id: 'sen0295', sku: 'SEN0295', name: '薄膜压力传感器 SEN0295（20g 触发）', short: '薄膜压力 295',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0295：厚 0.4mm，20g 触发，量程见 wiki 参数表。',
  }),
  analog({
    id: 'sen0296', sku: 'SEN0296', name: '薄膜压力传感器 SEN0296（20g–10kg）', short: '薄膜压力 296',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0296：厚 0.45mm，20g 触发，量程 20g~10kg。',
  }),
  analog({
    id: 'sen0297', sku: 'SEN0297', name: '薄膜压力传感器 SEN0297（30g 触发）', short: '薄膜压力 297',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0297：厚 0.3mm，30g 触发，量程见 wiki 参数表。',
  }),
  analog({
    id: 'sen0298', sku: 'SEN0298', name: '薄膜压力传感器 SEN0298（30g 触发）', short: '薄膜压力 298',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0298：厚 0.3mm，30g 触发，量程见 wiki 参数表。',
  }),
  analog({
    id: 'sen0299', sku: 'SEN0299', name: '薄膜压力传感器 SEN0299（<20g 触发，20g–10kg+）', short: '薄膜压力 299',
    group: '压力传感器', defaultPin: 0, wiki: wiki('_SKU_SEN0293_SEN0294_SEN0295_SEN0296_SEN0297_SEN0298_SEN0299__薄膜压力传感器'),
    reading: { label: '电阻', unit: 'kΩ', formula: 'round((3.3 - max({v}, 0.001)) * 10.0 / max({v}, 0.001), 1)' },
    notes: FILM_NOTE + ' SEN0299：厚 0.35mm，<20g 触发，量程 20g~10kg 或更大。',
  }),
  analog({
    id: 'sen0231', sku: 'SEN0231', name: '甲醛传感器（DAC 模式）', short: '甲醛',
    group: '气体类传感器', defaultPin: 0,
    wiki: wiki('_SKU_SEN0231_甲醛传感器'),
    reading: { label: '浓度', unit: 'ppm', formula: 'round(max(0.0, min(5.0, ({v} - 0.4) * 5.0 / 1.6)), 2)' },
    notes: '甲醛传感器（DAC 模式）：3.3–6V 供电，把板上 SW 拨到 DAC；0.4V=0ppm、2.0V=5ppm 线性，输出 0.4–2.0V 可直接接 ADC；预热 ≤3 分钟。wiki 推荐 UART 模式（9600）精度更高，本扩展采用其 DAC 模式。',
  }),
]

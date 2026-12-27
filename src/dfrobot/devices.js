/**
 * DFRobot device catalogue — one entry = one independent extension.
 *
 * The records here are the single source of truth for:
 *   • the bundled mPython custom-extension packages,
 *   • the DSH authoring catalogue and MicroPython reference generator,
 *   • the demo / regression projects.
 *
 * Every block exposes physical interface pins only (analog P0–P3, digital
 * P0–P16/P19/P20, PWM P0–P16, I2C SCL/SDA, UART TX/RX).  I2C addresses and
 * register maps stay inside the Python driver.
 */

import { pinField, numberField, selectField } from './extension-builder.js'
import { GPIO_DFR_DEVICES } from './gpio-devices.js'
import { I2C_DFR_DEVICES } from './i2c-sensors.js'
import { UART_DFR_DEVICES } from './uart-sensors.js'
import { SPECIAL_DFR_DEVICES } from './special-devices.js'
import { I2C_MORE_DFR_DEVICES } from './i2c-sensors-b3.js'
import { ANALOG_MORE_DFR_DEVICES } from './sensor-analog-b3.js'
import { DIGITAL_MORE_DFR_DEVICES } from './sensor-digital-b3.js'
import { DHT_DFR_DEVICES } from './dht-sensors.js'
import { UART_MORE_DFR_DEVICES } from './uart-sensors-b3.js'

const WIKI = 'https://wiki.dfrobot.com.cn/'
const wiki = (path) => `${WIKI}${path}`

const RELAY_STATE_FIELD = () => selectField('STATE', '状态', [
  ['1', '吸合（高电平）'],
  ['0', '断开（低电平）'],
], '1')

const relayDriver = (id) => [
  `def _dfr_${id}_set(pin, state):`,
  '    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)',
].join('\n')

/* ── Core: previously adapted parts, now one extension per device ─────── */

const CORE_DEVICES = [
  {
    id: 'sht31',
    sku: 'SEN0334',
    name: 'Gravity SHT31 数字温湿度传感器',
    short: 'SHT31',
    group: '温湿度传感器',
    kind: 'i2c',
    wiki: wiki('_SKU_SEN0334_Gravity_SHT31数字温湿度传感器'),
    updateLabel: '温湿度',
    notes: 'I2C 默认接 SCL=P19、SDA=P20，可在积木里改；地址 0x45/0x44 由驱动自动探测。',
    readings: [
      { suffix: 'temperature', label: '温度', unit: '℃', expr: '_dfr_sht31_t' },
      { suffix: 'humidity', label: '湿度', unit: '%RH', expr: '_dfr_sht31_rh' },
    ],
    driver: [
      '_dfr_sht31_t = 0.0',
      '_dfr_sht31_rh = 0.0',
      '',
      'def _dfr_sht31_update(scl, sda):',
      '    global _dfr_sht31_t, _dfr_sht31_rh',
      '    bus = _dfr_i2c(scl, sda)',
      '    addr = 0x45',
      '    try:',
      "        bus.writeto(addr, b'\\x24\\x00')",
      '    except OSError:',
      '        addr = 0x44',
      "        bus.writeto(addr, b'\\x24\\x00')",
      '    sleep_ms(20)',
      '    d = bus.readfrom(addr, 6)',
      '    _dfr_sht31_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)',
      '    _dfr_sht31_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)',
    ].join('\n'),
  },
  {
    id: 'bmp280',
    sku: 'SEN0226',
    name: 'Gravity I2C BMP280 气压温度传感器',
    short: 'BMP280',
    group: '气体类传感器',
    kind: 'i2c',
    wiki: wiki('_SKU_SEN0226_Gravity__I2C_BMP280_气压温度传感器'),
    updateLabel: '温度与气压',
    imports: ['struct'],
    notes: 'I2C 默认接 SCL=P19、SDA=P20，可在积木里改；地址 0x76/0x77 由驱动自动探测。',
    readings: [
      { suffix: 'temperature', label: '温度', unit: '℃', expr: '_dfr_bmp280_t' },
      { suffix: 'pressure', label: '气压', unit: 'hPa', expr: '_dfr_bmp280_p' },
    ],
    driver: [
      '_dfr_bmp280_t = 0.0',
      '_dfr_bmp280_p = 0.0',
      '_dfr_bmp280_addr = 0x76',
      '_dfr_bmp280_key = None',
      '_dfr_bmp280_cal = None',
      '',
      'def _dfr_bmp280_update(scl, sda):',
      '    global _dfr_bmp280_t, _dfr_bmp280_p, _dfr_bmp280_addr, _dfr_bmp280_key, _dfr_bmp280_cal',
      '    bus = _dfr_i2c(scl, sda)',
      '    key = (scl, sda)',
      "    if _dfr_bmp280_cal is None or _dfr_bmp280_key != key:",
      '        addr = None',
      '        for a in (0x76, 0x77):',
      '            try:',
      "                bus.writeto_mem(a, 0xF5, b'\\xA0')",
      '                addr = a',
      '                break',
      '            except OSError:',
      '                pass',
      '        if addr is None:',
      "            raise OSError('BMP280 not found')",
      "        bus.writeto_mem(addr, 0xF4, b'\\x27')",
      '        c = bus.readfrom_mem(addr, 0x88, 24)',
      "        _dfr_bmp280_cal = struct.unpack_from('<HhhHhhhhhhhh', c, 0)",
      '        _dfr_bmp280_addr = addr',
      '        _dfr_bmp280_key = key',
      '        sleep_ms(10)',
      '    T1, T2, T3, P1, P2, P3, P4, P5, P6, P7, P8, P9 = _dfr_bmp280_cal',
      '    d = bus.readfrom_mem(_dfr_bmp280_addr, 0xF7, 6)',
      '    adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)',
      '    adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)',
      '    v1 = (adc_t / 16384.0 - T1 / 1024.0) * T2',
      '    v2 = (adc_t / 131072.0 - T1 / 8192.0) ** 2 * T3',
      '    t_fine = int(v1 + v2)',
      '    _dfr_bmp280_t = round((v1 + v2) / 5120.0, 2)',
      '    v1 = t_fine / 2.0 - 64000.0',
      '    v2 = v1 * v1 * P6 / 32768.0',
      '    v2 = v2 + v1 * P5 * 2.0',
      '    v2 = v2 / 4.0 + P4 * 65536.0',
      '    v1 = (P3 * v1 * v1 / 524288.0 + P2 * v1) / 524288.0',
      '    v1 = (1.0 + v1 / 32768.0) * P1',
      '    p = 1048576.0 - adc_p',
      '    p = (p - v2 / 4096.0) * 6250.0 / v1 if v1 != 0 else 0.0',
      '    if p != 0.0:',
      '        v1 = P9 * p * p / 2147483648.0',
      '        v2 = p * P8 / 32768.0',
      '        p = (p + (v1 + v2 + P7) / 16.0) / 100.0',
      '    _dfr_bmp280_p = round(p, 2)',
    ].join('\n'),
  },
  {
    id: 'urm09',
    sku: 'SEN0304',
    name: 'Gravity URM09 超声波传感器（I2C）',
    short: 'URM09',
    group: '超声波传感器',
    kind: 'i2c',
    wiki: wiki('_SKU_SEN0304_URM09_Ultrasonic_Sensor_Gravity_I²C__V1.0_超声波传感器'),
    updateLabel: '距离与温度',
    notes: 'I2C 默认接 SCL=P19、SDA=P20，可在积木里改；固定地址 0x11（0x11 为出厂地址，驱动内部已处理）。',
    readings: [
      { suffix: 'distance', label: '距离', unit: 'cm', expr: '_dfr_urm09_cm' },
      { suffix: 'temperature', label: '温度', unit: '℃', expr: '_dfr_urm09_t' },
    ],
    driver: [
      '_dfr_urm09_cm = 0',
      '_dfr_urm09_t = 0.0',
      '',
      'def _dfr_urm09_update(scl, sda):',
      '    global _dfr_urm09_cm, _dfr_urm09_t',
      '    bus = _dfr_i2c(scl, sda)',
      "    bus.writeto_mem(0x11, 0x08, b'\\x01')",
      '    sleep_ms(80)',
      '    d = bus.readfrom_mem(0x11, 0x03, 4)',
      '    _dfr_urm09_cm = (d[0] << 8) | d[1]',
      '    _dfr_urm09_t = round(((d[2] << 8) | d[3]) / 10.0, 1)',
    ].join('\n'),
  },
  {
    id: 'dfr0473',
    sku: 'DFR0473',
    name: '3V 继电器模块',
    short: 'DFR0473',
    group: '继电器',
    kind: 'actuator',
    wiki: wiki('_SKU_DFR0473_3V继电器模块'),
    interfaceText: '数字控制接口（接口）默认 P8，可选 P0–P16、P19、P20',
    notes: '高电平（≥2.8V）吸合、低电平断开；供电 2.8–5.5V。强电负载请断电接线并由成人操作。',
    driver: relayDriver('dfr0473'),
    blocks: [
      {
        suffix: 'set',
        title: 'DFR0473 继电器',
        subtitle: '控制 3V 继电器吸合/断开；接口默认 P8，可选 P0–P16、P19、P20',
        message: 'DFR0473 继电器（接口 %1）%2',
        tooltip: 'DFR0473 3V 继电器：高电平（≥2.8V）吸合，低电平断开。',
        fields: [pinField('PIN', '接口', 8, 'digital'), RELAY_STATE_FIELD()],
        code: '_dfr_dfr0473_set({{PIN}}, {{STATE}})\n',
      },
    ],
  },
  {
    id: 'dfr0017',
    sku: 'DFR0017',
    name: '数字继电器模块',
    short: 'DFR0017',
    group: '继电器',
    kind: 'actuator',
    wiki: wiki('_SKU_DFR0017_数字继电器模块'),
    interfaceText: '数字控制接口（接口）默认 P8，可选 P0–P16、P19、P20',
    notes: 'wiki 标称控制信号为 5V TTL，3.3V 主控可能无法可靠吸合；优先使用 3V 版 DFR0473，或加电平转换。强电负载请断电接线并由成人操作。',
    driver: relayDriver('dfr0017'),
    blocks: [
      {
        suffix: 'set',
        title: 'DFR0017 数字继电器',
        subtitle: '控制继电器吸合/断开；接口默认 P8。注意：标称 5V TTL，3.3V 可能无法可靠吸合',
        message: 'DFR0017 数字继电器（接口 %1）%2',
        tooltip: 'DFR0017：控制信号标称 5V TTL；掌控板 3.3V 高电平可能吸合不牢，建议改用 DFR0473 或电平转换。',
        fields: [pinField('PIN', '接口', 8, 'digital'), RELAY_STATE_FIELD()],
        code: '_dfr_dfr0017_set({{PIN}}, {{STATE}})\n',
      },
    ],
  },
  {
    id: 'df9gms',
    sku: 'SER0006',
    name: 'DF9GMS 180° 微型舵机',
    short: 'DF9GMS',
    group: '舵机',
    kind: 'actuator',
    wiki: wiki('_SKU_SER0006_DF9GMS_180°_微型舵机'),
    imports: ['servo'],
    interfaceText: 'PWM 接口（接口）默认 P9，可选 P0–P16',
    notes: '请用 4.8V 外部供电并与掌控板共地；角度输入 0–180（驱动内会钳位）。',
    driver: [
      '_dfr_df9gms_servos = {}',
      '',
      'def _dfr_df9gms_angle(pin, angle):',
      '    if pin not in _dfr_df9gms_servos:',
      '        _dfr_df9gms_servos[pin] = Servo(pin)',
      '    a = int(angle)',
      '    if a < 0:',
      '        a = 0',
      '    if a > 180:',
      '        a = 180',
      '    _dfr_df9gms_servos[pin].write_angle(a)',
    ].join('\n'),
    blocks: [
      {
        suffix: 'angle',
        title: 'DF9GMS 舵机',
        subtitle: '转到指定角度（0–180°）；接口默认 P9（PWM 引脚可选 P0–P16），4.8V 外部供电并共地',
        message: 'DF9GMS 舵机（接口 %1）转到 %2 度',
        tooltip: 'DF9GMS 180° 舵机（SER0006）：接口为 PWM 引脚（默认 P9）。请用 4.8V 外部供电并与掌控板共地。',
        fields: [pinField('PIN', '接口', 9, 'pwm')],
        inputs: [{ name: 'ANGLE', label: '角度', default: '90', min: 0, max: 180 }],
        code: '_dfr_df9gms_angle({{PIN}}, {{ANGLE}})\n',
      },
    ],
  },
  {
    id: 'dfr0605',
    sku: 'DFR0605',
    name: 'Gravity 数字 RGB 全彩 LED 模块',
    short: 'DFR0605',
    group: '显示模块',
    kind: 'actuator',
    wiki: wiki('_SKU_DFR0605__Gravity_数字RGB全彩LED模块'),
    imports: ['neopixel'],
    interfaceText: '单总线数字接口（接口）默认 P13，可选 P0–P16',
    notes: 'WS2812 单总线 RGB 灯，可级联 1–100 个灯珠；级联较多时按 wiki 建议用 5V 外部供电并共地。',
    driver: [
      '_dfr_dfr0605_leds = {}',
      '',
      'def _dfr_dfr0605_init(pin, count):',
      '    _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=count, bpp=3, timing=1)',
      '',
      'def _dfr_dfr0605_led(pin):',
      '    if pin not in _dfr_dfr0605_leds:',
      '        _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=1, bpp=3, timing=1)',
      '    return _dfr_dfr0605_leds[pin]',
      '',
      'def _dfr_dfr0605_set_color(pin, red, green, blue):',
      '    led = _dfr_dfr0605_led(pin)',
      '    led.fill((red, green, blue))',
      '    led.write()',
      '',
      'def _dfr_dfr0605_off(pin):',
      '    led = _dfr_dfr0605_led(pin)',
      '    led.fill((0, 0, 0))',
      '    led.write()',
    ].join('\n'),
    blocks: [
      {
        suffix: 'init',
        title: '初始化 DFR0605 RGB 灯',
        subtitle: '设置单总线接口（默认 P13）与级联灯珠数（1–100）',
        message: '初始化 DFR0605 RGB 灯（接口 %1，灯珠数 %2）',
        tooltip: 'DFR0605：WS2812 单总线 RGB 灯，可级联 1–100 个灯珠；接口默认 P13。',
        fields: [pinField('PIN', '接口', 13, 'pwm'), numberField('COUNT', '灯珠数', 1, 1, 100)],
        code: '_dfr_dfr0605_init({{PIN}}, {{COUNT}})\n',
      },
      {
        suffix: 'set_color',
        title: 'DFR0605 RGB 灯颜色',
        subtitle: '把所有灯珠设为指定 RGB 颜色（每路 0–255）并立即刷新',
        message: 'DFR0605 RGB 灯（接口 %1）显示 R %2 G %3 B %4',
        tooltip: '把所有灯珠设为该 RGB 颜色（每路 0–255）并立即刷新。未初始化时按 1 个灯珠自动初始化。',
        fields: [
          pinField('PIN', '接口', 13, 'pwm'),
          numberField('RED', '红 R', 255, 0, 255),
          numberField('GREEN', '绿 G', 0, 0, 255),
          numberField('BLUE', '蓝 B', 0, 0, 255),
        ],
        code: '_dfr_dfr0605_set_color({{PIN}}, {{RED}}, {{GREEN}}, {{BLUE}})\n',
      },
      {
        suffix: 'off',
        title: '熄灭 DFR0605 RGB 灯',
        subtitle: '把所有灯珠设为黑色并刷新',
        message: '熄灭 DFR0605 RGB 灯（接口 %1）',
        tooltip: '把所有灯珠设为黑色并刷新。',
        fields: [pinField('PIN', '接口', 13, 'pwm')],
        code: '_dfr_dfr0605_off({{PIN}})\n',
      },
    ],
  },
]

export const CORE_DFR_DEVICES = CORE_DEVICES

/**
 * Core (previously adapted) + simple analog/digital sensors + I2C batch +
 * UART batch + special analog/relay devices.  Every entry is one independent
 * mPython extension.
 */
export const DFR_DEVICES = [
  ...CORE_DEVICES,
  ...GPIO_DFR_DEVICES,
  ...I2C_DFR_DEVICES,
  ...UART_DFR_DEVICES,
  ...SPECIAL_DFR_DEVICES,
  ...I2C_MORE_DFR_DEVICES,
  ...ANALOG_MORE_DFR_DEVICES,
  ...DIGITAL_MORE_DFR_DEVICES,
  ...DHT_DFR_DEVICES,
  ...UART_MORE_DFR_DEVICES,
]

from mpython import *

_dfr_i2c_buses = {}

def _dfr_i2c(scl, sda, freq=100000):
    key = (scl, sda, freq)
    if key not in _dfr_i2c_buses:
        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)
    return _dfr_i2c_buses[key]

_dfr_sht31_t = 0.0
_dfr_sht31_rh = 0.0

def _dfr_sht31_update(scl, sda):
    global _dfr_sht31_t, _dfr_sht31_rh
    bus = _dfr_i2c(scl, sda)
    addr = 0x45
    try:
        bus.writeto(addr, b'\x24\x00')
    except OSError:
        addr = 0x44
        bus.writeto(addr, b'\x24\x00')
    sleep_ms(20)
    d = bus.readfrom(addr, 6)
    _dfr_sht31_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)
    _dfr_sht31_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)

import struct

_dfr_bmp280_t = 0.0
_dfr_bmp280_p = 0.0
_dfr_bmp280_addr = 0x76
_dfr_bmp280_key = None
_dfr_bmp280_cal = None

def _dfr_bmp280_update(scl, sda):
    global _dfr_bmp280_t, _dfr_bmp280_p, _dfr_bmp280_addr, _dfr_bmp280_key, _dfr_bmp280_cal
    bus = _dfr_i2c(scl, sda)
    key = (scl, sda)
    if _dfr_bmp280_cal is None or _dfr_bmp280_key != key:
        addr = None
        for a in (0x76, 0x77):
            try:
                bus.writeto_mem(a, 0xF5, b'\xA0')
                addr = a
                break
            except OSError:
                pass
        if addr is None:
            raise OSError('BMP280 not found')
        bus.writeto_mem(addr, 0xF4, b'\x27')
        c = bus.readfrom_mem(addr, 0x88, 24)
        _dfr_bmp280_cal = struct.unpack_from('<HhhHhhhhhhhh', c, 0)
        _dfr_bmp280_addr = addr
        _dfr_bmp280_key = key
        sleep_ms(10)
    T1, T2, T3, P1, P2, P3, P4, P5, P6, P7, P8, P9 = _dfr_bmp280_cal
    d = bus.readfrom_mem(_dfr_bmp280_addr, 0xF7, 6)
    adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)
    adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)
    v1 = (adc_t / 16384.0 - T1 / 1024.0) * T2
    v2 = (adc_t / 131072.0 - T1 / 8192.0) ** 2 * T3
    t_fine = int(v1 + v2)
    _dfr_bmp280_t = round((v1 + v2) / 5120.0, 2)
    v1 = t_fine / 2.0 - 64000.0
    v2 = v1 * v1 * P6 / 32768.0
    v2 = v2 + v1 * P5 * 2.0
    v2 = v2 / 4.0 + P4 * 65536.0
    v1 = (P3 * v1 * v1 / 524288.0 + P2 * v1) / 524288.0
    v1 = (1.0 + v1 / 32768.0) * P1
    p = 1048576.0 - adc_p
    p = (p - v2 / 4096.0) * 6250.0 / v1 if v1 != 0 else 0.0
    if p != 0.0:
        v1 = P9 * p * p / 2147483648.0
        v2 = p * P8 / 32768.0
        p = (p + (v1 + v2 + P7) / 16.0) / 100.0
    _dfr_bmp280_p = round(p, 2)

_dfr_urm09_cm = 0
_dfr_urm09_t = 0.0

def _dfr_urm09_update(scl, sda):
    global _dfr_urm09_cm, _dfr_urm09_t
    bus = _dfr_i2c(scl, sda)
    bus.writeto_mem(0x11, 0x08, b'\x01')
    sleep_ms(80)
    d = bus.readfrom_mem(0x11, 0x03, 4)
    _dfr_urm09_cm = (d[0] << 8) | d[1]
    _dfr_urm09_t = round(((d[2] << 8) | d[3]) / 10.0, 1)

def _dfr_dfr0473_set(pin, state):
    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)

def _dfr_dfr0017_set(pin, state):
    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)

from servo import Servo

_dfr_df9gms_servos = {}

def _dfr_df9gms_angle(pin, angle):
    if pin not in _dfr_df9gms_servos:
        _dfr_df9gms_servos[pin] = Servo(pin)
    a = int(angle)
    if a < 0:
        a = 0
    if a > 180:
        a = 180
    _dfr_df9gms_servos[pin].write_angle(a)

import neopixel

_dfr_dfr0605_leds = {}

def _dfr_dfr0605_init(pin, count):
    _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=count, bpp=3, timing=1)

def _dfr_dfr0605_led(pin):
    if pin not in _dfr_dfr0605_leds:
        _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=1, bpp=3, timing=1)
    return _dfr_dfr0605_leds[pin]

def _dfr_dfr0605_set_color(pin, red, green, blue):
    led = _dfr_dfr0605_led(pin)
    led.fill((red, green, blue))
    led.write()

def _dfr_dfr0605_off(pin):
    led = _dfr_dfr0605_led(pin)
    led.fill((0, 0, 0))
    led.write()

_dfr_lm35_raw = 0
_dfr_lm35_v = 0.0
_dfr_lm35_value = 0

def _dfr_lm35_update(pin):
    global _dfr_lm35_raw, _dfr_lm35_v, _dfr_lm35_value
    _dfr_lm35_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_lm35_v = _dfr_lm35_raw * 3.3 / 4096.0
    _dfr_lm35_value = round(_dfr_lm35_v * 100.0, 1)

_dfr_dfr0026_raw = 0
_dfr_dfr0026_v = 0.0
_dfr_dfr0026_value = 0

def _dfr_dfr0026_update(pin):
    global _dfr_dfr0026_raw, _dfr_dfr0026_v, _dfr_dfr0026_value
    _dfr_dfr0026_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0026_v = _dfr_dfr0026_raw * 3.3 / 4096.0
    _dfr_dfr0026_value = _dfr_dfr0026_raw

_dfr_dfr0034_raw = 0
_dfr_dfr0034_v = 0.0
_dfr_dfr0034_value = 0

def _dfr_dfr0034_update(pin):
    global _dfr_dfr0034_raw, _dfr_dfr0034_v, _dfr_dfr0034_value
    _dfr_dfr0034_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0034_v = _dfr_dfr0034_raw * 3.3 / 4096.0
    _dfr_dfr0034_value = _dfr_dfr0034_raw

_dfr_dfr0051_raw = 0
_dfr_dfr0051_v = 0.0
_dfr_dfr0051_value = 0

def _dfr_dfr0051_update(pin):
    global _dfr_dfr0051_raw, _dfr_dfr0051_v, _dfr_dfr0051_value
    _dfr_dfr0051_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0051_v = _dfr_dfr0051_raw * 3.3 / 4096.0
    _dfr_dfr0051_value = round(_dfr_dfr0051_v * 5.0, 2)

_dfr_dfr0052_raw = 0
_dfr_dfr0052_v = 0.0
_dfr_dfr0052_value = 0

def _dfr_dfr0052_update(pin):
    global _dfr_dfr0052_raw, _dfr_dfr0052_v, _dfr_dfr0052_value
    _dfr_dfr0052_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0052_v = _dfr_dfr0052_raw * 3.3 / 4096.0
    _dfr_dfr0052_value = _dfr_dfr0052_raw

_dfr_dfr0053_raw = 0
_dfr_dfr0053_v = 0.0
_dfr_dfr0053_value = 0

def _dfr_dfr0053_update(pin):
    global _dfr_dfr0053_raw, _dfr_dfr0053_v, _dfr_dfr0053_value
    _dfr_dfr0053_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0053_v = _dfr_dfr0053_raw * 3.3 / 4096.0
    _dfr_dfr0053_value = round(_dfr_dfr0053_v, 2)

_dfr_dfr0054_raw = 0
_dfr_dfr0054_v = 0.0
_dfr_dfr0054_value = 0

def _dfr_dfr0054_update(pin):
    global _dfr_dfr0054_raw, _dfr_dfr0054_v, _dfr_dfr0054_value
    _dfr_dfr0054_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0054_v = _dfr_dfr0054_raw * 3.3 / 4096.0
    _dfr_dfr0054_value = round(_dfr_dfr0054_v, 2)

_dfr_dfr0058_raw = 0
_dfr_dfr0058_v = 0.0
_dfr_dfr0058_value = 0

def _dfr_dfr0058_update(pin):
    global _dfr_dfr0058_raw, _dfr_dfr0058_v, _dfr_dfr0058_value
    _dfr_dfr0058_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0058_v = _dfr_dfr0058_raw * 3.3 / 4096.0
    _dfr_dfr0058_value = round(_dfr_dfr0058_v, 2)

_dfr_dfr0022_raw = 0
_dfr_dfr0022_v = 0.0
_dfr_dfr0022_value = 0

def _dfr_dfr0022_update(pin):
    global _dfr_dfr0022_raw, _dfr_dfr0022_v, _dfr_dfr0022_value
    _dfr_dfr0022_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0022_v = _dfr_dfr0022_raw * 3.3 / 4096.0
    _dfr_dfr0022_value = _dfr_dfr0022_raw

_dfr_dfr0076_raw = 0
_dfr_dfr0076_v = 0.0
_dfr_dfr0076_value = 0

def _dfr_dfr0076_update(pin):
    global _dfr_dfr0076_raw, _dfr_dfr0076_v, _dfr_dfr0076_value
    _dfr_dfr0076_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0076_v = _dfr_dfr0076_raw * 3.3 / 4096.0
    _dfr_dfr0076_value = _dfr_dfr0076_raw

_dfr_dfr0075_raw = 0
_dfr_dfr0075_v = 0.0
_dfr_dfr0075_value = 0

def _dfr_dfr0075_update(pin):
    global _dfr_dfr0075_raw, _dfr_dfr0075_v, _dfr_dfr0075_value
    _dfr_dfr0075_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_dfr0075_v = _dfr_dfr0075_raw * 3.3 / 4096.0
    _dfr_dfr0075_value = 0 if _dfr_dfr0075_raw < 2402 else (1 if _dfr_dfr0075_raw < 2602 else (2 if _dfr_dfr0075_raw < 2802 else (3 if _dfr_dfr0075_raw < 3202 else (4 if _dfr_dfr0075_raw < 3603 else -1))))

_dfr_sen0172_raw = 0
_dfr_sen0172_v = 0.0
_dfr_sen0172_value = 0

def _dfr_sen0172_update(pin):
    global _dfr_sen0172_raw, _dfr_sen0172_v, _dfr_sen0172_value
    _dfr_sen0172_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0172_v = _dfr_sen0172_raw * 3.3 / 4096.0
    _dfr_sen0172_value = _dfr_sen0172_raw

_dfr_sen0043_raw = 0
_dfr_sen0043_v = 0.0
_dfr_sen0043_value = 0

def _dfr_sen0043_update(pin):
    global _dfr_sen0043_raw, _dfr_sen0043_v, _dfr_sen0043_value
    _dfr_sen0043_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0043_v = _dfr_sen0043_raw * 3.3 / 4096.0
    _dfr_sen0043_value = _dfr_sen0043_raw

_dfr_sen0175_raw = 0
_dfr_sen0175_v = 0.0
_dfr_sen0175_value = 0

def _dfr_sen0175_update(pin):
    global _dfr_sen0175_raw, _dfr_sen0175_v, _dfr_sen0175_value
    _dfr_sen0175_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0175_v = _dfr_sen0175_raw * 3.3 / 4096.0
    _dfr_sen0175_value = round(max(0.0, min(15.0, (_dfr_sen0175_v - 0.99) * 15.0 / (2.8 - 0.99))), 2)

_dfr_sen0114_raw = 0
_dfr_sen0114_v = 0.0
_dfr_sen0114_value = 0

def _dfr_sen0114_update(pin):
    global _dfr_sen0114_raw, _dfr_sen0114_v, _dfr_sen0114_value
    _dfr_sen0114_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0114_v = _dfr_sen0114_raw * 3.3 / 4096.0
    _dfr_sen0114_value = _dfr_sen0114_raw

_dfr_sen0121_raw = 0
_dfr_sen0121_v = 0.0
_dfr_sen0121_value = 0

def _dfr_sen0121_update(pin):
    global _dfr_sen0121_raw, _dfr_sen0121_v, _dfr_sen0121_value
    _dfr_sen0121_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0121_v = _dfr_sen0121_raw * 3.3 / 4096.0
    _dfr_sen0121_value = _dfr_sen0121_raw

_dfr_sen0132_raw = 0
_dfr_sen0132_v = 0.0
_dfr_sen0132_value = 0

def _dfr_sen0132_update(pin):
    global _dfr_sen0132_raw, _dfr_sen0132_v, _dfr_sen0132_value
    _dfr_sen0132_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0132_v = _dfr_sen0132_raw * 3.3 / 4096.0
    _dfr_sen0132_value = _dfr_sen0132_raw

_dfr_sen0307_raw = 0
_dfr_sen0307_v = 0.0
_dfr_sen0307_value = 0

def _dfr_sen0307_update(pin):
    global _dfr_sen0307_raw, _dfr_sen0307_v, _dfr_sen0307_value
    _dfr_sen0307_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0307_v = _dfr_sen0307_raw * 3.3 / 4096.0
    _dfr_sen0307_value = round(_dfr_sen0307_raw * 520.0 / 4095.0, 1)

_dfr_sen0232_raw = 0
_dfr_sen0232_v = 0.0
_dfr_sen0232_value = 0

def _dfr_sen0232_update(pin):
    global _dfr_sen0232_raw, _dfr_sen0232_v, _dfr_sen0232_value
    _dfr_sen0232_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0232_v = _dfr_sen0232_raw * 3.3 / 4096.0
    _dfr_sen0232_value = round(_dfr_sen0232_v * 50.0, 1)

_dfr_dfr0027_state = 0

def _dfr_dfr0027_update(pin):
    global _dfr_dfr0027_state
    _dfr_dfr0027_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0028_state = 0

def _dfr_dfr0028_update(pin):
    global _dfr_dfr0028_state
    _dfr_dfr0028_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0029_state = 0

def _dfr_dfr0029_update(pin):
    global _dfr_dfr0029_state
    _dfr_dfr0029_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0030_state = 0

def _dfr_dfr0030_update(pin):
    global _dfr_dfr0030_state
    _dfr_dfr0030_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0033_state = 0

def _dfr_dfr0033_update(pin):
    global _dfr_dfr0033_state
    _dfr_dfr0033_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0423_state = 0

def _dfr_dfr0423_update(pin):
    global _dfr_dfr0423_state
    _dfr_dfr0423_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0018_state = 0

def _dfr_sen0018_update(pin):
    global _dfr_sen0018_state
    _dfr_sen0018_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0019_state = 0

def _dfr_sen0019_update(pin):
    global _dfr_sen0019_state
    _dfr_sen0019_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0042_state = 0

def _dfr_sen0042_update(pin):
    global _dfr_sen0042_state
    _dfr_sen0042_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0185_state = 0

def _dfr_sen0185_update(pin):
    global _dfr_sen0185_state
    _dfr_sen0185_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0192_state = 0

def _dfr_sen0192_update(pin):
    global _dfr_sen0192_state
    _dfr_sen0192_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0223_state = 0

def _dfr_sen0223_update(pin):
    global _dfr_sen0223_state
    _dfr_sen0223_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0239_state = 0

def _dfr_sen0239_update(pin):
    global _dfr_sen0239_state
    _dfr_sen0239_state = MPythonPin(pin, PinMode.IN).read_digital()

def _dfr_dfr0032_set(pin, state):
    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)

_dfr_sen0227_t = 0.0
_dfr_sen0227_rh = 0.0

def _dfr_sen0227_update(scl, sda):
    global _dfr_sen0227_t, _dfr_sen0227_rh
    bus = _dfr_i2c(scl, sda)
    bus.writeto(0x40, b'\xF3')
    sleep_ms(85)
    d = bus.readfrom(0x40, 3)
    raw_t = (d[0] << 8) | d[1]
    _dfr_sen0227_t = round(-46.85 + 175.72 * raw_t / 65536.0, 2)
    bus.writeto(0x40, b'\xF5')
    sleep_ms(30)
    d = bus.readfrom(0x40, 3)
    raw_h = (d[0] << 8) | d[1]
    _dfr_sen0227_rh = round(-6.0 + 125.0 * raw_h / 65536.0, 2)

_dfr_sen0330_t = 0.0
_dfr_sen0330_rh = 0.0

def _dfr_sen0330_update(scl, sda):
    global _dfr_sen0330_t, _dfr_sen0330_rh
    bus = _dfr_i2c(scl, sda)
    addr = 0x45
    try:
        bus.writeto(addr, b'\x24\x00')
    except OSError:
        addr = 0x44
        bus.writeto(addr, b'\x24\x00')
    sleep_ms(20)
    d = bus.readfrom(addr, 6)
    _dfr_sen0330_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)
    _dfr_sen0330_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)

_dfr_sen0331_t = 0.0
_dfr_sen0331_rh = 0.0

def _dfr_sen0331_update(scl, sda):
    global _dfr_sen0331_t, _dfr_sen0331_rh
    bus = _dfr_i2c(scl, sda)
    addr = 0x45
    try:
        bus.writeto(addr, b'\x24\x00')
    except OSError:
        addr = 0x44
        bus.writeto(addr, b'\x24\x00')
    sleep_ms(20)
    d = bus.readfrom(addr, 6)
    _dfr_sen0331_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)
    _dfr_sen0331_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)

_dfr_sen0332_t = 0.0
_dfr_sen0332_rh = 0.0

def _dfr_sen0332_update(scl, sda):
    global _dfr_sen0332_t, _dfr_sen0332_rh
    bus = _dfr_i2c(scl, sda)
    addr = 0x45
    try:
        bus.writeto(addr, b'\x24\x00')
    except OSError:
        addr = 0x44
        bus.writeto(addr, b'\x24\x00')
    sleep_ms(20)
    d = bus.readfrom(addr, 6)
    _dfr_sen0332_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)
    _dfr_sen0332_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)

_dfr_sen0333_t = 0.0
_dfr_sen0333_rh = 0.0

def _dfr_sen0333_update(scl, sda):
    global _dfr_sen0333_t, _dfr_sen0333_rh
    bus = _dfr_i2c(scl, sda)
    addr = 0x45
    try:
        bus.writeto(addr, b'\x24\x00')
    except OSError:
        addr = 0x44
        bus.writeto(addr, b'\x24\x00')
    sleep_ms(20)
    d = bus.readfrom(addr, 6)
    _dfr_sen0333_t = round(-45.0 + 175.0 * (((d[0] << 8) | d[1]) / 65535.0), 2)
    _dfr_sen0333_rh = round(100.0 * (((d[3] << 8) | d[4]) / 65535.0), 2)

_dfr_toy0054_t = 0.0
_dfr_toy0054_rh = 0.0

def _dfr_toy0054_update(scl, sda):
    global _dfr_toy0054_t, _dfr_toy0054_rh
    bus = _dfr_i2c(scl, sda)
    bus.writeto(0x40, b'\xE3')
    sleep_ms(85)
    d = bus.readfrom(0x40, 3)
    raw_t = (d[0] << 8) | d[1]
    _dfr_toy0054_t = round(-46.85 + 175.72 * raw_t / 65536.0, 2)
    bus.writeto(0x40, b'\xE5')
    sleep_ms(30)
    d = bus.readfrom(0x40, 3)
    raw_h = (d[0] << 8) | d[1]
    _dfr_toy0054_rh = round(-6.0 + 125.0 * raw_h / 65536.0, 2)

_dfr_sen0497_t = 0.0
_dfr_sen0497_rh = 0.0

def _dfr_sen0497_update(scl, sda):
    global _dfr_sen0497_t, _dfr_sen0497_rh
    bus = _dfr_i2c(scl, sda)
    bus.writeto(0x38, b'\xAC\x33\x00')
    sleep_ms(80)
    d = bus.readfrom(0x38, 7)
    if len(d) < 7:
        return
    raw_h = ((d[1] << 16) | (d[2] << 8) | d[3]) >> 4
    raw_t = ((d[3] & 0x0F) << 16) | (d[4] << 8) | d[5]
    _dfr_sen0497_rh = round(raw_h * 100.0 / 1048576.0, 2)
    _dfr_sen0497_t = round(raw_t * 200.0 / 1048576.0 - 50.0, 2)

_dfr_sen0097_lux = 0.0

def _dfr_sen0097_update(scl, sda):
    global _dfr_sen0097_lux
    bus = _dfr_i2c(scl, sda)
    bus.writeto(0x23, b'\x01')
    bus.writeto(0x23, b'\x10')
    sleep_ms(180)
    d = bus.readfrom(0x23, 2)
    _dfr_sen0097_lux = round(((d[0] << 8) | d[1]) / 1.2, 1)

_dfr_sen0206_obj = 0.0
_dfr_sen0206_amb = 0.0

def _dfr_sen0206_update(scl, sda):
    global _dfr_sen0206_obj, _dfr_sen0206_amb
    bus = _dfr_i2c(scl, sda)
    d = bus.readfrom_mem(0x5A, 0x07, 2)
    raw = d[0] | (d[1] << 8)
    _dfr_sen0206_amb = round(raw * 0.02 - 273.15, 2)
    d = bus.readfrom_mem(0x5A, 0x06, 2)
    raw = d[0] | (d[1] << 8)
    _dfr_sen0206_obj = round(raw * 0.02 - 273.15, 2)

_dfr_sen0212_c = 0
_dfr_sen0212_r = 0
_dfr_sen0212_g = 0
_dfr_sen0212_b = 0

def _dfr_sen0212_update(scl, sda):
    global _dfr_sen0212_c, _dfr_sen0212_r, _dfr_sen0212_g, _dfr_sen0212_b
    bus = _dfr_i2c(scl, sda)
    bus.writeto_mem(0x29, 0x01, b'\xEB')
    bus.writeto_mem(0x29, 0x0F, b'\x01')
    bus.writeto_mem(0x29, 0x00, b'\x01')
    sleep_ms(3)
    bus.writeto_mem(0x29, 0x00, b'\x03')
    sleep_ms(60)
    d = bus.readfrom_mem(0x29, 0x14, 8)
    _dfr_sen0212_c = d[0] | (d[1] << 8)
    _dfr_sen0212_r = d[2] | (d[3] << 8)
    _dfr_sen0212_g = d[4] | (d[5] << 8)
    _dfr_sen0212_b = d[6] | (d[7] << 8)

_dfr_sen0291_v = 0.0
_dfr_sen0291_ma = 0.0
_dfr_sen0291_mw = 0.0
_dfr_sen0291_addr = 0x45
_dfr_sen0291_key = None

def _dfr_sen0291_update(scl, sda):
    global _dfr_sen0291_v, _dfr_sen0291_ma, _dfr_sen0291_mw, _dfr_sen0291_addr, _dfr_sen0291_key
    bus = _dfr_i2c(scl, sda)
    key = (scl, sda)
    if _dfr_sen0291_key != key:
        found = None
        for a in (0x45, 0x44, 0x41, 0x40):
            try:
                bus.writeto_mem(a, 0x00, b'\x39\x9F')
                found = a
                break
            except OSError:
                pass
        if found is None:
            raise OSError('INA219 not found')
        _dfr_sen0291_addr = found
        _dfr_sen0291_key = key
    d = bus.readfrom_mem(_dfr_sen0291_addr, 0x01, 4)
    shunt = (d[0] << 8) | d[1]
    if shunt > 32767:
        shunt -= 65536
    raw_bus = (d[2] << 8) | d[3]
    bus_v = (raw_bus >> 3) * 0.004
    current_ma = shunt * 0.1
    _dfr_sen0291_v = round(bus_v, 3)
    _dfr_sen0291_ma = round(current_ma, 2)
    _dfr_sen0291_mw = round(bus_v * current_ma, 2)

_dfr_sen0032_x = 0.0
_dfr_sen0032_y = 0.0
_dfr_sen0032_z = 0.0

def _dfr_sen0032_update(scl, sda):
    global _dfr_sen0032_x, _dfr_sen0032_y, _dfr_sen0032_z
    bus = _dfr_i2c(scl, sda)
    bus.writeto_mem(0x53, 0x2D, b'\x08')
    d = bus.readfrom_mem(0x53, 0x32, 6)
    vals = []
    for i in (0, 2, 4):
        v = d[i] | (d[i + 1] << 8)
        if v > 32767:
            v -= 65536
        vals.append(v)
    _dfr_sen0032_x = round(vals[0] * 0.00390625, 3)
    _dfr_sen0032_y = round(vals[1] * 0.00390625, 3)
    _dfr_sen0032_z = round(vals[2] * 0.00390625, 3)

_dfr_sen0224_x = 0.0
_dfr_sen0224_y = 0.0
_dfr_sen0224_z = 0.0
_dfr_sen0224_addr = 0x18
_dfr_sen0224_key = None

def _dfr_sen0224_update(scl, sda):
    global _dfr_sen0224_x, _dfr_sen0224_y, _dfr_sen0224_z, _dfr_sen0224_addr, _dfr_sen0224_key
    bus = _dfr_i2c(scl, sda)
    key = (scl, sda)
    if _dfr_sen0224_key != key:
        found = None
        for a in (0x18, 0x19):
            try:
                bus.writeto_mem(a, 0x20, b'\x57')
                found = a
                break
            except OSError:
                pass
        if found is None:
            raise OSError('LIS2DH not found')
        bus.writeto_mem(found, 0x23, b'\x80')
        _dfr_sen0224_addr = found
        _dfr_sen0224_key = key
        sleep_ms(20)
    d = bus.readfrom_mem(_dfr_sen0224_addr, 0x28 | 0x80, 6)
    vals = []
    for i in (0, 2, 4):
        v = d[i] | (d[i + 1] << 8)
        if v > 32767:
            v -= 65536
        vals.append(v)
    _dfr_sen0224_x = round(vals[0] * 0.001, 3)
    _dfr_sen0224_y = round(vals[1] * 0.001, 3)
    _dfr_sen0224_z = round(vals[2] * 0.001, 3)

_dfr_sen0374_h = 0.0
_dfr_sen0374_r = 0.0
_dfr_sen0374_p = 0.0
_dfr_sen0374_t = 0
_dfr_sen0374_addr = 0x28
_dfr_sen0374_key = None

def _dfr_sen0374_s16(lo, hi):
    v = lo | (hi << 8)
    return v - 65536 if v > 32767 else v

def _dfr_sen0374_update(scl, sda):
    global _dfr_sen0374_h, _dfr_sen0374_r, _dfr_sen0374_p, _dfr_sen0374_t, _dfr_sen0374_addr, _dfr_sen0374_key
    bus = _dfr_i2c(scl, sda)
    key = (scl, sda)
    if _dfr_sen0374_key != key:
        found = None
        for a in (0x28, 0x29):
            try:
                bus.readfrom_mem(a, 0x00, 1)
                found = a
                break
            except OSError:
                pass
        if found is None:
            raise OSError('BNO055 not found')
        bus.writeto_mem(found, 0x3D, b'\x0C')
        _dfr_sen0374_addr = found
        _dfr_sen0374_key = key
        sleep_ms(30)
    e = bus.readfrom_mem(_dfr_sen0374_addr, 0x1A, 6)
    _dfr_sen0374_h = round(_dfr_sen0374_s16(e[0], e[1]) / 16.0, 2)
    _dfr_sen0374_r = round(_dfr_sen0374_s16(e[2], e[3]) / 16.0, 2)
    _dfr_sen0374_p = round(_dfr_sen0374_s16(e[4], e[5]) / 16.0, 2)
    t = bus.readfrom_mem(_dfr_sen0374_addr, 0x34, 1)[0]
    _dfr_sen0374_t = t - 256 if t > 127 else t

from machine import UART

_dfr_uart_ports = {}

def _dfr_uart(tx, rx, baud):
    key = (tx, rx, baud)
    if key not in _dfr_uart_ports:
        _dfr_uart_ports[key] = UART(1, baudrate=baud, tx=Pin(tx), rx=Pin(rx), timeout=200)
    return _dfr_uart_ports[key]

_dfr_sen0311_distance = 0
_dfr_sen0311_valid = 0

def _dfr_sen0311_update(tx, rx):
    global _dfr_sen0311_distance, _dfr_sen0311_valid
    u = _dfr_uart(tx, rx, 9600)
    d = u.read(8)
    _dfr_sen0311_valid = 0
    if d is None:
        return
    for i in range(len(d) - 3):
        if d[i] == 0xFF and ((0xFF + d[i + 1] + d[i + 2]) & 0xFF) == d[i + 3]:
            _dfr_sen0311_distance = (d[i + 1] << 8) | d[i + 2]
            _dfr_sen0311_valid = 1
            break

_dfr_sen0312_distance = 0
_dfr_sen0312_valid = 0

def _dfr_sen0312_update(tx, rx):
    global _dfr_sen0312_distance, _dfr_sen0312_valid
    u = _dfr_uart(tx, rx, 9600)
    d = u.read(8)
    _dfr_sen0312_valid = 0
    if d is None:
        return
    for i in range(len(d) - 3):
        if d[i] == 0xFF and ((0xFF + d[i + 1] + d[i + 2]) & 0xFF) == d[i + 3]:
            _dfr_sen0312_distance = (d[i + 1] << 8) | d[i + 2]
            _dfr_sen0312_valid = 1
            break

_dfr_sen0313_distance = 0
_dfr_sen0313_valid = 0

def _dfr_sen0313_update(tx, rx):
    global _dfr_sen0313_distance, _dfr_sen0313_valid
    u = _dfr_uart(tx, rx, 9600)
    d = u.read(8)
    _dfr_sen0313_valid = 0
    if d is None:
        return
    for i in range(len(d) - 3):
        if d[i] == 0xFF and ((0xFF + d[i + 1] + d[i + 2]) & 0xFF) == d[i + 3]:
            _dfr_sen0313_distance = (d[i + 1] << 8) | d[i + 2]
            _dfr_sen0313_valid = 1
            break

_dfr_sen0153_distance = 0
_dfr_sen0153_valid = 0

def _dfr_sen0153_update(tx, rx):
    global _dfr_sen0153_distance, _dfr_sen0153_valid
    u = _dfr_uart(tx, rx, 19200)
    u.write(b'\x55\xAA\x11\x00\x02\x12')
    d = u.read(8)
    _dfr_sen0153_valid = 0
    if d is None:
        return
    for i in range(len(d) - 7):
        if d[i] == 0x55 and d[i + 1] == 0xAA and d[i + 3] == 0x02 and d[i + 4] == 0x02 and ((sum(d[i:i + 7]) & 0xFF) == d[i + 7]):
            _dfr_sen0153_distance = (d[i + 5] << 8) | d[i + 6]
            _dfr_sen0153_valid = 1
            break

_dfr_sen0150_distance = 0
_dfr_sen0150_valid = 0

def _dfr_sen0150_update(tx, rx):
    global _dfr_sen0150_distance, _dfr_sen0150_valid
    u = _dfr_uart(tx, rx, 19200)
    u.write(b'\x55\xAA\x11\x00\x02\x12')
    d = u.read(8)
    _dfr_sen0150_valid = 0
    if d is None:
        return
    for i in range(len(d) - 7):
        if d[i] == 0x55 and d[i + 1] == 0xAA and d[i + 3] == 0x02 and d[i + 4] == 0x02 and ((sum(d[i:i + 7]) & 0xFF) == d[i + 7]):
            _dfr_sen0150_distance = (d[i + 5] << 8) | d[i + 6]
            _dfr_sen0150_valid = 1
            break

_dfr_sen0243_distance = 0
_dfr_sen0243_valid = 0

def _dfr_sen0243_update(tx, rx):
    global _dfr_sen0243_distance, _dfr_sen0243_valid
    u = _dfr_uart(tx, rx, 19200)
    u.write(b'\x55\xAA\x11\x00\x02\x12')
    d = u.read(8)
    _dfr_sen0243_valid = 0
    if d is None:
        return
    for i in range(len(d) - 7):
        if d[i] == 0x55 and d[i + 1] == 0xAA and d[i + 3] == 0x02 and d[i + 4] == 0x02 and ((sum(d[i:i + 7]) & 0xFF) == d[i + 7]):
            _dfr_sen0243_distance = (d[i + 5] << 8) | d[i + 6]
            _dfr_sen0243_valid = 1
            break

_dfr_sen0259_distance = 0
_dfr_sen0259_strength = 0
_dfr_sen0259_valid = 0

def _dfr_sen0259_update(tx, rx):
    global _dfr_sen0259_distance, _dfr_sen0259_strength, _dfr_sen0259_valid
    u = _dfr_uart(tx, rx, 115200)
    d = u.read(18)
    _dfr_sen0259_valid = 0
    if d is None:
        return
    for i in range(len(d) - 8):
        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):
            _dfr_sen0259_distance = d[i + 2] | (d[i + 3] << 8)
            _dfr_sen0259_strength = d[i + 4] | (d[i + 5] << 8)
            _dfr_sen0259_valid = 1
            break

_dfr_sen0309_distance = 0
_dfr_sen0309_strength = 0
_dfr_sen0309_valid = 0

def _dfr_sen0309_update(tx, rx):
    global _dfr_sen0309_distance, _dfr_sen0309_strength, _dfr_sen0309_valid
    u = _dfr_uart(tx, rx, 115200)
    d = u.read(18)
    _dfr_sen0309_valid = 0
    if d is None:
        return
    for i in range(len(d) - 8):
        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):
            _dfr_sen0309_distance = d[i + 2] | (d[i + 3] << 8)
            _dfr_sen0309_strength = d[i + 4] | (d[i + 5] << 8)
            _dfr_sen0309_valid = 1
            break

_dfr_sen0177_pm1 = 0
_dfr_sen0177_pm25 = 0
_dfr_sen0177_pm10 = 0
_dfr_sen0177_valid = 0

def _dfr_sen0177_update(tx, rx):
    global _dfr_sen0177_pm1, _dfr_sen0177_pm25, _dfr_sen0177_pm10, _dfr_sen0177_valid
    u = _dfr_uart(tx, rx, 9600)
    d = u.read(32)
    _dfr_sen0177_valid = 0
    if d is None or len(d) < 32:
        return
    for i in range(len(d) - 31):
        if d[i] == 0x42 and d[i + 1] == 0x4D:
            f = d[i:i + 32]
            if (sum(f[:30]) & 0xFFFF) == ((f[30] << 8) | f[31]):
                _dfr_sen0177_pm1 = (f[4] << 8) | f[5]
                _dfr_sen0177_pm25 = (f[6] << 8) | f[7]
                _dfr_sen0177_pm10 = (f[8] << 8) | f[9]
                _dfr_sen0177_valid = 1
                break

_dfr_sen0220_co2 = 0
_dfr_sen0220_valid = 0

def _dfr_sen0220_update(tx, rx):
    global _dfr_sen0220_co2, _dfr_sen0220_valid
    u = _dfr_uart(tx, rx, 9600)
    u.write(b'\xFF\x01\x86\x00\x00\x00\x00\x00\x79')
    sleep_ms(450)
    d = u.read(9)
    _dfr_sen0220_valid = 0
    if d is None or len(d) < 4:
        return
    _dfr_sen0220_co2 = (d[2] << 8) | d[3]
    _dfr_sen0220_valid = 1

_dfr_sen0013_raw = 0
_dfr_sen0013_v = 0.0
_dfr_sen0013_value = 0

def _dfr_sen0013_update(pin):
    global _dfr_sen0013_raw, _dfr_sen0013_v, _dfr_sen0013_value
    _dfr_sen0013_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0013_v = _dfr_sen0013_raw * 3.3 / 4096.0
    _dfr_sen0013_value = round(max(20.0, min(150.0, 65.0 * (max(_dfr_sen0013_v, 0.1) ** -1.10))), 1)

_dfr_sen0014_raw = 0
_dfr_sen0014_v = 0.0
_dfr_sen0014_value = 0

def _dfr_sen0014_update(pin):
    global _dfr_sen0014_raw, _dfr_sen0014_v, _dfr_sen0014_value
    _dfr_sen0014_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0014_v = _dfr_sen0014_raw * 3.3 / 4096.0
    _dfr_sen0014_value = round(max(10.0, min(80.0, ((67870.0 / (max(_dfr_sen0014_raw * 1023.0 / 4095.0 - 3.0, 0.1))) - 40.0) / 10.0)), 1)

_dfr_sen0143_raw = 0
_dfr_sen0143_v = 0.0
_dfr_sen0143_value = 0

def _dfr_sen0143_update(pin):
    global _dfr_sen0143_raw, _dfr_sen0143_v, _dfr_sen0143_value
    _dfr_sen0143_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0143_v = _dfr_sen0143_raw * 3.3 / 4096.0
    _dfr_sen0143_value = round(max(4.0, min(30.0, 2076.0 / (max(_dfr_sen0143_raw * 1023.0 / 4095.0 - 11.0, 0.1)))), 1)

_dfr_sen0085_raw = 0
_dfr_sen0085_v = 0.0
_dfr_sen0085_value = 0

def _dfr_sen0085_update(pin):
    global _dfr_sen0085_raw, _dfr_sen0085_v, _dfr_sen0085_value
    _dfr_sen0085_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0085_v = _dfr_sen0085_raw * 3.3 / 4096.0
    _dfr_sen0085_value = round(max(100.0, min(550.0, 28250.0 / (max(_dfr_sen0085_raw * 1023.0 / 4095.0 - 229.5, 0.1)))), 1)

_dfr_sen0165_raw = 0
_dfr_sen0165_v = 0.0
_dfr_sen0165_value = 0

def _dfr_sen0165_update(pin):
    global _dfr_sen0165_raw, _dfr_sen0165_v, _dfr_sen0165_value
    _dfr_sen0165_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0165_v = _dfr_sen0165_raw * 3.3 / 4096.0
    _dfr_sen0165_value = round(2000.0 - (_dfr_sen0165_raw * 1023.0 / 4095.0) * 5000.0 / 1024.0, 1)

_dfr_sen0169_raw = 0
_dfr_sen0169_v = 0.0
_dfr_sen0169_value = 0

def _dfr_sen0169_update(pin):
    global _dfr_sen0169_raw, _dfr_sen0169_v, _dfr_sen0169_value
    _dfr_sen0169_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0169_v = _dfr_sen0169_raw * 3.3 / 4096.0
    _dfr_sen0169_value = round(max(0.0, min(14.0, 3.5 * _dfr_sen0169_v)), 2)

_dfr_sen0244_raw = 0
_dfr_sen0244_v = 0.0
_dfr_sen0244_value = 0

def _dfr_sen0244_update(pin):
    global _dfr_sen0244_raw, _dfr_sen0244_v, _dfr_sen0244_value
    _dfr_sen0244_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0244_v = _dfr_sen0244_raw * 3.3 / 4096.0
    _dfr_sen0244_value = round(max(0.0, (133.42 * (_dfr_sen0244_v ** 3) - 255.86 * (_dfr_sen0244_v ** 2) + 857.39 * _dfr_sen0244_v) * 0.5), 1)

_dfr_dfr0061_x = 0
_dfr_dfr0061_y = 0
_dfr_dfr0061_z = 0

def _dfr_dfr0061_update(px, py, pz):
    global _dfr_dfr0061_x, _dfr_dfr0061_y, _dfr_dfr0061_z
    _dfr_dfr0061_x = MPythonPin(px, PinMode.ANALOG).read_analog()
    _dfr_dfr0061_y = MPythonPin(py, PinMode.ANALOG).read_analog()
    _dfr_dfr0061_z = MPythonPin(pz, PinMode.IN).read_digital()

def _dfr_dfr0332_set(pin, duty):
    MPythonPin(pin, PinMode.PWM).write_analog(duty)

def _dfr_dfr0144_set(pin, state):
    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)

_dfr_sen0236_t = 0.0
_dfr_sen0236_rh = 0.0
_dfr_sen0236_p = 0.0
_dfr_sen0236_addr = None

def _dfr_sen0236_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_sen0236_update(scl, sda):
    global _dfr_sen0236_t, _dfr_sen0236_rh, _dfr_sen0236_p, _dfr_sen0236_addr
    bus = _dfr_i2c(scl, sda)
    if _dfr_sen0236_addr is None:
        addr = None
        for a in (0x76, 0x77):
            try:
                if bus.readfrom_mem(a, 0xD0, 1)[0] == 0x60:
                    addr = a
                    break
            except OSError:
                pass
        if addr is None:
            raise OSError('BME280 not found')
        _dfr_sen0236_addr = addr
        bus.writeto_mem(addr, 0xF2, b'\x01')
        bus.writeto_mem(addr, 0xF5, b'\xA0')
        bus.writeto_mem(addr, 0xF4, b'\x27')
        sleep_ms(10)
    c = bus.readfrom_mem(_dfr_sen0236_addr, 0x88, 26)
    e = bus.readfrom_mem(_dfr_sen0236_addr, 0xE1, 7)
    T1 = c[0] | (c[1] << 8)
    s16 = _dfr_sen0236_s16
    T2 = s16(c[2] | (c[3] << 8))
    T3 = s16(c[4] | (c[5] << 8))
    P1 = c[6] | (c[7] << 8)
    P2 = s16(c[8] | (c[9] << 8))
    P3 = s16(c[10] | (c[11] << 8))
    P4 = s16(c[12] | (c[13] << 8))
    P5 = s16(c[14] | (c[15] << 8))
    P6 = s16(c[16] | (c[17] << 8))
    P7 = s16(c[18] | (c[19] << 8))
    P8 = s16(c[20] | (c[21] << 8))
    P9 = s16(c[22] | (c[23] << 8))
    H1 = c[25]
    H2 = e[0] | (e[1] << 8)
    H3 = e[2]
    H4 = (e[3] << 4) | (e[4] & 0x0F)
    H5 = (e[5] << 4) | ((e[4] >> 4) & 0x0F)
    H6 = e[6]
    d = bus.readfrom_mem(_dfr_sen0236_addr, 0xF7, 8)
    adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)
    adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)
    adc_h = (d[6] << 8) | d[7]
    v1 = (adc_t / 16384.0 - T1 / 1024.0) * T2
    v2 = ((adc_t / 131072.0 - T1 / 8192.0) ** 2) * T3
    t_fine = v1 + v2
    _dfr_sen0236_t = round(t_fine / 5120.0, 2)
    v1 = t_fine / 2.0 - 64000.0
    v2 = v1 * v1 * P6 / 32768.0
    v2 = v2 + v1 * P5 * 2.0
    v2 = v2 / 4.0 + P4 * 65536.0
    v1 = (P3 * v1 * v1 / 524288.0 + P2 * v1) / 524288.0
    v1 = (1.0 + v1 / 32768.0) * P1
    p = 1048576.0 - adc_p
    p = (p - v2 / 4096.0) * 6250.0 / v1 if v1 != 0 else 0.0
    if p != 0.0:
        v1 = P9 * p * p / 2147483648.0
        v2 = p * P8 / 32768.0
        p = (p + (v1 + v2 + P7) / 16.0) / 100.0
    _dfr_sen0236_p = round(p, 2)
    h = t_fine - 76800.0
    h = (adc_h - (H4 * 64.0 + H5 / 16384.0 * h)) * (H2 / 65536.0 * (1.0 + H6 / 67108864.0 * h * (1.0 + H3 / 67108864.0 * h)))
    h = h * (1.0 - H1 * h / 524288.0)
    if h > 100.0:
        h = 100.0
    elif h < 0.0:
        h = 0.0
    _dfr_sen0236_rh = round(h, 2)

_dfr_sen0372_t = 0.0
_dfr_sen0372_p = 0.0
_dfr_sen0372_addr = None

def _dfr_sen0372_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_sen0372_update(scl, sda):
    global _dfr_sen0372_t, _dfr_sen0372_p, _dfr_sen0372_addr
    bus = _dfr_i2c(scl, sda)
    if _dfr_sen0372_addr is None:
        addr = None
        for a in (0x76, 0x77):
            try:
                bus.writeto_mem(a, 0xF5, b'\xA0')
                addr = a
                break
            except OSError:
                pass
        if addr is None:
            raise OSError('BMP280 not found')
        _dfr_sen0372_addr = addr
        bus.writeto_mem(addr, 0xF4, b'\x27')
        sleep_ms(10)
    c = bus.readfrom_mem(_dfr_sen0372_addr, 0x88, 24)
    T1 = c[0] | (c[1] << 8)
    s16 = _dfr_sen0372_s16
    T2 = s16(c[2] | (c[3] << 8))
    T3 = s16(c[4] | (c[5] << 8))
    P1 = c[6] | (c[7] << 8)
    P2 = s16(c[8] | (c[9] << 8))
    P3 = s16(c[10] | (c[11] << 8))
    P4 = s16(c[12] | (c[13] << 8))
    P5 = s16(c[14] | (c[15] << 8))
    P6 = s16(c[16] | (c[17] << 8))
    P7 = s16(c[18] | (c[19] << 8))
    P8 = s16(c[20] | (c[21] << 8))
    P9 = s16(c[22] | (c[23] << 8))
    d = bus.readfrom_mem(_dfr_sen0372_addr, 0xF7, 6)
    adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)
    adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)
    v1 = (adc_t / 16384.0 - T1 / 1024.0) * T2
    v2 = (adc_t / 131072.0 - T1 / 8192.0) ** 2 * T3
    t_fine = int(v1 + v2)
    _dfr_sen0372_t = round((v1 + v2) / 5120.0, 2)
    v1 = t_fine / 2.0 - 64000.0
    v2 = v1 * v1 * P6 / 32768.0
    v2 = v2 + v1 * P5 * 2.0
    v2 = v2 / 4.0 + P4 * 65536.0
    v1 = (P3 * v1 * v1 / 524288.0 + P2 * v1) / 524288.0
    v1 = (1.0 + v1 / 32768.0) * P1
    p = 1048576.0 - adc_p
    p = (p - v2 / 4096.0) * 6250.0 / v1 if v1 != 0 else 0.0
    if p != 0.0:
        v1 = P9 * p * p / 2147483648.0
        v2 = p * P8 / 32768.0
        p = (p + (v1 + v2 + P7) / 16.0) / 100.0
    _dfr_sen0372_p = round(p, 2)

_dfr_toy0058_t = 0.0
_dfr_toy0058_p = 0.0
_dfr_toy0058_cal = None

def _dfr_toy0058_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_toy0058_update(scl, sda):
    global _dfr_toy0058_t, _dfr_toy0058_p, _dfr_toy0058_cal
    bus = _dfr_i2c(scl, sda)
    addr = 0x77
    if _dfr_toy0058_cal is None:
        c = bus.readfrom_mem(addr, 0xAA, 22)
        s16 = _dfr_toy0058_s16
        _dfr_toy0058_cal = (s16((c[0] << 8) | c[1]), s16((c[2] << 8) | c[3]), s16((c[4] << 8) | c[5]),
            (c[6] << 8) | c[7], (c[8] << 8) | c[9], (c[10] << 8) | c[11],
            s16((c[12] << 8) | c[13]), s16((c[14] << 8) | c[15]),
            s16((c[16] << 8) | c[17]), s16((c[18] << 8) | c[19]), s16((c[20] << 8) | c[21]))
    AC1, AC2, AC3, AC4, AC5, AC6, B1, B2, MB, MC, MD = _dfr_toy0058_cal
    bus.writeto_mem(addr, 0xF4, b'\x2E')
    sleep_ms(5)
    d = bus.readfrom_mem(addr, 0xF6, 2)
    ut = (d[0] << 8) | d[1]
    bus.writeto_mem(addr, 0xF4, b'\x34')
    sleep_ms(5)
    d = bus.readfrom_mem(addr, 0xF6, 3)
    up = ((d[0] << 16) | (d[1] << 8) | d[2]) >> 8
    x1 = (ut - AC6) * AC5 / 32768.0
    x2 = MC * 2048.0 / (x1 + MD) if (x1 + MD) != 0 else 0.0
    b5 = x1 + x2
    _dfr_toy0058_t = round((b5 + 8.0) / 160.0, 2)
    b6 = b5 - 4000.0
    x1 = (B2 * (b6 * b6 / 4096.0)) / 2048.0
    x2 = (AC2 * b6) / 2048.0
    x3 = x1 + x2
    b3 = ((AC1 * 4 + x3) + 2.0) / 4.0
    x1 = (AC3 * b6) / 8192.0
    x2 = (B1 * (b6 * b6 / 4096.0)) / 65536.0
    x3 = (x1 + x2 + 2.0) / 4.0
    b4 = (AC4 * (x3 + 32768.0)) / 32768.0
    b7 = (up - b3) * 50000.0
    p = (b7 * 2.0) / b4 if b4 != 0 else 0.0
    x1 = (p / 256.0) ** 2 * 3038.0 / 65536.0
    x2 = (-7357.0 * p) / 65536.0
    p = p + (x1 + x2 + 3791.0) / 16.0
    _dfr_toy0058_p = round(p / 100.0, 2)

_dfr_toy0045_t = 0.0

def _dfr_toy0045_update(scl, sda):
    global _dfr_toy0045_t
    bus = _dfr_i2c(scl, sda)
    addr = None
    for a in range(0x48, 0x50):
        try:
            bus.writeto_mem(a, 0x01, b'\x60')
            addr = a
            break
        except OSError:
            pass
    if addr is None:
        raise OSError('TMP100 not found')
    sleep_ms(30)
    d = bus.readfrom_mem(addr, 0x00, 2)
    raw = ((d[0] << 8) | d[1]) >> 4
    if raw > 2047:
        raw -= 4096
    _dfr_toy0045_t = round(raw * 0.0625, 2)

_dfr_sen0251_t = 0.0
_dfr_sen0251_p = 0.0
_dfr_sen0251_cal = None

def _dfr_sen0251_s8(v):
    return v - 256 if v > 127 else v

def _dfr_sen0251_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_sen0251_update(scl, sda):
    global _dfr_sen0251_t, _dfr_sen0251_p, _dfr_sen0251_cal
    bus = _dfr_i2c(scl, sda)
    if _dfr_sen0251_cal is None:
        addr = 0x76
        if bus.readfrom_mem(0x76, 0x00, 1)[0] != 0x50:
            addr = 0x77
            if bus.readfrom_mem(0x77, 0x00, 1)[0] != 0x50:
                raise OSError('BMP388 not found')
        c = bus.readfrom_mem(addr, 0x31, 21)
        s8 = _dfr_sen0251_s8
        s16 = _dfr_sen0251_s16
        _dfr_sen0251_cal = (addr, c[0] | (c[1] << 8), c[2] | (c[3] << 8), s8(c[4]),
            s16(c[5] | (c[6] << 8)), s16(c[7] | (c[8] << 8)), s8(c[9]), s8(c[10]),
            c[11] | (c[12] << 8), c[13] | (c[14] << 8), s8(c[15]), s8(c[16]),
            s16(c[17] | (c[18] << 8)), s8(c[19]), s8(c[20]))
        bus.writeto_mem(addr, 0x1B, b'\x13')
        sleep_ms(10)
    addr, t1, t2, t3, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11 = _dfr_sen0251_cal
    bus.writeto_mem(addr, 0x1B, b'\x13')
    sleep_ms(10)
    d = bus.readfrom_mem(addr, 0x04, 6)
    up = d[0] | (d[1] << 8) | (d[2] << 16)
    ut = d[3] | (d[4] << 8) | (d[5] << 16)
    q1 = ut - (256 * t1)
    q2 = t2 * q1
    q3 = q1 * q1
    q4 = q3 * t3
    q5 = q2 * 262144 + q4
    t_lin = q5 // 4294967296
    _dfr_sen0251_t = round(((t_lin * 25) // 16384) / 100.0, 2)
    q1 = t_lin * t_lin
    q2 = q1 // 64
    q3 = (q2 * t_lin) // 256
    q4 = (p8 * q3) // 32
    q5 = (p7 * q1) * 16
    q6 = (p6 * t_lin) * 4194304
    offset = (p5 * 140737488355328) + q4 + q5 + q6
    q2 = (p4 * q3) // 32
    q4 = (p3 * q1) * 4
    q5 = (p2 - 16384) * t_lin * 2097152
    sens = ((p1 - 16384) * 70368744177664) + q2 + q4 + q5
    q1 = (sens // 16777216) * up
    q2 = p10 * t_lin
    q3 = q2 + (65536 * p9)
    q4 = (q3 * up) // 8192
    q5 = (up * (q4 // 10)) // 512
    q5 = q5 * 10
    q6 = up * up
    q2 = (p11 * q6) // 65536
    q3 = (q2 * up) // 128
    q4 = (offset // 4) + q1 + q5 + q3
    comp_press = (q4 * 25) // 1099511627776
    _dfr_sen0251_p = round(comp_press / 10000.0, 2)

_dfr_sen0371_t = 0.0
_dfr_sen0371_p = 0.0
_dfr_sen0371_cal = None

def _dfr_sen0371_s8(v):
    return v - 256 if v > 127 else v

def _dfr_sen0371_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_sen0371_update(scl, sda):
    global _dfr_sen0371_t, _dfr_sen0371_p, _dfr_sen0371_cal
    bus = _dfr_i2c(scl, sda)
    if _dfr_sen0371_cal is None:
        addr = 0x76
        if bus.readfrom_mem(0x76, 0x00, 1)[0] != 0x50:
            addr = 0x77
            if bus.readfrom_mem(0x77, 0x00, 1)[0] != 0x50:
                raise OSError('BMP388 not found')
        c = bus.readfrom_mem(addr, 0x31, 21)
        s8 = _dfr_sen0371_s8
        s16 = _dfr_sen0371_s16
        _dfr_sen0371_cal = (addr, c[0] | (c[1] << 8), c[2] | (c[3] << 8), s8(c[4]),
            s16(c[5] | (c[6] << 8)), s16(c[7] | (c[8] << 8)), s8(c[9]), s8(c[10]),
            c[11] | (c[12] << 8), c[13] | (c[14] << 8), s8(c[15]), s8(c[16]),
            s16(c[17] | (c[18] << 8)), s8(c[19]), s8(c[20]))
        bus.writeto_mem(addr, 0x1B, b'\x13')
        sleep_ms(10)
    addr, t1, t2, t3, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11 = _dfr_sen0371_cal
    bus.writeto_mem(addr, 0x1B, b'\x13')
    sleep_ms(10)
    d = bus.readfrom_mem(addr, 0x04, 6)
    up = d[0] | (d[1] << 8) | (d[2] << 16)
    ut = d[3] | (d[4] << 8) | (d[5] << 16)
    q1 = ut - (256 * t1)
    q2 = t2 * q1
    q3 = q1 * q1
    q4 = q3 * t3
    q5 = q2 * 262144 + q4
    t_lin = q5 // 4294967296
    _dfr_sen0371_t = round(((t_lin * 25) // 16384) / 100.0, 2)
    q1 = t_lin * t_lin
    q2 = q1 // 64
    q3 = (q2 * t_lin) // 256
    q4 = (p8 * q3) // 32
    q5 = (p7 * q1) * 16
    q6 = (p6 * t_lin) * 4194304
    offset = (p5 * 140737488355328) + q4 + q5 + q6
    q2 = (p4 * q3) // 32
    q4 = (p3 * q1) * 4
    q5 = (p2 - 16384) * t_lin * 2097152
    sens = ((p1 - 16384) * 70368744177664) + q2 + q4 + q5
    q1 = (sens // 16777216) * up
    q2 = p10 * t_lin
    q3 = q2 + (65536 * p9)
    q4 = (q3 * up) // 8192
    q5 = (up * (q4 // 10)) // 512
    q5 = q5 * 10
    q6 = up * up
    q2 = (p11 * q6) // 65536
    q3 = (q2 * up) // 128
    q4 = (offset // 4) + q1 + q5 + q3
    comp_press = (q4 * 25) // 1099511627776
    _dfr_sen0371_p = round(comp_press / 10000.0, 2)

_dfr_sen0250_ax = 0.0
_dfr_sen0250_ay = 0.0
_dfr_sen0250_az = 0.0
_dfr_sen0250_gx = 0.0
_dfr_sen0250_gy = 0.0
_dfr_sen0250_gz = 0.0
_dfr_sen0250_addr = None

def _dfr_sen0250_s16(v):
    return v - 65536 if v > 32767 else v

def _dfr_sen0250_update(scl, sda):
    global _dfr_sen0250_ax, _dfr_sen0250_ay, _dfr_sen0250_az, _dfr_sen0250_gx, _dfr_sen0250_gy, _dfr_sen0250_gz, _dfr_sen0250_addr
    bus = _dfr_i2c(scl, sda)
    if _dfr_sen0250_addr is None:
        addr = None
        for a in (0x69, 0x68):
            try:
                if bus.readfrom_mem(a, 0x00, 1)[0] == 0xD1:
                    addr = a
                    break
            except OSError:
                pass
        if addr is None:
            raise OSError('BMI160 not found')
        bus.writeto_mem(addr, 0x7E, b'\xB6')
        sleep_ms(20)
        bus.writeto_mem(addr, 0x7E, b'\x11')
        bus.writeto_mem(addr, 0x7E, b'\x15')
        bus.writeto_mem(addr, 0x40, b'\x28')
        bus.writeto_mem(addr, 0x41, b'\x00')
        bus.writeto_mem(addr, 0x42, b'\x28')
        bus.writeto_mem(addr, 0x43, b'\x00')
        sleep_ms(20)
        _dfr_sen0250_addr = addr
    d = bus.readfrom_mem(_dfr_sen0250_addr, 0x0C, 12)
    s16 = _dfr_sen0250_s16
    gx = s16(d[0] | (d[1] << 8))
    gy = s16(d[2] | (d[3] << 8))
    gz = s16(d[4] | (d[5] << 8))
    ax = s16(d[6] | (d[7] << 8))
    ay = s16(d[8] | (d[9] << 8))
    az = s16(d[10] | (d[11] << 8))
    _dfr_sen0250_ax = round(ax / 16384.0, 3)
    _dfr_sen0250_ay = round(ay / 16384.0, 3)
    _dfr_sen0250_az = round(az / 16384.0, 3)
    _dfr_sen0250_gx = round(gx / 262.4, 2)
    _dfr_sen0250_gy = round(gy / 262.4, 2)
    _dfr_sen0250_gz = round(gz / 262.4, 2)

_dfr_sen0318_eco2 = 0
_dfr_sen0318_tvoc = 0
_dfr_sen0318_addr = None

def _dfr_sen0318_update(scl, sda):
    global _dfr_sen0318_eco2, _dfr_sen0318_tvoc, _dfr_sen0318_addr
    bus = _dfr_i2c(scl, sda)
    addr = None
    for a in (0x5A, 0x5B):
        try:
            if bus.readfrom_mem(a, 0x20, 1)[0] == 0x81:
                addr = a
                break
        except OSError:
            pass
    if addr is None:
        raise OSError('CCS811 not found')
    if _dfr_sen0318_addr != addr:
        st = bus.readfrom_mem(addr, 0x00, 1)[0]
        if (st & 0x10) and not (st & 0x08):
            bus.writeto(addr, b'\xF4')
        bus.writeto_mem(addr, 0x01, b'\x10')
        _dfr_sen0318_addr = addr
        sleep_ms(1100)
    d = bus.readfrom_mem(addr, 0x02, 8)
    _dfr_sen0318_eco2 = (d[0] << 8) | d[1]
    _dfr_sen0318_tvoc = (d[2] << 8) | d[3]

_dfr_sen0228_lux = 0.0
_dfr_sen0228_raw = 0
_dfr_sen0228_ready = False

def _dfr_sen0228_update(scl, sda):
    global _dfr_sen0228_lux, _dfr_sen0228_raw, _dfr_sen0228_ready
    bus = _dfr_i2c(scl, sda)
    if not _dfr_sen0228_ready:
        bus.writeto_mem(0x10, 0x00, b'\x00\x00')
        sleep_ms(120)
        _dfr_sen0228_ready = True
    d = bus.readfrom_mem(0x10, 0x04, 2)
    raw = d[0] | (d[1] << 8)
    _dfr_sen0228_raw = raw
    _dfr_sen0228_lux = round(raw * 0.0672, 2)

_dfr_sen0303_uva = 0.0
_dfr_sen0303_uvb = 0.0
_dfr_sen0303_uvi = 0.0
_dfr_sen0303_ready = False

def _dfr_sen0303_update(scl, sda):
    global _dfr_sen0303_uva, _dfr_sen0303_uvb, _dfr_sen0303_uvi, _dfr_sen0303_ready
    bus = _dfr_i2c(scl, sda)
    if not _dfr_sen0303_ready:
        if bus.readfrom_mem(0x10, 0x0C, 2)[0] != 0x26:
            raise OSError('VEML6075 not found')
        bus.writeto_mem(0x10, 0x00, b'\x18\x00')
        sleep_ms(120)
        _dfr_sen0303_ready = True
    d = bus.readfrom_mem(0x10, 0x07, 2)
    uva = d[0] | (d[1] << 8)
    d = bus.readfrom_mem(0x10, 0x09, 2)
    uvb = d[0] | (d[1] << 8)
    d = bus.readfrom_mem(0x10, 0x0A, 2)
    c1 = d[0] | (d[1] << 8)
    d = bus.readfrom_mem(0x10, 0x0B, 2)
    c2 = d[0] | (d[1] << 8)
    va = uva - 2.22 * c1 - 1.33 * c2
    vb = uvb - 2.95 * c1 - 1.74 * c2
    _dfr_sen0303_uva = round(va, 1)
    _dfr_sen0303_uvb = round(vb, 1)
    _dfr_sen0303_uvi = round((va * 0.001461 + vb * 0.002591) / 2.0, 2)

_dfr_sen0161_raw = 0
_dfr_sen0161_v = 0.0
_dfr_sen0161_value = 0

def _dfr_sen0161_update(pin):
    global _dfr_sen0161_raw, _dfr_sen0161_v, _dfr_sen0161_value
    _dfr_sen0161_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0161_v = _dfr_sen0161_raw * 3.3 / 4096.0
    _dfr_sen0161_value = round(max(0.0, min(14.0, 7.0 - (_dfr_sen0161_v - 1.5) * 5.6343)), 2)

_dfr_sen0189_raw = 0
_dfr_sen0189_v = 0.0
_dfr_sen0189_value = 0

def _dfr_sen0189_update(pin):
    global _dfr_sen0189_raw, _dfr_sen0189_v, _dfr_sen0189_value
    _dfr_sen0189_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0189_v = _dfr_sen0189_raw * 3.3 / 4096.0
    _dfr_sen0189_value = round(_dfr_sen0189_v, 3)

_dfr_sen0308_raw = 0
_dfr_sen0308_v = 0.0
_dfr_sen0308_value = 0

def _dfr_sen0308_update(pin):
    global _dfr_sen0308_raw, _dfr_sen0308_v, _dfr_sen0308_value
    _dfr_sen0308_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0308_v = _dfr_sen0308_raw * 3.3 / 4096.0
    _dfr_sen0308_value = round(_dfr_sen0308_v, 3)

_dfr_sen0214_raw = 0
_dfr_sen0214_v = 0.0
_dfr_sen0214_value = 0

def _dfr_sen0214_update(pin):
    global _dfr_sen0214_raw, _dfr_sen0214_v, _dfr_sen0214_value
    _dfr_sen0214_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0214_v = _dfr_sen0214_raw * 3.3 / 4096.0
    _dfr_sen0214_value = round((_dfr_sen0214_v - 2.5) / 0.1, 2)

_dfr_sen0257_raw = 0
_dfr_sen0257_v = 0.0
_dfr_sen0257_value = 0

def _dfr_sen0257_update(pin):
    global _dfr_sen0257_raw, _dfr_sen0257_v, _dfr_sen0257_value
    _dfr_sen0257_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0257_v = _dfr_sen0257_raw * 3.3 / 4096.0
    _dfr_sen0257_value = round((_dfr_sen0257_v - 0.5) * 1.6 / 4.0, 3)

_dfr_sen0262_raw = 0
_dfr_sen0262_v = 0.0
_dfr_sen0262_value = 0

def _dfr_sen0262_update(pin):
    global _dfr_sen0262_raw, _dfr_sen0262_v, _dfr_sen0262_value
    _dfr_sen0262_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0262_v = _dfr_sen0262_raw * 3.3 / 4096.0
    _dfr_sen0262_value = round(_dfr_sen0262_v * 25.0 / 3.0, 2)

_dfr_sen0256_raw = 0
_dfr_sen0256_v = 0.0
_dfr_sen0256_value = 0

def _dfr_sen0256_update(pin):
    global _dfr_sen0256_raw, _dfr_sen0256_v, _dfr_sen0256_value
    _dfr_sen0256_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0256_v = _dfr_sen0256_raw * 3.3 / 4096.0
    _dfr_sen0256_value = round(_dfr_sen0256_v / 3.0 * 340.0 - 70.0, 1)

_dfr_sen0249_raw = 0
_dfr_sen0249_v = 0.0
_dfr_sen0249_value = 0

def _dfr_sen0249_update(pin):
    global _dfr_sen0249_raw, _dfr_sen0249_v, _dfr_sen0249_value
    _dfr_sen0249_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0249_v = _dfr_sen0249_raw * 3.3 / 4096.0
    _dfr_sen0249_value = round(max(0.0, min(10.0, 3.5 * _dfr_sen0249_v)), 2)

_dfr_sen0293_raw = 0
_dfr_sen0293_v = 0.0
_dfr_sen0293_value = 0

def _dfr_sen0293_update(pin):
    global _dfr_sen0293_raw, _dfr_sen0293_v, _dfr_sen0293_value
    _dfr_sen0293_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0293_v = _dfr_sen0293_raw * 3.3 / 4096.0
    _dfr_sen0293_value = round((3.3 - max(_dfr_sen0293_v, 0.001)) * 10.0 / max(_dfr_sen0293_v, 0.001), 1)

_dfr_sen0294_raw = 0
_dfr_sen0294_v = 0.0
_dfr_sen0294_value = 0

def _dfr_sen0294_update(pin):
    global _dfr_sen0294_raw, _dfr_sen0294_v, _dfr_sen0294_value
    _dfr_sen0294_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0294_v = _dfr_sen0294_raw * 3.3 / 4096.0
    _dfr_sen0294_value = round((3.3 - max(_dfr_sen0294_v, 0.001)) * 10.0 / max(_dfr_sen0294_v, 0.001), 1)

_dfr_sen0295_raw = 0
_dfr_sen0295_v = 0.0
_dfr_sen0295_value = 0

def _dfr_sen0295_update(pin):
    global _dfr_sen0295_raw, _dfr_sen0295_v, _dfr_sen0295_value
    _dfr_sen0295_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0295_v = _dfr_sen0295_raw * 3.3 / 4096.0
    _dfr_sen0295_value = round((3.3 - max(_dfr_sen0295_v, 0.001)) * 10.0 / max(_dfr_sen0295_v, 0.001), 1)

_dfr_sen0296_raw = 0
_dfr_sen0296_v = 0.0
_dfr_sen0296_value = 0

def _dfr_sen0296_update(pin):
    global _dfr_sen0296_raw, _dfr_sen0296_v, _dfr_sen0296_value
    _dfr_sen0296_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0296_v = _dfr_sen0296_raw * 3.3 / 4096.0
    _dfr_sen0296_value = round((3.3 - max(_dfr_sen0296_v, 0.001)) * 10.0 / max(_dfr_sen0296_v, 0.001), 1)

_dfr_sen0297_raw = 0
_dfr_sen0297_v = 0.0
_dfr_sen0297_value = 0

def _dfr_sen0297_update(pin):
    global _dfr_sen0297_raw, _dfr_sen0297_v, _dfr_sen0297_value
    _dfr_sen0297_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0297_v = _dfr_sen0297_raw * 3.3 / 4096.0
    _dfr_sen0297_value = round((3.3 - max(_dfr_sen0297_v, 0.001)) * 10.0 / max(_dfr_sen0297_v, 0.001), 1)

_dfr_sen0298_raw = 0
_dfr_sen0298_v = 0.0
_dfr_sen0298_value = 0

def _dfr_sen0298_update(pin):
    global _dfr_sen0298_raw, _dfr_sen0298_v, _dfr_sen0298_value
    _dfr_sen0298_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0298_v = _dfr_sen0298_raw * 3.3 / 4096.0
    _dfr_sen0298_value = round((3.3 - max(_dfr_sen0298_v, 0.001)) * 10.0 / max(_dfr_sen0298_v, 0.001), 1)

_dfr_sen0299_raw = 0
_dfr_sen0299_v = 0.0
_dfr_sen0299_value = 0

def _dfr_sen0299_update(pin):
    global _dfr_sen0299_raw, _dfr_sen0299_v, _dfr_sen0299_value
    _dfr_sen0299_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0299_v = _dfr_sen0299_raw * 3.3 / 4096.0
    _dfr_sen0299_value = round((3.3 - max(_dfr_sen0299_v, 0.001)) * 10.0 / max(_dfr_sen0299_v, 0.001), 1)

_dfr_sen0231_raw = 0
_dfr_sen0231_v = 0.0
_dfr_sen0231_value = 0

def _dfr_sen0231_update(pin):
    global _dfr_sen0231_raw, _dfr_sen0231_v, _dfr_sen0231_value
    _dfr_sen0231_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0231_v = _dfr_sen0231_raw * 3.3 / 4096.0
    _dfr_sen0231_value = round(max(0.0, min(5.0, (_dfr_sen0231_v - 0.4) * 5.0 / 1.6)), 2)

_dfr_sen0289_state = 0

def _dfr_sen0289_update(pin):
    global _dfr_sen0289_state
    _dfr_sen0289_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_sen0017_state = 0

def _dfr_sen0017_update(pin):
    global _dfr_sen0017_state
    _dfr_sen0017_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0721_code = 0

def _dfr_dfr0721_read(p8, p4, p2, p1):
    global _dfr_dfr0721_code
    code = 0
    if MPythonPin(p8, PinMode.IN).read_digital():
        code |= 8
    if MPythonPin(p4, PinMode.IN).read_digital():
        code |= 4
    if MPythonPin(p2, PinMode.IN).read_digital():
        code |= 2
    if MPythonPin(p1, PinMode.IN).read_digital():
        code |= 1
    _dfr_dfr0721_code = code

_dfr_dfr0722_code = 0

def _dfr_dfr0722_read(p8, p4, p2, p1):
    global _dfr_dfr0722_code
    code = 0
    if MPythonPin(p8, PinMode.IN).read_digital():
        code |= 8
    if MPythonPin(p4, PinMode.IN).read_digital():
        code |= 4
    if MPythonPin(p2, PinMode.IN).read_digital():
        code |= 2
    if MPythonPin(p1, PinMode.IN).read_digital():
        code |= 1
    _dfr_dfr0722_code = code

import dht

_dfr_dfr0067_t = 0.0
_dfr_dfr0067_rh = 0.0
_dfr_dfr0067_sensor = None
_dfr_dfr0067_pin = None

def _dfr_dfr0067_update(pin):
    global _dfr_dfr0067_t, _dfr_dfr0067_rh, _dfr_dfr0067_sensor, _dfr_dfr0067_pin
    if _dfr_dfr0067_sensor is None or _dfr_dfr0067_pin != pin:
        _dfr_dfr0067_sensor = dht.DHT11(Pin(pin))
        _dfr_dfr0067_pin = pin
    _dfr_dfr0067_sensor.measure()
    _dfr_dfr0067_t = _dfr_dfr0067_sensor.temperature()
    _dfr_dfr0067_rh = _dfr_dfr0067_sensor.humidity()

_dfr_sen0137_t = 0.0
_dfr_sen0137_rh = 0.0
_dfr_sen0137_sensor = None
_dfr_sen0137_pin = None

def _dfr_sen0137_update(pin):
    global _dfr_sen0137_t, _dfr_sen0137_rh, _dfr_sen0137_sensor, _dfr_sen0137_pin
    if _dfr_sen0137_sensor is None or _dfr_sen0137_pin != pin:
        _dfr_sen0137_sensor = dht.DHT22(Pin(pin))
        _dfr_sen0137_pin = pin
    _dfr_sen0137_sensor.measure()
    _dfr_sen0137_t = _dfr_sen0137_sensor.temperature()
    _dfr_sen0137_rh = _dfr_sen0137_sensor.humidity()

_dfr_sen0328_distance = 0
_dfr_sen0328_valid = 0

def _dfr_sen0328_update(tx, rx):
    global _dfr_sen0328_distance, _dfr_sen0328_valid
    u = _dfr_uart(tx, rx, 115200)
    d = u.read(18)
    _dfr_sen0328_valid = 0
    if d is None:
        return
    for i in range(len(d) - 8):
        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):
            _dfr_sen0328_distance = d[i + 2] | (d[i + 3] << 8)
            _dfr_sen0328_valid = 1
            break

_dfr_sen0329_distance = 0
_dfr_sen0329_valid = 0

def _dfr_sen0329_update(tx, rx):
    global _dfr_sen0329_distance, _dfr_sen0329_valid
    u = _dfr_uart(tx, rx, 115200)
    d = u.read(18)
    _dfr_sen0329_valid = 0
    if d is None:
        return
    for i in range(len(d) - 8):
        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):
            _dfr_sen0329_distance = d[i + 2] | (d[i + 3] << 8)
            _dfr_sen0329_valid = 1
            break

_dfr_sen0238_distance = 0
_dfr_sen0238_strength = 0
_dfr_sen0238_valid = 0

def _dfr_sen0238_update(tx, rx):
    global _dfr_sen0238_distance, _dfr_sen0238_strength, _dfr_sen0238_valid
    u = _dfr_uart(tx, rx, 115200)
    d = u.read(18)
    _dfr_sen0238_valid = 0
    if d is None:
        return
    for i in range(len(d) - 8):
        if d[i] == 0x59 and d[i + 1] == 0x59 and ((sum(d[i:i + 8]) & 0xFF) == d[i + 8]):
            _dfr_sen0238_distance = d[i + 2] | (d[i + 3] << 8)
            _dfr_sen0238_strength = d[i + 4] | (d[i + 5] << 8)
            _dfr_sen0238_valid = 1
            break

_dfr_sen0306_distance = 0
_dfr_sen0306_valid = 0

def _dfr_sen0306_update(tx, rx):
    global _dfr_sen0306_distance, _dfr_sen0306_valid
    u = _dfr_uart(tx, rx, 57600)
    d = u.read(16)
    _dfr_sen0306_valid = 0
    if d is None:
        return
    for i in range(len(d) - 7):
        if d[i] == 0xFF and d[i + 1] == 0xFF and d[i + 2] == 0xFF and d[i + 5] == 0 and d[i + 6] == 0 and d[i + 7] == 0:
            _dfr_sen0306_distance = (d[i + 3] << 8) | d[i + 4]
            _dfr_sen0306_valid = 1
            break
_dfr_sht31_update(19, 20)
v = _dfr_sht31_t
v = _dfr_sht31_rh
_dfr_bmp280_update(19, 20)
v = _dfr_bmp280_t
v = _dfr_bmp280_p
_dfr_urm09_update(19, 20)
v = _dfr_urm09_cm
v = _dfr_urm09_t
_dfr_dfr0473_set(8, 1)
_dfr_dfr0017_set(8, 1)
_dfr_df9gms_angle(9, 90)
_dfr_dfr0605_init(13, 1)
_dfr_dfr0605_set_color(13, 255, 0, 0)
_dfr_dfr0605_off(13)
_dfr_lm35_update(0)
v = _dfr_lm35_value
v = _dfr_lm35_raw
_dfr_dfr0026_update(0)
v = _dfr_dfr0026_value
v = _dfr_dfr0026_raw
_dfr_dfr0034_update(0)
v = _dfr_dfr0034_value
v = _dfr_dfr0034_raw
_dfr_dfr0051_update(0)
v = _dfr_dfr0051_value
v = _dfr_dfr0051_raw
_dfr_dfr0052_update(0)
v = _dfr_dfr0052_value
v = _dfr_dfr0052_raw
_dfr_dfr0053_update(0)
v = _dfr_dfr0053_value
v = _dfr_dfr0053_raw
_dfr_dfr0054_update(0)
v = _dfr_dfr0054_value
v = _dfr_dfr0054_raw
_dfr_dfr0058_update(0)
v = _dfr_dfr0058_value
v = _dfr_dfr0058_raw
_dfr_dfr0022_update(0)
v = _dfr_dfr0022_value
v = _dfr_dfr0022_raw
_dfr_dfr0076_update(0)
v = _dfr_dfr0076_value
v = _dfr_dfr0076_raw
_dfr_dfr0075_update(0)
v = _dfr_dfr0075_value
v = _dfr_dfr0075_raw
_dfr_sen0172_update(0)
v = _dfr_sen0172_value
v = _dfr_sen0172_raw
_dfr_sen0043_update(0)
v = _dfr_sen0043_value
v = _dfr_sen0043_raw
_dfr_sen0175_update(0)
v = _dfr_sen0175_value
v = _dfr_sen0175_raw
_dfr_sen0114_update(0)
v = _dfr_sen0114_value
v = _dfr_sen0114_raw
_dfr_sen0121_update(0)
v = _dfr_sen0121_value
v = _dfr_sen0121_raw
_dfr_sen0132_update(0)
v = _dfr_sen0132_value
v = _dfr_sen0132_raw
_dfr_sen0307_update(0)
v = _dfr_sen0307_value
v = _dfr_sen0307_raw
_dfr_sen0232_update(0)
v = _dfr_sen0232_value
v = _dfr_sen0232_raw
_dfr_dfr0027_update(8)
v = _dfr_dfr0027_state
_dfr_dfr0028_update(8)
v = _dfr_dfr0028_state
_dfr_dfr0029_update(8)
v = _dfr_dfr0029_state
_dfr_dfr0030_update(8)
v = _dfr_dfr0030_state
_dfr_dfr0033_update(8)
v = _dfr_dfr0033_state
_dfr_dfr0423_update(8)
v = _dfr_dfr0423_state
_dfr_sen0018_update(8)
v = _dfr_sen0018_state
_dfr_sen0019_update(8)
v = _dfr_sen0019_state
_dfr_sen0042_update(8)
v = _dfr_sen0042_state
_dfr_sen0185_update(8)
v = _dfr_sen0185_state
_dfr_sen0192_update(8)
v = _dfr_sen0192_state
_dfr_sen0223_update(8)
v = _dfr_sen0223_state
_dfr_sen0239_update(8)
v = _dfr_sen0239_state
_dfr_dfr0032_set(8, 1)
_dfr_sen0227_update(19, 20)
v = _dfr_sen0227_t
v = _dfr_sen0227_rh
_dfr_sen0330_update(19, 20)
v = _dfr_sen0330_t
v = _dfr_sen0330_rh
_dfr_sen0331_update(19, 20)
v = _dfr_sen0331_t
v = _dfr_sen0331_rh
_dfr_sen0332_update(19, 20)
v = _dfr_sen0332_t
v = _dfr_sen0332_rh
_dfr_sen0333_update(19, 20)
v = _dfr_sen0333_t
v = _dfr_sen0333_rh
_dfr_toy0054_update(19, 20)
v = _dfr_toy0054_t
v = _dfr_toy0054_rh
_dfr_sen0497_update(19, 20)
v = _dfr_sen0497_t
v = _dfr_sen0497_rh
_dfr_sen0097_update(19, 20)
v = _dfr_sen0097_lux
_dfr_sen0206_update(19, 20)
v = _dfr_sen0206_obj
v = _dfr_sen0206_amb
_dfr_sen0212_update(19, 20)
v = _dfr_sen0212_c
v = _dfr_sen0212_r
v = _dfr_sen0212_g
v = _dfr_sen0212_b
_dfr_sen0291_update(19, 20)
v = _dfr_sen0291_v
v = _dfr_sen0291_ma
v = _dfr_sen0291_mw
_dfr_sen0032_update(19, 20)
v = _dfr_sen0032_x
v = _dfr_sen0032_y
v = _dfr_sen0032_z
_dfr_sen0224_update(19, 20)
v = _dfr_sen0224_x
v = _dfr_sen0224_y
v = _dfr_sen0224_z
_dfr_sen0374_update(19, 20)
v = _dfr_sen0374_h
v = _dfr_sen0374_r
v = _dfr_sen0374_p
v = _dfr_sen0374_t
_dfr_sen0311_update(16, 15)
v = _dfr_sen0311_distance
v = _dfr_sen0311_valid
_dfr_sen0312_update(16, 15)
v = _dfr_sen0312_distance
v = _dfr_sen0312_valid
_dfr_sen0313_update(16, 15)
v = _dfr_sen0313_distance
v = _dfr_sen0313_valid
_dfr_sen0153_update(16, 15)
v = _dfr_sen0153_distance
v = _dfr_sen0153_valid
_dfr_sen0150_update(16, 15)
v = _dfr_sen0150_distance
v = _dfr_sen0150_valid
_dfr_sen0243_update(16, 15)
v = _dfr_sen0243_distance
v = _dfr_sen0243_valid
_dfr_sen0259_update(16, 15)
v = _dfr_sen0259_distance
v = _dfr_sen0259_strength
v = _dfr_sen0259_valid
_dfr_sen0309_update(16, 15)
v = _dfr_sen0309_distance
v = _dfr_sen0309_strength
v = _dfr_sen0309_valid
_dfr_sen0177_update(16, 15)
v = _dfr_sen0177_pm1
v = _dfr_sen0177_pm25
v = _dfr_sen0177_pm10
v = _dfr_sen0177_valid
_dfr_sen0220_update(16, 15)
v = _dfr_sen0220_co2
v = _dfr_sen0220_valid
_dfr_sen0013_update(0)
v = _dfr_sen0013_value
v = _dfr_sen0013_raw
_dfr_sen0014_update(0)
v = _dfr_sen0014_value
v = _dfr_sen0014_raw
_dfr_sen0143_update(0)
v = _dfr_sen0143_value
v = _dfr_sen0143_raw
_dfr_sen0085_update(0)
v = _dfr_sen0085_value
v = _dfr_sen0085_raw
_dfr_sen0165_update(0)
v = _dfr_sen0165_value
v = _dfr_sen0165_raw
_dfr_sen0169_update(0)
v = _dfr_sen0169_value
v = _dfr_sen0169_raw
_dfr_sen0244_update(0)
v = _dfr_sen0244_value
v = _dfr_sen0244_raw
_dfr_dfr0061_update(0, 1, 8)
v = _dfr_dfr0061_x
v = _dfr_dfr0061_y
v = _dfr_dfr0061_z
_dfr_dfr0332_set(8, 512)
_dfr_dfr0144_set(2, 1)
_dfr_dfr0144_set(7, 1)
_dfr_dfr0144_set(8, 1)
_dfr_dfr0144_set(10, 1)
_dfr_sen0236_update(19, 20)
v = _dfr_sen0236_t
v = _dfr_sen0236_rh
v = _dfr_sen0236_p
_dfr_sen0372_update(19, 20)
v = _dfr_sen0372_t
v = _dfr_sen0372_p
_dfr_toy0058_update(19, 20)
v = _dfr_toy0058_t
v = _dfr_toy0058_p
_dfr_toy0045_update(19, 20)
v = _dfr_toy0045_t
_dfr_sen0251_update(19, 20)
v = _dfr_sen0251_t
v = _dfr_sen0251_p
_dfr_sen0371_update(19, 20)
v = _dfr_sen0371_t
v = _dfr_sen0371_p
_dfr_sen0250_update(19, 20)
v = _dfr_sen0250_ax
v = _dfr_sen0250_ay
v = _dfr_sen0250_az
v = _dfr_sen0250_gx
v = _dfr_sen0250_gy
v = _dfr_sen0250_gz
_dfr_sen0318_update(19, 20)
v = _dfr_sen0318_eco2
v = _dfr_sen0318_tvoc
_dfr_sen0228_update(19, 20)
v = _dfr_sen0228_lux
v = _dfr_sen0228_raw
_dfr_sen0303_update(19, 20)
v = _dfr_sen0303_uva
v = _dfr_sen0303_uvb
v = _dfr_sen0303_uvi
_dfr_sen0161_update(0)
v = _dfr_sen0161_value
v = _dfr_sen0161_raw
_dfr_sen0189_update(0)
v = _dfr_sen0189_value
v = _dfr_sen0189_raw
_dfr_sen0308_update(0)
v = _dfr_sen0308_value
v = _dfr_sen0308_raw
_dfr_sen0214_update(0)
v = _dfr_sen0214_value
v = _dfr_sen0214_raw
_dfr_sen0257_update(0)
v = _dfr_sen0257_value
v = _dfr_sen0257_raw
_dfr_sen0262_update(0)
v = _dfr_sen0262_value
v = _dfr_sen0262_raw
_dfr_sen0256_update(0)
v = _dfr_sen0256_value
v = _dfr_sen0256_raw
_dfr_sen0249_update(0)
v = _dfr_sen0249_value
v = _dfr_sen0249_raw
_dfr_sen0293_update(0)
v = _dfr_sen0293_value
v = _dfr_sen0293_raw
_dfr_sen0294_update(0)
v = _dfr_sen0294_value
v = _dfr_sen0294_raw
_dfr_sen0295_update(0)
v = _dfr_sen0295_value
v = _dfr_sen0295_raw
_dfr_sen0296_update(0)
v = _dfr_sen0296_value
v = _dfr_sen0296_raw
_dfr_sen0297_update(0)
v = _dfr_sen0297_value
v = _dfr_sen0297_raw
_dfr_sen0298_update(0)
v = _dfr_sen0298_value
v = _dfr_sen0298_raw
_dfr_sen0299_update(0)
v = _dfr_sen0299_value
v = _dfr_sen0299_raw
_dfr_sen0231_update(0)
v = _dfr_sen0231_value
v = _dfr_sen0231_raw
_dfr_sen0289_update(8)
v = _dfr_sen0289_state
_dfr_sen0017_update(8)
v = _dfr_sen0017_state
_dfr_dfr0721_read(8, 9, 10, 11)
v = _dfr_dfr0721_code
_dfr_dfr0722_read(8, 9, 10, 11)
v = _dfr_dfr0722_code
_dfr_dfr0067_update(8)
v = _dfr_dfr0067_t
v = _dfr_dfr0067_rh
_dfr_sen0137_update(8)
v = _dfr_sen0137_t
v = _dfr_sen0137_rh
_dfr_sen0328_update(16, 15)
v = _dfr_sen0328_distance
v = _dfr_sen0328_valid
_dfr_sen0329_update(16, 15)
v = _dfr_sen0329_distance
v = _dfr_sen0329_valid
_dfr_sen0238_update(16, 15)
v = _dfr_sen0238_distance
v = _dfr_sen0238_strength
v = _dfr_sen0238_valid
_dfr_sen0306_update(16, 15)
v = _dfr_sen0306_distance
v = _dfr_sen0306_valid

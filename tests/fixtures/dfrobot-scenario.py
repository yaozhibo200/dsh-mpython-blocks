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

_dfr_lm35_raw = 0
_dfr_lm35_v = 0.0
_dfr_lm35_value = 0

def _dfr_lm35_update(pin):
    global _dfr_lm35_raw, _dfr_lm35_v, _dfr_lm35_value
    _dfr_lm35_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_lm35_v = _dfr_lm35_raw * 3.3 / 4096.0
    _dfr_lm35_value = round(_dfr_lm35_v * 100.0, 1)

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

_dfr_sen0175_raw = 0
_dfr_sen0175_v = 0.0
_dfr_sen0175_value = 0

def _dfr_sen0175_update(pin):
    global _dfr_sen0175_raw, _dfr_sen0175_v, _dfr_sen0175_value
    _dfr_sen0175_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0175_v = _dfr_sen0175_raw * 3.3 / 4096.0
    _dfr_sen0175_value = round(max(0.0, min(15.0, (_dfr_sen0175_v - 0.99) * 15.0 / (2.8 - 0.99))), 2)

_dfr_dfr0029_state = 0

def _dfr_dfr0029_update(pin):
    global _dfr_dfr0029_state
    _dfr_dfr0029_state = MPythonPin(pin, PinMode.IN).read_digital()

_dfr_dfr0027_state = 0

def _dfr_dfr0027_update(pin):
    global _dfr_dfr0027_state
    _dfr_dfr0027_state = MPythonPin(pin, PinMode.IN).read_digital()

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

_dfr_sen0165_raw = 0
_dfr_sen0165_v = 0.0
_dfr_sen0165_value = 0

def _dfr_sen0165_update(pin):
    global _dfr_sen0165_raw, _dfr_sen0165_v, _dfr_sen0165_value
    _dfr_sen0165_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()
    _dfr_sen0165_v = _dfr_sen0165_raw * 3.3 / 4096.0
    _dfr_sen0165_value = round(2000.0 - (_dfr_sen0165_raw * 1023.0 / 4095.0) * 5000.0 / 1024.0, 1)

def _dfr_dfr0144_set(pin, state):
    MPythonPin(pin, PinMode.OUT).write_digital(1 if state else 0)

def _dfr_dfr0332_set(pin, duty):
    MPythonPin(pin, PinMode.PWM).write_analog(duty)
_dfr_sht31_update(19, 20)
_dfr_bmp280_update(15, 16)
_dfr_urm09_update(19, 20)
_dfr_lm35_update(0)
_dfr_sen0307_update(1)
_dfr_sen0232_update(2)
_dfr_sen0175_update(3)
_dfr_dfr0029_update(8)
_dfr_dfr0027_update(15)
_dfr_dfr0473_set(8, 1)
_dfr_dfr0473_set(8, 0)
_dfr_dfr0017_set(16, 1)
_dfr_df9gms_angle(9, 120)
_dfr_df9gms_angle(9, 999)
_dfr_df9gms_angle(9, -5)
_dfr_dfr0605_init(13, 3)
_dfr_dfr0605_set_color(13, 1, 2, 3)
_dfr_dfr0605_off(13)
_dfr_dfr0032_set(8, 1)
_dfr_sen0227_update(19, 20)
_dfr_toy0054_update(15, 16)
_dfr_sen0497_update(19, 20)
_dfr_sen0097_update(19, 20)
_dfr_sen0206_update(19, 20)
_dfr_sen0032_update(19, 20)
_dfr_sen0224_update(19, 20)
_dfr_sen0212_update(19, 20)
_dfr_sen0291_update(19, 20)
_dfr_sen0374_update(19, 20)
_dfr_sen0311_update(16, 15)
_dfr_sen0312_update(16, 14)
_dfr_sen0313_update(16, 13)
_dfr_sen0153_update(16, 12)
_dfr_sen0150_update(16, 11)
_dfr_sen0243_update(16, 10)
_dfr_sen0259_update(16, 9)
_dfr_sen0309_update(16, 8)
_dfr_sen0177_update(16, 7)
_dfr_sen0220_update(16, 6)
_dfr_sen0013_update(0)
_dfr_sen0014_update(1)
_dfr_sen0143_update(2)
_dfr_sen0165_update(3)
_dfr_dfr0144_set(2, 1)
_dfr_dfr0144_set(7, 0)
_dfr_dfr0332_set(8, 512)

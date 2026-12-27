from mpython import *

_dfr_i2c_buses = {}

def _dfr_i2c(scl, sda, freq=100000):
    key = (scl, sda, freq)
    if key not in _dfr_i2c_buses:
        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)
    return _dfr_i2c_buses[key]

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

from machine import UART

_dfr_uart_ports = {}

def _dfr_uart(tx, rx, baud):
    key = (tx, rx, baud)
    if key not in _dfr_uart_ports:
        _dfr_uart_ports[key] = UART(1, baudrate=baud, tx=Pin(tx), rx=Pin(rx), timeout=200)
    return _dfr_uart_ports[key]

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
_dfr_sen0236_update(19, 20)
_dfr_sen0372_update(15, 16)
_dfr_toy0058_update(19, 20)
_dfr_toy0045_update(19, 20)
_dfr_sen0251_update(19, 20)
_dfr_sen0371_update(19, 20)
_dfr_sen0250_update(19, 20)
_dfr_sen0318_update(19, 20)
_dfr_sen0228_update(19, 20)
_dfr_sen0303_update(19, 20)
_dfr_dfr0067_update(8)
_dfr_sen0137_update(9)
_dfr_sen0161_update(2)
_dfr_sen0189_update(0)
_dfr_sen0308_update(1)
_dfr_sen0214_update(2)
_dfr_sen0257_update(3)
_dfr_sen0262_update(0)
_dfr_sen0256_update(1)
_dfr_sen0249_update(2)
_dfr_sen0293_update(3)
_dfr_sen0294_update(3)
_dfr_sen0295_update(3)
_dfr_sen0296_update(3)
_dfr_sen0297_update(3)
_dfr_sen0298_update(3)
_dfr_sen0299_update(3)
_dfr_sen0231_update(1)
_dfr_sen0289_update(8)
_dfr_sen0017_update(15)
_dfr_dfr0721_read(8, 9, 10, 11)
_dfr_dfr0722_read(8, 9, 10, 11)
_dfr_sen0328_update(16, 5)
_dfr_sen0329_update(16, 4)
_dfr_sen0238_update(16, 3)
_dfr_sen0306_update(16, 2)

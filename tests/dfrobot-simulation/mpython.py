# Static simulation stub for mPython's runtime, used only to verify generated code.
import struct

EVENTS = []


def log(*args):
    EVENTS.append(args)


class PinMode:
    OUT = 1
    IN = 0
    PULL_UP = 2
    PULL_DOWN = 3
    ANALOG = 4
    PWM = 5


class Pin:
    def __init__(self, value):
        self.n = value
        self.value = value


for _i in range(0, 41):
    setattr(Pin, 'P%d' % _i, _i)


# 12-bit ADC fixtures and digital level fixtures keyed by the physical pin (0–20).
ANALOG_VALUES = {}
DIGITAL_VALUES = {}

# SHT31 / BMP280 address pins can be switched for the alternate-address scenario.
SHT_ADDR = 0x45
BMP_ADDR = 0x76


class MPythonPin:
    def __init__(self, pin, mode=None, pull=None):
        self.pin = getattr(pin, 'n', pin)
        self.mode = mode
        log('mpythonpin_init', self.pin, mode)

    def write_digital(self, value):
        log('digital_write', self.pin, value)

    def write_analog(self, value):
        log('pwm_write', self.pin, value)

    def read_digital(self):
        value = DIGITAL_VALUES.get(self.pin, 0)
        log('digital_read', self.pin, value)
        return value

    def read_analog(self):
        value = ANALOG_VALUES.get(self.pin, 0)
        log('analog_read', self.pin, value)
        return value


def sleep_ms(ms):
    log('sleep_ms', ms)


# --- deterministic sensor fixtures -------------------------------------------
# SHT31: 25.0 C / 50.0 %RH
SHT_TEMP_RAW = int(round((25.0 + 45.0) / 175.0 * 65535.0))
SHT_HUMI_RAW = int(round(50.0 / 100.0 * 65535.0))
SHT_READ = bytes([(SHT_TEMP_RAW >> 8) & 0xFF, SHT_TEMP_RAW & 0xFF, 0x00,
                  (SHT_HUMI_RAW >> 8) & 0xFF, SHT_HUMI_RAW & 0xFF, 0x00])

# BMP280: Bosch datasheet worked example (T1..T3 / P1..P9; ADC values).
BMP_CAL = struct.pack('<HhhHhhhhhhhh', 27504, 26435, -1000, 36477, -10685, 3024,
                      2855, 14075, 0, 0, 0, 0)
BMP_ADC_T = 519888
BMP_ADC_P = 415148
BMP_READ = bytes([(BMP_ADC_P >> 12) & 0xFF, (BMP_ADC_P >> 4) & 0xFF, (BMP_ADC_P & 0x0F) << 4,
                  (BMP_ADC_T >> 12) & 0xFF, (BMP_ADC_T >> 4) & 0xFF, (BMP_ADC_T & 0x0F) << 4])

# URM09 (I2C): 123 cm distance, 25.4 C (raw temperature 254)
URM_READ = bytes([0x00, 123, 0x00, 254])

# SHT20 / Si7021: 25.0 C / 50.0 %RH (2 bytes data + 1 dummy CRC byte)
SHT2_TEMP_RAW = int(round((25.0 + 46.85) / 175.72 * 65536.0))
SHT2_HUMI_RAW = int(round((50.0 + 6.0) / 125.0 * 65536.0))
SHT2_TEMP = bytes([(SHT2_TEMP_RAW >> 8) & 0xFF, SHT2_TEMP_RAW & 0xFF, 0x00])
SHT2_HUMI = bytes([(SHT2_HUMI_RAW >> 8) & 0xFF, SHT2_HUMI_RAW & 0xFF, 0x00])

# DHT20: 25.0 C / 50.0 %RH
DHT20_H = int(round(50.0 / 100.0 * 1048576.0))
DHT20_T = int(round((25.0 + 50.0) / 200.0 * 1048576.0))


def _dht20_read():
    vh = DHT20_H << 4
    d1 = (vh >> 16) & 0xFF
    d2 = (vh >> 8) & 0xFF
    d3 = vh & 0xF0
    d3 |= (DHT20_T >> 16) & 0x0F
    d4 = (DHT20_T >> 8) & 0xFF
    d5 = DHT20_T & 0xFF
    return bytes([0x1C, d1, d2, d3, d4, d5, 0x00])


def _le16(value):
    return bytes([value & 0xFF, (value >> 8) & 0xFF])


# MLX90614: object 30.0 C, ambient 25.0 C
MLX_OBJ = _le16(int(round((30.0 + 273.15) / 0.02)))
MLX_AMB = _le16(int(round((25.0 + 273.15) / 0.02)))

# ADXL345 ±2g: x=1.0g, y=-0.5g, z=0.390625g
ADXL_READ = _le16(256) + _le16(0xFF80) + _le16(100)
# LIS2DH ±2g (1mg/LSB): x=1.0g, y=-0.5g, z=2.0g
LIS2DH_READ = _le16(1000) + _le16(0xFE0C) + _le16(2000)
# TCS34725: C=1000, R=500, G=300, B=200
TCS_READ = _le16(1000) + _le16(500) + _le16(300) + _le16(200)
# INA219: shunt=12345 (→ 1.2345 A @ 0.1Ω), bus raw=24000 (→ 12.0 V)
INA_READ = bytes([0x30, 0x39, 0x5D, 0xC0])
# BNO055 Euler: heading 90°, roll -10°, pitch 15° (1/16°); temp 25°C
BNO_READ = _le16(1440) + _le16(0xFF60) + _le16(240)

# ── 3.5.0 fixtures ───────────────────────────────────────────────────────────
# BME280: same T/P calibration as BMP280; H2=0x8000, H1/H3..H6=0 → 50.00 %RH
BME280_CAL = BMP_CAL + b'\x00\x00'  # 0x88..0xA1 (0xA1 = H1 = 0)
BME280_HCAL = bytes([0x00, 0x80, 0x00, 0x00, 0x00, 0x00, 0x00])  # 0xE1..0xE7
BME280_READ = BMP_READ + b'\x00\x64'  # 0xF7..0xFE, adc_H = 100

# BMP180: datasheet calibration example (≈15.05 °C, ≈699.6 hPa)
BMP180_CAL = struct.pack('>hhhHHHhhhhh', 408, -72, -14383, 32741, 32757, 23153,
                         6190, 4, -32768, -8711, 2868)
BMP180_UT = 27898
BMP180_UP = 23843

# TMP100: 25.0 °C → 12-bit raw 400 → left aligned 0x1900
TMP100_READ = bytes([0x19, 0x00])

# BMP388: hand-checked calibration (t1=0x8000, t2=0x4000, p1=29050, p2=16384)
# raw press=0x800000, raw temp=0x990000 → 25.00 °C / 1013.28 hPa
BMP388_CAL = struct.pack('<HHbhhbbHHbbhbb', 0x8000, 0x4000, 0, 29050, 16384,
                         0, 0, 0, 0, 0, 0, 0, 0, 0)
BMP388_READ = bytes([0x00, 0x00, 0x80, 0x00, 0x00, 0x99])

# BMI160: ±2g / ±125 °/s → acc (1.0, -0.5, 0.5) g, gyro (10.0, -5.0, 2.5) °/s
BMI160_READ = (_le16(2624) + _le16(0xFAE0) + _le16(656)
               + _le16(16384) + _le16(0xE000) + _le16(8192))

# CCS811: HW_ID 0x81, status 0x90 (APP_VALID + FW_MODE), eCO2 500 / TVOC 100
CCS811_READ = bytes([0x01, 0xF4, 0x00, 0x64, 0x00, 0x00, 0x00, 0x00])

# VEML7700: 14881 counts × 0.0672 = 1000.00 lx
VEML7700_READ = _le16(14881)

# VEML6075: UVA 1000, UVB 500, comp1 100, comp2 50 → UVA 711.5 / UVB 118.0 / UVI 0.67
VEML6075_UVA = _le16(1000)
VEML6075_UVB = _le16(500)
VEML6075_C1 = _le16(100)
VEML6075_C2 = _le16(50)


class I2C:
    def __init__(self, scl=None, sda=None, freq=100000):
        self.scl = getattr(scl, 'n', scl)
        self.sda = getattr(sda, 'n', sda)
        self.freq = freq
        self.last_cmd = None
        self._bmp180_cmd = None
        log('i2c_init', self.scl, self.sda, freq)

    def writeto(self, addr, buf, *args):
        data = bytes(buf)
        log('i2c_writeto', self.scl, self.sda, addr, data.hex())
        if addr == SHT_ADDR and data == b'\x24\x00':
            return 0
        if addr in (0x44, 0x45) and addr != SHT_ADDR:
            raise OSError(19)  # ENODEV: no device at this address
        if addr == 0x40 and data in (b'\xF3', b'\xF5', b'\xE3', b'\xE5'):
            self.last_cmd = data
            return 0
        if addr == 0x38 and data == b'\xAC\x33\x00':
            return 0
        if addr == 0x23 and data in (b'\x01', b'\x10'):
            return 0
        if addr == 0x5A and data == b'\xF4':
            return 0  # CCS811 APP_START (empty write)
        raise AssertionError('unexpected writeto %#x %r' % (addr, data))

    def readfrom(self, addr, n, *args):
        log('i2c_readfrom', self.scl, self.sda, addr, n)
        if addr == SHT_ADDR and n == 6:
            return SHT_READ
        if addr == 0x40 and n == 3:
            if self.last_cmd in (b'\xF3', b'\xE3'):
                return SHT2_TEMP
            if self.last_cmd in (b'\xF5', b'\xE5'):
                return SHT2_HUMI
        if addr == 0x38 and n == 7:
            return _dht20_read()
        if addr == 0x23 and n == 2:
            return b'\x02\x58'  # 600 / 1.2 = 500 lx
        raise AssertionError('unexpected readfrom %#x %d' % (addr, n))

    def writeto_mem(self, addr, reg, buf, *args):
        data = bytes(buf)
        log('i2c_writeto_mem', self.scl, self.sda, addr, reg, data.hex())
        if addr == BMP_ADDR and reg in (0xF4, 0xF5):
            if addr == 0x77 and reg == 0xF4:
                self._bmp180_cmd = data
            return 0
        if addr == 0x77 and reg == 0xF4:
            self._bmp180_cmd = data
            return 0
        if addr == 0x76 and reg == 0xF2:
            return 0
        if addr in (0x76, 0x77) and addr != BMP_ADDR:
            raise OSError(19)
        if addr == 0x11 and reg == 0x08 and data == b'\x01':
            return 0
        if addr == 0x45 and reg == 0x00 and data == b'\x39\x9F':
            return 0
        if addr == 0x53 and reg == 0x2D:
            return 0
        if addr == 0x18 and reg in (0x20, 0x23):
            return 0
        if addr == 0x29 and reg in (0x00, 0x01, 0x0F):
            return 0
        if addr == 0x28 and reg == 0x3D and data == b'\x0C':
            return 0
        if addr == 0x76 and reg == 0x1B:
            return 0  # BMP388 power control (forced mode)
        if addr in (0x69, 0x68) and reg in (0x7E, 0x40, 0x41, 0x42, 0x43):
            return 0  # BMI160
        if addr == 0x5A and reg == 0x01 and data == b'\x10':
            return 0  # CCS811 measure mode
        if addr == 0x10 and reg == 0x00 and data in (b'\x18\x00', b'\x00\x00'):
            return 0  # VEML6075 / VEML7700
        if addr == 0x48 and reg == 0x01 and data == b'\x60':
            return 0  # TMP100 12-bit continuous
        raise AssertionError('unexpected writeto_mem %#x %#x %r' % (addr, reg, data))

    def readfrom_mem(self, addr, reg, n, *args):
        log('i2c_readfrom_mem', self.scl, self.sda, addr, reg, n)
        if addr == BMP_ADDR and reg == 0x88 and n == 24:
            return BMP_CAL
        if addr == BMP_ADDR and reg == 0xF7 and n == 6:
            return BMP_READ
        if addr == 0x11 and reg == 0x03 and n == 4:
            return URM_READ
        if addr == 0x5A and reg == 0x06 and n == 2:
            return MLX_OBJ
        if addr == 0x5A and reg == 0x07 and n == 2:
            return MLX_AMB
        if addr == 0x53 and reg == 0x32 and n == 6:
            return ADXL_READ
        if addr == 0x18 and reg == (0x28 | 0x80) and n == 6:
            return LIS2DH_READ
        if addr == 0x29 and reg == 0x14 and n == 8:
            return TCS_READ
        if addr == 0x45 and reg == 0x01 and n == 4:
            return INA_READ
        if addr == 0x28 and reg == 0x00 and n == 1:
            return b'\xA0'
        if addr == 0x28 and reg == 0x1A and n == 6:
            return BNO_READ
        if addr == 0x28 and reg == 0x34 and n == 1:
            return b'\x19'
        if addr in (0x76, 0x77) and reg == 0xD0 and n == 1:
            return b'\x60'  # BME280 chip id
        if addr in (0x76, 0x77) and reg == 0x88 and n == 26:
            return BME280_CAL
        if addr in (0x76, 0x77) and reg == 0xE1 and n == 7:
            return BME280_HCAL
        if addr in (0x76, 0x77) and reg == 0xF7 and n == 8:
            return BME280_READ
        if addr == 0x76 and reg == 0x00 and n == 1:
            return b'\x50'  # BMP388 chip id
        if addr == 0x76 and reg == 0x31 and n == 21:
            return BMP388_CAL
        if addr == 0x76 and reg == 0x04 and n == 6:
            return BMP388_READ
        if addr == 0x77 and reg == 0xAA and n == 22:
            return BMP180_CAL
        if addr == 0x77 and reg == 0xF6 and n == 2 and self._bmp180_cmd == b'\x2E':
            return bytes([(BMP180_UT >> 8) & 0xFF, BMP180_UT & 0xFF])
        if addr == 0x77 and reg == 0xF6 and n == 3 and self._bmp180_cmd == b'\x34':
            # UP is 19-bit: 3 bytes MSB/LSB/XLSB then >> (8 - oss), oss=0.
            return bytes([(BMP180_UP >> 8) & 0xFF, BMP180_UP & 0xFF, 0x00])
        if addr == 0x48 and reg == 0x00 and n == 2:
            return TMP100_READ
        if addr in (0x69, 0x68) and reg == 0x00 and n == 1:
            return b'\xD1'  # BMI160 chip id
        if addr in (0x69, 0x68) and reg == 0x0C and n == 12:
            return BMI160_READ
        if addr == 0x5A and reg == 0x20 and n == 1:
            return b'\x81'  # CCS811 HW_ID
        if addr == 0x5A and reg == 0x00 and n == 1:
            return b'\x90'  # status: APP_VALID + FW_MODE
        if addr == 0x5A and reg == 0x02 and n == 8:
            return CCS811_READ
        if addr == 0x10 and reg == 0x04 and n == 2:
            return VEML7700_READ
        if addr == 0x10 and reg == 0x0C and n == 2:
            return b'\x26\x00'  # VEML6075 ID
        if addr == 0x10 and reg == 0x07 and n == 2:
            return VEML6075_UVA
        if addr == 0x10 and reg == 0x09 and n == 2:
            return VEML6075_UVB
        if addr == 0x10 and reg == 0x0A and n == 2:
            return VEML6075_C1
        if addr == 0x10 and reg == 0x0B and n == 2:
            return VEML6075_C2
        raise AssertionError('unexpected readfrom_mem %#x %#x %d' % (addr, reg, n))


class UART:
    def __init__(self, id, baudrate=9600, tx=None, rx=None, timeout=None, **kwargs):
        self.uid = id
        self.baud = baudrate
        self.tx = getattr(tx, 'n', tx)
        self.rx = getattr(rx, 'n', rx)
        self.key = (self.tx, self.rx, self.baud)
        log('uart_init', self.key)

    def write(self, buf):
        data = bytes(buf)
        log('uart_write', self.key, data.hex())

    def read(self, n=None):
        blob = UART_READS.get(self.key, b'')
        log('uart_read', self.key, n, len(blob))
        return blob[:n] if n is not None else blob


UART_READS = {}


class _Oled:
    def fill(self, value):
        log('oled_fill', value)

    def DispChar(self, text, x, y, mode=1):
        log('oled', str(text), x, y, mode)

    def show(self):
        log('oled_show')


oled = _Oled()

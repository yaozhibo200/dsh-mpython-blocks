"""Minimal `dht` shim for the DFRobot simulation (only what generated code uses)."""
from mpython import log


class _DHTBase:
    KIND = 'DHT'
    TEMP = 0.0
    HUMI = 0.0

    def __init__(self, pin):
        self.pin = getattr(pin, 'n', pin)
        log('dht_init', self.KIND, self.pin)

    def measure(self):
        log('dht_measure', self.KIND, self.pin)

    def temperature(self):
        return self.TEMP

    def humidity(self):
        return self.HUMI


class DHT11(_DHTBase):
    KIND = 'DHT11'
    TEMP = 25.0
    HUMI = 55.0


class DHT22(_DHTBase):
    KIND = 'DHT22'
    TEMP = 22.5
    HUMI = 45.0

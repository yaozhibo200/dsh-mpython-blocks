from mpython import EVENTS, log


class Servo:
    def __init__(self, pin, min_us=750, max_us=2250, actuation_range=180, *args, **kwargs):
        self.pin = pin
        self.min_us = min_us
        self.max_us = max_us
        self.actuation_range = actuation_range
        log('servo_init', pin, min_us, max_us, actuation_range)

    def write_angle(self, angle):
        log('servo_angle', self.pin, angle)

    def write_us(self, width):
        log('servo_us', self.pin, width)

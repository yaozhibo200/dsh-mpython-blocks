from mpython import log


class NeoPixel:
    def __init__(self, pin, n=1, bpp=3, timing=1, *args, **kwargs):
        self.pin = getattr(pin, 'n', pin)
        self.n = n
        self.bpp = bpp
        self.timing = timing
        log('rgb_init', self.pin, n, bpp, timing)

    def fill(self, color):
        log('rgb_fill', self.pin, tuple(color))

    def write(self):
        log('rgb_write', self.pin)

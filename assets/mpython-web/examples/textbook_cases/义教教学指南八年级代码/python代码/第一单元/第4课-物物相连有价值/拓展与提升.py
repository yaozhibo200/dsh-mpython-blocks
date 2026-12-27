from educore import sound, rgb, light

pxs = rgb()

import time
while True:
    light_value = light().read()
    sound_value = sound().read()
    if light_value < 180 and sound_value > 100:
        pxs.write(index=[0, 1, 2], r=int(255), g=int(255), b=int(0))
        time.sleep(30)
    else:
        pxs.clear()

#mPythonType:0
from mpython import *

from bluebit import *

from servo import Servo

import time

scan_rfid = Scan_Rfid()

servo_0 = Servo(0, min_us=500, max_us=2500, actuation_range=180)
oled.fill(0)
oled.DispChar(str('刷卡开门'), 0, 0, 1)
oled.show()
while True:
    rf = scan_rfid.scanning()
    if rf != None:
        servo_0.write_angle(60)
        time.sleep(3)
        servo_0.write_angle(0)

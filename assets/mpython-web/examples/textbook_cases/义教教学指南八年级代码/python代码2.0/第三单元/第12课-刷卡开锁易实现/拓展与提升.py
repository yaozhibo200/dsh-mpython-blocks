#mPythonType:0
from educore import oled, servo, rfid

import time
scan_rfid = rfid(sda=9, scl=8)
name_list = {"36384575":'小智', "1025599731":'小慧'}
while True:
    rf = scan_rfid.scanning()
    sn = rf.serial_number()
    if sn in name_list:
        name = name_list[sn]
    else:
        name = None
    if name != None:
        oled.print(name)
        servo(1).angle(180)
        time.sleep(3)
        oled.clear()
        servo(1).angle(0)

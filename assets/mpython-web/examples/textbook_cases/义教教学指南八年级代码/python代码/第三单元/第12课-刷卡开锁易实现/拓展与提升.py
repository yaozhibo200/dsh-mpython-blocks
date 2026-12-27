#mPythonType:0
from educore import rfid, oled, servo, pin, sound, light, rgb, button, speaker, accelerometer, compass, uuid, wifi, mqttclient, hid, keycode, parrot, stepper, dht, ds18b20, ultrasonic, tsd, pressure, SoilHumiditySensor, force, smartcamera, webcamera, abs, get_dict_from_file, get_dict_from_str

import time
scan_rfid = rfid(sda=14, scl=13)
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

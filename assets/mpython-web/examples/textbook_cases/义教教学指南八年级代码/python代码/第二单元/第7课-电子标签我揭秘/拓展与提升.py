#mPythonType:0
from educore import oled, rfid, pin, sound, light, rgb, button, speaker, accelerometer, compass, uuid, wifi, mqttclient, hid, keycode, parrot, stepper, servo, dht, ds18b20, ultrasonic, tsd, pressure, SoilHumiditySensor, force, smartcamera, webcamera, abs, get_dict_from_file, get_dict_from_str
scan_rfid = rfid(sda=1, scl=0)
my_dict = {"3034289594":'小智', "3034853034":'小慧', "3022556266":'小华'}
while True:
    rf = scan_rfid.scanning()
    clo_id = str(rf.serial_number())
    if clo_id in my_dict:
        oled.print(my_dict[clo_id])

#mPythonType:0
from educore import oled, rfid
scan_rfid = rfid(sda=1, scl=0)
my_dict = {"3360338810":'小智', "3034853034":'小慧', "3022556266":'小华'}
while True:
    rf = scan_rfid.scanning()
    clo_id = rf.serial_number()
    if clo_id in my_dict:
        oled.print(my_dict[clo_id])

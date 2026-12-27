#mPythonType:0
from educore import rfid, oled
scan_rfid = rfid(sda=1, scl=0)
while True:
    rf = scan_rfid.scanning()
    sn = rf.serial_number()
    oled.print(sn)

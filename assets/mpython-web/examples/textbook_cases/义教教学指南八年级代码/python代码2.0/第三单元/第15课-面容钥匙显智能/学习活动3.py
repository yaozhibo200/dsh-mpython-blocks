#mPythonType:0
from educore import webcamera, wifi, servo

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

webcamera.connect(id='')

import time

def open():
    global s, msg
    servo(1).angle(180)
    time.sleep(1.5)
    servo(1).angle(0)
while True:
    msg = webcamera.result()
    if msg['status'] == 1:
        open()

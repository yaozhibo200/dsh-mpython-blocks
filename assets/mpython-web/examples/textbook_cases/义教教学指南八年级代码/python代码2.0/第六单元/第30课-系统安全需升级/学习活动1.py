#mPythonType:0
from educore import webcamera, wifi, servo

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

webcamera.connect(id='')

import time

def open():
    global s, msg, status, blink, mouth
    servo(1).angle(180)
    time.sleep(1.5)
    servo(1).angle(0)
while True:
    msg = webcamera.result()
    status = msg['status']
    blink = msg['blink']
    mouth = msg['mouth_open']
    if (status == 1 and (blink > 1 and mouth > 1)):
        open()
    time.sleep_ms(200)

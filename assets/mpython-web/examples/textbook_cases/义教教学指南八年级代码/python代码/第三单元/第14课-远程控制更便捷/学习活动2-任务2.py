#mPythonType:0
from educore import servo, wifi, mqttclient

import time

def open():
    global s, msg
    servo(1).angle(180)
    time.sleep(1.5)
    servo(1).angle(0)

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47f7b34b', user='5b47fSBxKN', psd='5b47fzKcXs')

def receive_5b47fDXrEq():
    global msg, s
    msg = mqttclient.message("5b47fDXrEq")
    if msg == 'open':
        open()
mqttclient.received(topic="5b47fDXrEq", callback=receive_5b47fDXrEq)

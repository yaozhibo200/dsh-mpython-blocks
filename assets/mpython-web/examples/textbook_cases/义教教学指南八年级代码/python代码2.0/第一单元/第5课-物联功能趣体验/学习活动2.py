#mPythonType:0
from educore import wifi, mqttclient, button, pin

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='04edc14052', user='04edcZGUpB', psd='04edcaQ7w6')

def receive_04edcwHK1N():
    global state, p0, btn_a
    if mqttclient.message("04edcwHK1N") == 'true':
        state = 1
    elif mqttclient.message("04edcwHK1N") == 'false':
        state = 0

import time
btn_a = button(button.a)
p0 = pin(0)
state = 0
mqttclient.received(topic="04edcwHK1N", callback=receive_04edcwHK1N)
while True:
    if btn_a.status() == 1:
        if state == 0:
            state = 1
        else:
            state = 0
    if state == 0:
        p0.write_digital(value=0)
    elif state == 1:
        p0.write_digital(value=1)
    time.sleep(1)

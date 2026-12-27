from educore import wifi,pin,button,mqttclient
import time

wifi.connect(ssid='my_wifi', psd='12345678', timeout=10000)
mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47f74188', user='5b47fCcfNk', psd='5b47fnVVpt')

btn_a = button(button.a)
p0 = pin(0)
state = 0

def receivedfunction():
    global state
    print(mqttclient.message("5b47fhnG0p"))
    if mqttclient.message("5b47fhnG0p") == 'true':
        state = 1
    elif mqttclient.message("5b47fhnG0p") == 'false':
        state = 0

mqttclient.received(topic="5b47fhnG0p", callback=receivedfunction)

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

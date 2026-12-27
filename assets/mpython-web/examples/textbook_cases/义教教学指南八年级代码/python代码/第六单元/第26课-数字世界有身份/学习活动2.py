#mPythonType:0
from educore import sync_ntp, webcamera, servo, wifi, mqttclient

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='375b5315b9', user='375b5n3sdo', psd='375b5Dw8SF')

webcamera.connect(id='')

import time

def open():
    global s, msg
    servo(1).angle(180)
    time.sleep(1.5)
    servo(1).angle(0)
sync_ntp(utc=8, host="time.windows.com")
while True:
    msg = webcamera.result()
    if msg['status'] == 1:
        open()
        mqttclient.publish(topic='375b5aBFaJ', content=(''.join([str(x) for x in [time.localtime()[0], '年', time.localtime()[1], '月', time.localtime()[2], '日', time.localtime()[3], '时', time.localtime()[4], '分']])))
    time.sleep(1)

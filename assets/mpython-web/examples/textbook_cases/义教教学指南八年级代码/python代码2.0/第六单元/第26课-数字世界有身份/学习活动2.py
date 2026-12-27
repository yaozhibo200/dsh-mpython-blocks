#mPythonType:0
from educore import wifi, sync_ntp, mqttclient, webcamera, servo

wifi.connect(ssid='office', psd='wearemaker', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47fb87f0', user='5b47fxKd0u', psd='5b47fbJZOe')

webcamera.connect(id='3a2ddjOCQi')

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
        mqttclient.publish(topic='5b47fChZG0', content=(''.join([str(x) for x in [time.localtime()[0], '年', time.localtime()[1], '月', time.localtime()[2], '日', time.localtime()[3], '时', time.localtime()[4], '分']])))
    time.sleep(1)

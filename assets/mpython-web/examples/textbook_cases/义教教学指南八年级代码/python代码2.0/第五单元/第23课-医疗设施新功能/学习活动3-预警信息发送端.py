#mPythonType:0
from educore import rgb, light, speaker, abs, wifi, mqttclient

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='04edc14052', user='04edcZGUpB', psd='04edcaQ7w6')

import time
pxs=rgb(8)
pxs.write(index=[0], r=int(255), g=int(255), b=int(255))
v = light(0).read()
s = speaker()
while True:
    if abs((light(0).read() - v)) > 300:
        s.tone(freq=1000, dur=1000)
        mqttclient.publish(topic='04edcwHK1N', content='ID1')
    time.sleep(1)

#mPythonType:0
from educore import wifi, mqttclient, SoilHumiditySensor, oled

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47f48499', user='5b47fzdqOL', psd='5b47fQlM9w')

import time
while True:
    hum = SoilHumiditySensor(0).read()
    oled.print(hum)
    mqttclient.publish(topic='5b47faWnhM', content=hum)
    time.sleep(3)

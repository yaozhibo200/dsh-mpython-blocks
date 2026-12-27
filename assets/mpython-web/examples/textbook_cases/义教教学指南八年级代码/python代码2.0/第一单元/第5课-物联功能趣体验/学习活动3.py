#mPythonType:0
from educore import light, wifi, mqttclient, dht

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47f62620', user='5b47fR749U', psd='5b47fX4ArN')

import time
while True:
    if dht(0).read()[0] > 28:
        mqttclient.publish(topic='5b47fI3fEl', content='温度过高')
    if dht(0).read()[1] < 65:
        mqttclient.publish(topic='5b47fI3fEl', content='湿度过低')
    if light().read() < 1000:
        mqttclient.publish(topic='5b47fI3fEl', content='光线过弱')
    mqttclient.publish(topic='5b47fXjgT7', content={"温度":dht(0).read()[0], "湿度":dht(0).read()[1], "光线":light().read()})
    time.sleep(1)

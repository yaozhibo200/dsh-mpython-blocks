from educore import wifi,mqttclient,light,dht

wifi.connect(ssid='my_wifi', psd='12345678', timeout=10000)
mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='5b47f62620', user='5b47fR749U', psd='5b47fX4ArN')

import time

lgt = light()

while True:
    if dht(0).read()[0] > 28:
        mqttclient.publish(topic='5b47fI3fEl', content='温度过高')
    if dht(0).read()[1] < 65:
        mqttclient.publish(topic='5b47fI3fEl', content='湿度过低')
    if lgt.read() < 1000:
        mqttclient.publish(topic='5b47fI3fEl', content='光线过弱')
    mqttclient.publish(topic='5b47fXjgT7', content={"温度":dht(0).read()[0], "湿度":dht(0).read()[1], "光线":lgt.read()})
    time.sleep(1)

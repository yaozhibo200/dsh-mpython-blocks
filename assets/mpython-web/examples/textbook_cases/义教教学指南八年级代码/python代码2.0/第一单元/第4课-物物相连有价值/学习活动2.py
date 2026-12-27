#mPythonType:0
from educore import wifi, sync_ntp, mqttclient, servo, SoilHumiditySensor, oled

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='a73ac43a00', user='a73acey46G', psd='a73aciJ9nw')

def receive_a73acJGlOL():
    global hum, servo13, s
    if mqttclient.message('a73acJGlOL') == '开窗':
        servo(2).angle(90)
    elif mqttclient.message('a73acJGlOL') == '关窗':
        servo(2).angle(0)

import time
sync_ntp(utc=8, host="time.windows.com")
servo(2).angle(90)
mqttclient.received(topic="a73acJGlOL", callback=receive_a73acJGlOL)
while True:
    hum = SoilHumiditySensor(0).read()
    oled.print((''.join([str(x) for x in [time.localtime()[3], '点', time.localtime()[4], '分', time.localtime()[5], '秒']])))
    if time.localtime()[3] == 16 and time.localtime()[4] == 30:
        servo(2).angle(0)
    if hum > 2000:
        servo(2).angle(0)
    time.sleep(1)

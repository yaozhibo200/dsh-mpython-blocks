from educore import wifi, mqttclient, SoilHumiditySensor, servo, oled

wifi.connect(ssid='mywifi', psd='123456789', timeout=10000)

import ntptime

mqttclient.connect(server='iot.mpython.cn', port=1883, client_id='a73ac43a00', user='a73acey46G', psd='a73aciJ9nw')

def receive_a73acJGlOL():
    global servo13, hum
    if mqttclient.message('a73acJGlOL') == '开窗':
        servo(13).angle(90)
    elif mqttclient.message('a73acJGlOL') == '关窗':
        servo(13).angle(0)

import time
ntptime.settime(8, "time.windows.com")
hum = SoilHumiditySensor(0).read()
servo(13).angle(90)
mqttclient.received(topic="a73acJGlOL", callback=receive_a73acJGlOL)
while True:
    oled.print((''.join([str(x) for x in [time.localtime()[3], '点', time.localtime()[4], '分', time.localtime()[5], '秒']])))
    if time.localtime()[3] == 16 and time.localtime()[4] == 30:
        servo(13).angle(0)
    if hum > 2000:
        servo(13).angle(0)
    time.sleep(1)

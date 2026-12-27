#mPythonType:0
from mpython import *

import network

my_wifi = wifi()

my_wifi.connectWiFi("my_wifi", "12345678")#修改服务器所在局域网的WiFi名称和密码

from siot import iot

_siot_connected = False

_siot_topic_list = []
def _siot_callback_1(_):pass
def _siot_callback_2(_):pass
def _siot_callback_3(_):pass
def _siot_callback_4(_):pass
def _siot_callback_5(_):pass
def _siot_callback(_siot_topic, _siot_msg):
    global __msg
    _siot_topic = str(_siot_topic, "utf-8")
    __msg = str(_siot_msg, "utf-8")
    if _siot_topic in _siot_topic_list:
        eval('_siot_recv_' + bytes.decode(ubinascii.hexlify(_siot_topic)) + '(__msg)')
    if _siot_topic == _topic_1: return _siot_callback_1(__msg)
    elif _siot_topic == _topic_2: return _siot_callback_2(__msg)
    elif _siot_topic == _topic_3: return _siot_callback_3(__msg)
    elif _siot_topic == _topic_4: return _siot_callback_4(__msg)
    elif _siot_topic == _topic_5: return _siot_callback_5(__msg)

_topic_1 = 'plant/001'
_topic_2 = ""
_topic_3 = ""
_topic_4 = ""
_topic_5 = ""

import math

p0 = MPythonPin(0, PinMode.ANALOG)

def p0_Soil_Humidity():
    global p0_soil_humidity
    p0_soil_humidity = p0.read_analog()
    if p0_soil_humidity > 2600:
        p0_soil_humidity = 2600
        return numberMap(p0_soil_humidity,1600,2600,100,0)
    elif p0_soil_humidity < 1600:
        p0_soil_humidity = 1600
        return numberMap(p0_soil_humidity,1600,2600,100,0)
    else:
        return numberMap(p0_soil_humidity,1600,2600,100,0)

import time
_siot = iot('user1', '192.168.1.5', user='siot', password='zhangkong')#修改服务器IP
_siot.set_callback(_siot_callback)
try:
    _siot.connect()
    _siot_connected = True
except OSError as err:
    print("OSError: {}".format(err))
_siot.getsubscribe('plant/001')
_siot.loop()
while True:
    _siot.publish(str('plant/001'), str(p0_Soil_Humidity()).encode("utf-8"))
    time.sleep(3)

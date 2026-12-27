#mPythonType:0
#mPythonType:0

from mpython import *
import network
from umqtt.robust import MQTTClient
from machine import Timer
import ubinascii
from mpython import ledong_shield

my_wifi = wifi()
my_wifi.connectWiFi("盛思科教", "labplus2024")

mqtt = MQTTClient('a73ac123a0', 'iot.mpython.cn', 1883, 'a73acTLnFh', 'a73ac8pobp', 0)
mqtt_connected = False

try:
    mqtt.connect()
    mqtt_connected = True
    print('Connected')
except:
    mqtt_connected = False
    print('Disconnected')

def mqtt_topic(_msg):
    print(_msg)
    if _msg == 'on':
        ledong_shield.set_motor(1, 100)
    elif _msg == 'off':
        ledong_shield.set_motor(1, 0)

def mqtt_callback(topic, msg):
    try:
        topic = topic.decode('utf-8', 'ignore')
        _msg = msg.decode('utf-8', 'ignore')

        eval('mqtt_topic(\'' + _msg + '\')')
    except: print((topic, msg))

mqtt.set_callback(mqtt_callback)

mqtt.subscribe("a73acIT6p2")

def timer14_tick(_):
    try:
        mqtt.ping()
        mqtt_connected = True
    except Exception as e:
        mqtt_connected = False
        mqtt_connected_error = e

tim14 = Timer(14)
tim14.init(period=20000, mode=Timer.PERIODIC, callback=timer14_tick)

def timer10_tick(_):
    mqtt.check_msg()

tim10 = Timer(10)
tim10.init(period=50, mode=Timer.PERIODIC, callback=timer10_tick)

#mPythonType:0
from mpython import *
import network
my_wifi = wifi()
my_wifi.connectWiFi("my_wifi", "12345678")
from tinywebio import appserver, appclient
if my_wifi.sta.isconnected():
    display.fill(0)
    display.DispChar(str(my_wifi.sta.ifconfig()[0]), 0, 0, 1)
    display.show()
    appserver.start()


#mPythonType:0
from mpython import *
import network
my_wifi = wifi()
#my_wifi.connectWiFi("盛思科教", "labplus2024")
my_wifi.connectWiFi("jf", "88888888")
from tinywebio import appserver, appclient
if my_wifi.sta.isconnected():
    oled.fill(0)
    oled.DispChar(str(my_wifi.sta.ifconfig()[0]), 0, 0, 1)
    oled.show()
    appserver.start()

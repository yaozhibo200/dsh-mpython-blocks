#mPythonType:0
from educore import wifi, oled

wifi.connect(ssid='office', psd='wearemaker', timeout=10000)

import urequests

import ujson
url = 'https://api.uuni.cn/api/time'
_response = urequests.get(url)
res = _response.text
data = ujson.loads(res)
nowtime = data['date']
oled.print(nowtime)

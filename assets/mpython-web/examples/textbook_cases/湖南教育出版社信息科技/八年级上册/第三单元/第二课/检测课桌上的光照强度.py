#mPythonType:0
from mpython import *
while True:
    oled.fill(0)
    oled.DispChar(str('当前环境光线强度为：'), 0, 0, 1)
    oled.DispChar(str((str(light.read()))), 0, 16, 1)
    oled.show()

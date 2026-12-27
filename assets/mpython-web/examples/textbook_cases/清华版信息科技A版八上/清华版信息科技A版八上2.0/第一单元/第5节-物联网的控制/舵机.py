#mPythonType:1
from pyboardctl import *

Board("LEDONG2").begin()

s1 = Servo(Pin(Pin.P0))    # 初始化舵机引脚P0
s1.write_angle(0)          # 控制舵机转动到0°位置

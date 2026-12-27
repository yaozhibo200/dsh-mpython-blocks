#mPythonType:1
import time
from pyboardctl import *

Board("LEDONG2").begin()

adc0 = Pin(Pin.P0, Pin.ANALOG)   # 引脚设置为模拟输入

while True:
    v = adc0.read_analog()       # 读取P0口模拟信号数值
    print('P0=', v)
    time.sleep(0.5)
    
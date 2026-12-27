#mPythonType:1
import time
from pyboardctl import *

Board("LEDONG2").begin()

while True:
    # 读取加速度X的值
    print(accelerometer.get_x())
    # 读取加速度Y的值
    print(accelerometer.get_y())
    # 读取加速度Z的值
    print(accelerometer.get_z())
    # 读取加速度的强度
    print(accelerometer.get_strength())
    time.sleep(1)
    
    
    
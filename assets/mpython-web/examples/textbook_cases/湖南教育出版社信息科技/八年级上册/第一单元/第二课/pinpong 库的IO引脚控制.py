#mPythonType:1
#mPythonType:1
from pinpong.board import Board,Pin
from pinpong.extension.handpy import *
import time
Board("handpy").begin()

button_a = Pin(Pin.P3, Pin.IN) # 引脚设置为数字输入
buzzer = Pin(Pin.P6, Pin.PWM) # 引脚设置为模拟输出

while True:
    val_a = button_a.read_digital()
    if (val_a == 0):
        buzzer.write_analog(1000)
    else:
        buzzer.write_analog(0)
    time.sleep(0.1)
    







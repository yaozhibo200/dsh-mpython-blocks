#mPythonType:1
from pinpong.board import Board,Pin
from pinpong.extension.handpy import *
import time
Board("handpy").begin()
oled.DispChar("请按下按钮，观察屏幕变化",1)
oled.show()
button_a = Pin(Pin.P5, Pin.IN) # 引脚设置为数字输入
button_b = Pin(Pin.P11, Pin.IN) # 引脚设置为数字输入
buzzer = Pin(Pin.P6, Pin.PWM) # 引脚设置为模拟输出
while True:
    val_a = button_a.read_digital()
    val_b = button_b.read_digital()
    oled.clean(2)
    oled.DispChar(str(val_a) + ',' + str(val_b),2)
    oled.show()
    if (val_a != val_b):
        buzzer.write_analog(1000)
    else:
        buzzer.write_analog(0)
    time.sleep(0.1)
    







#mPythonType:1
from pyboardctl import *

Board("LEDONG2").begin()   # 设置开源硬件型号

oled.fill(0)
oled.DispChar('根据物联网消息控制继电器', 0, 0, 1)
oled.show()

relay = Pin(Pin.P0, Pin.OUT)   # 引脚初始化

while True:
    msg = input('请输入1或者0，控制继电器模块。')
    if msg == '1':
        relay.write_digital(1)   # 输出高电平
    if msg == '0':
        relay.write_digital(0)   # 输出低电平
        
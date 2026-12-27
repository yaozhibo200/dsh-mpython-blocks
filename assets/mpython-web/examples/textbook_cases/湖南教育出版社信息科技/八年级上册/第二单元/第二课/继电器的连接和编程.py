#mPythonType:1

from pinpong.board import Board,Pin
from pinpong.extension.handpy import *
Board("handpy").begin() # 设置开源硬件型号
oled.DispChar('物联网消息控制继电器',1)
oled.show()
relay = Pin(Pin.P0, Pin.OUT) # 引脚初始化
while True:
    msg = input('请输入1或者0，控制继电器模块。')
    if msg=='1':
        relay.write_digital(1) # 输出高电平
    if msg=='0':
        relay.write_digital(0) # 输出低电平
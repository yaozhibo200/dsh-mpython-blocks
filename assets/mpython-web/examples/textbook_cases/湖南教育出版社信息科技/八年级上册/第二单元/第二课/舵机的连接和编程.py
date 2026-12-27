#mPythonType:1

from pinpong.board import Board,Pin,Servo # 导入舵机模块
Board("handpy").begin()
s1 = Servo(Pin(Pin.P1)) # 初始化舵机引脚P1
s1.write_angle(0) # 控制舵机转动到0°位置
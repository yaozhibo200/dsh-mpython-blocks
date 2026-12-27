#mPythonType:1

from pinpong.board import Board
from pinpong.extension.handpy import *
Board("handpy").begin()
rgb[0] = (255, 0, 0) # 设置为红色，全亮度
rgb[1] = (0, 128, 0) # 设置为绿色，半亮度
rgb[2] = (0, 0, 64) # 设置为蓝色，1/4亮度
rgb.write() # 设置生效
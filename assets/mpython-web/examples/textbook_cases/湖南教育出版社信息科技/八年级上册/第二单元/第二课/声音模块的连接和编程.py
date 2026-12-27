#mPythonType:1

from pinpong.board import Board
from pinpong.extension.handpy import *
Board("handpy").begin()
music.set_tempo(4,60) # 设置每一拍等同于4分音符，每分钟节拍数
music.play("C4:4") # 播放“C4:4”音符
time.sleep(1) # 等待1秒
music.stop() # 停止播放
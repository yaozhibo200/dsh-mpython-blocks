#mPythonType:1

from pinpong.board import Board
from pinpong.extension.handpy import *
Board("handpy").begin()

tune = ["C4:4","D4:4","E4:4","C4:4","C4:4","D4:4",
        "E4:4","C4:4","E4:4","F4:4","G4:8","E4:4",
        "F4:4","G4:8",]

music.play(tune) # 播放自编乐谱
time.sleep(1) # 等待1秒
music.stop() # 停止播放
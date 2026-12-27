#mPythonType:1

from pinpong.board import Board
from pinpong.extension.handpy import *
Board("handpy").begin()
oled.Bitmap(0,0,47,47,"image.png")
oled.show()
#mPythonType:1
from pyboardctl import *

Board("LEDONG2").begin()

oled.Bitmap(0, 0, 64, 64, r"E:\13217\Desktop\image.png")
oled.show()
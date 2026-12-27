#mPythonType:1

from pyboardctl import *

Board("LEDONG2").begin()

oled.fill(0)
oled.DispChar("智能农植园系统", 0, 0, 1)
oled.show()

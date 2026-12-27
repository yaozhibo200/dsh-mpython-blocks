#mPythonType:1
import time
from pinpong.board import Board,Pin
Board('handpy').begin()
adc0 = Pin(Pin.P0, Pin.ANALOG)
while True:
    v = adc0.read_analog() # 读取P0口模拟信号数值
    print('P0=', v)
    time.sleep(0.5)

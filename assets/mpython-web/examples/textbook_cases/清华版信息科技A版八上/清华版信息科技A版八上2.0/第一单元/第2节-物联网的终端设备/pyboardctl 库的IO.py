#mPythonType:1

from pyboardctl import *
import time

Board("LEDONG2").begin()

oled.fill(0)
oled.DispChar("请按下按钮，观察屏幕变化", 0, 0, 1)
oled.show()

button_a = Pin(Pin.P5, Pin.IN)    # 引脚A
button_b = Pin(Pin.P11, Pin.IN)   # 引脚B
buzzer = Pin(Pin.P12, Pin.PWM)    # 蜂鸣器

# 记录上一次的状态，实现【状态差分更新】，避免无效的串口重绘堵塞通信
last_val_a = None
last_val_b = None
last_buzzer_state = None

while True:
    val_a = button_a.read_digital()
    val_b = button_b.read_digital()

    # 1. 仅当按键状态发生变化时，才刷新 OLED 屏幕
    if val_a != last_val_a or val_b != last_val_b:
        oled.fill(0)
        oled.DispChar(f"{val_a},{val_b}", 0, 0, 1)
        oled.show()
        last_val_a = val_a
        last_val_b = val_b

    # 2. 蜂鸣器同样仅在状态翻转时发送一次指令，避免重复调用 pitch() 造成阻塞
    buzzer_state = (val_a != val_b)
    if buzzer_state != last_buzzer_state:
        if buzzer_state:
            buzzer.write_analog(1000)
        else:
            buzzer.write_analog(0)
        last_buzzer_state = buzzer_state

    # 3. 轮询延迟缩短至 10ms（100Hz 轮询），平时不刷屏时按键响应几乎瞬时
    time.sleep(0.01)

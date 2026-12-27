#mPythonType:1
import siot
import time
from pyboardctl import *
Board("LEDONG2").begin()

# MQTT 服务器信息
SERVER = '192.168.1.7'    # MQTT 服务器的 IP 地址（自己电脑的IP）
CLIENT_ID = ''         # 在 Siot 上，CLIENT_ID 可以留空
IOT_pubTopic = 'zhangkong/001'  # topic 为项目名称/设备名称
IOT_UserName = 'siot'       # 用户名
IOT_PassWord = 'zhangkong'  # 密码

# 初始化 Siot 客户端
siot.init(CLIENT_ID, SERVER, user=IOT_UserName, password=IOT_PassWord)

# 连接到 Siot
siot.connect()

# 回调函数，处理订阅的消息
def sub_cb(client, userdata, msg):
    """处理订阅的消息"""
    print(f"Topic: {msg.topic}, Message: {msg.payload.decode()}")

# 控制 LED 灯的状态
def control_light(command):
    """根据指令控制 LED 灯的状态"""
    if command == "on":
        print("Turning light ON")
        # 开灯
        rgb[0] = (255, 255, 255)  
        rgb[1] = (255, 255, 255)
        rgb[2] = (255, 255, 255)
        rgb.write()
    elif command == "off":
        print("Turning light OFF")
        # 关灯
        rgb[0] = (0, 0, 0)  
        rgb[1] = (0, 0, 0)
        rgb[2] = (0, 0, 0)
        rgb.write()
    else:
        print("Invalid light control command")

# 回调函数，处理 MQTT 消息
def iot_subscribe(client, userdata, msg):
    """处理收到的消息并根据内容控制硬件"""
    print(f"Received message on topic {msg.topic}: {msg.payload.decode()}")
    
    if msg.topic == IOT_pubTopic:
        control_light(msg.payload.decode())  # 控制灯的开关

# 订阅控制开关灯的 topic
siot.subscribe(IOT_pubTopic, iot_subscribe)

# 保持连接并处理消息
siot.loop()



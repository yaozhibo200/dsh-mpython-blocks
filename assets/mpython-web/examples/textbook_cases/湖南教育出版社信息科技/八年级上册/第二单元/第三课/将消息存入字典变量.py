#mPythonType:1

import siot
import time
from pinpong.board import Board
from pinpong.extension.handpy import *

# MQTT 服务器信息
serverID = '192.168.1.151'    # MQTT 服务器的 IP 地址（自己电脑的IP）
ClientID = ''         # 在 Siot 上，CLIENT_ID 可以留空
TopicID = 'zhangkong/001'  # topic 为项目名称/设备名称
UserName = 'siot'       # 用户名
PassWord = 'zhangkong'  # 密码

# 初始化 Siot 客户端
siot.init(ClientID, serverID, user=UserName, password=PassWord)

# 连接到 Siot
siot.connect()

msg_map = {}
# 回调函数，处理订阅的消息
def sub_cb(client, userdata, msg):
    global msg_map
    msg_map[str(msg.topic)]=str(msg.payload.decode())
    print(msg_map)
    
# 订阅主题
siot.subscribe(TopicID, sub_cb)

# 保持连接并处理消息
siot.loop()

while True:
    value = input("请输入要发送的消息：")
    siot.publish(TopicID, value)
    time.sleep(1)   #隔一秒发送一次






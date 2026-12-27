#mPythonType:1
import siot
import time

# MQTT 服务器信息
SERVER = '192.168.1.34'    # MQTT 服务器的 IP 地址（自己电脑的IP）
CLIENT_ID = ''     # 在 Siot 上，CLIENT_ID 可以留空
IOT_pubTopic = 'zhangkong/001'  # topic 为项目名称/设备名称
IOT_UserName = 'siot'    # 用户名
IOT_PassWord = 'zhangkong'  # 密码

# 初始化 Siot 客户端
siot.init(CLIENT_ID, SERVER, user=IOT_UserName, password=IOT_PassWord)

# 连接到 Siot
siot.connect()

# 回调函数，处理订阅的消息
def sub_cb(client, userdata, msg): # 回调函数
    print("Topic:"+str(msg.topic)+"Message:"+str(msg.payload))
siot.subscribe(IOT_pubTopic, sub_cb)
siot.loop()

# 如果需要进行更复杂的消息订阅处理，可以在此处继续添加相关代码
msg_map = {}

# 订阅回调函数
def iot_subscribe(client,userdata,msg):
    global msg_map
    msg_map[str(msg.topic)]=str(msg.payload.decode())

# 订阅消息
    siot.subscribe(IOT_pubTopic, iot_subscribe)

# 保持连接并处理消息
    siot.loop()


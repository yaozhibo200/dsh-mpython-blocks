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

# 发布消息的值，可以替换为你需要的实际值
value = "some_value_to_publish"  # 例如，可以是传感器的读数或状态

while True:
    siot.publish(IOT_pubTopic, value)
    time.sleep(1)
siot.loop()


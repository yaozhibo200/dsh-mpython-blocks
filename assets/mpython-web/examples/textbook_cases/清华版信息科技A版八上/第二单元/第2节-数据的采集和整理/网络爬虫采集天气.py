#mPythonType:1
import requests

# 替换为你自己的心知天气 API Key 和城市代码
API_KEY = "SboqGMxP4tYNXUN8f"
LOCATION = "101260101" #贵阳的（心知天气）城市代码101260101
                       #六盘水的（心知天气）城市代码WKDX33TQ96BZ
# 构造请求URL
url = f"https://api.seniverse.com/v3/weather/now.json?key={API_KEY}&location={LOCATION}&language=zh-Hans&unit=c"

# 发送GET请求
response = requests.get(url)

# 检查请求是否成功
if response.status_code == 200:
    # 解析JSON数据
    data = response.json()["results"][0]
    
    # 提取天气信息
    city_name = data["location"]["name"]
    weather = data["now"]["text"]
    temperature = data["now"]["temperature"]
    
    # 打印天气信息
    print(f"城市：{city_name}")
    print(f"天气：{weather}")
    print(f"温度：{temperature}℃")
else:
    print("Failed to retrieve weather data")
    
    
    
    
    
    
    
    
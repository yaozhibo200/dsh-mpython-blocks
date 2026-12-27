import requests, json
import pandas as pd

user = "15116600526"
psd = "19991004xzw"
topic1 = "5b47fEAPYI"
topic2 = "5b47faQc2j"
topic3 = "5b47fabuh0"
clientId = "5b47f74242"

res1 = requests.get("https://iot.mpython.cn/api/query"+
                    "/?user="+user+"&psd="+psd+
                    "&topic="+topic1+"&clientId="+clientId+"&limit=50")
res2 = requests.get("https://iot.mpython.cn/api/query"+
                    "/?user="+user+"&psd="+psd+
                    "&topic="+topic2+"&clientId="+clientId+"&limit=50")
res3 = requests.get("https://iot.mpython.cn/api/query"+
                    "/?user="+user+"&psd="+psd+
                    "&topic="+topic3+"&clientId="+clientId+"&limit=50")

if res1.status_code==200:
    data = json.loads(res1.text)
    # print(data)
    dataframe = pd.DataFrame(data["result"])
    # print(dataframe)
    dataframe1 = dataframe.sort_values("valueMsg")
    print("最高温度:", dataframe1.tail(1))
    print("最低温度:", dataframe1.head(1))
    print("-------------------------")
    
if res2.status_code==200:  
    data = json.loads(res2.text)
    # print(data)
    dataframe2 = pd.DataFrame(data["result"])
    # print(dataframe2)
    df_c=dataframe2[dataframe2["clientId"]=="5b47f74242"]
    light=df_c[df_c["valueMsg"]>=1500]
    print(light)
    print("-------------------------")
    
if res3.status_code==200:
    data = json.loads(res3.text)
    dataframe3 = pd.DataFrame(data["result"])
    mean= dataframe3.groupby("clientId")["valueMsg"].mean()
    print(mean)
    print("-------------------------")
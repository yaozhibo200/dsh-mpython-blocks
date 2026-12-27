import matplotlib.pyplot as plt
import requests, json
import pandas as pd

from matplotlib import rcParams
rcParams["font.sans-serif"] = ["SimHei"]

user = ""
psd = ""
topic = "5b47fEAPYI"
clientId = "5b47f74242"

res = requests.get("https://iot.mpython.cn/api/query"+"/?user="+user+"&psd="+psd+"&topic="+topic+"&clientId="+clientId+"&limit=50")
if res.status_code==200:
    data = json.loads(res.text)
    dataframe = pd.DataFrame(data["result"])
    print(dataframe)
    X=dataframe["createdAt"]
    Y=dataframe["valueMsg"]
    plt.figure(figsize=(8,6))
    plt.title("温度")
    plt.plot(X,Y)
    plt.show()
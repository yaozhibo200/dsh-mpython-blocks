import requests, json
import pandas as pd

user = "15116600526"
psd = "19991004xzw"
topic = "5b47fEAPYI"
clientId = "5b47f74242"
res = requests.get("https://iot.mpython.cn/api/query"+"/?user="+user+"&psd="+psd+"&topic="+topic+"&clientId="+clientId+"&limit=50")
if res.status_code==200:
    print(res.text)
    
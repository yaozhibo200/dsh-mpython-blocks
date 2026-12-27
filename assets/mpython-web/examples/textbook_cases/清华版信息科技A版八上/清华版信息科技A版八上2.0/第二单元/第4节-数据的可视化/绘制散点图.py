#mPythonType:1
import matplotlib.pyplot as plt
import pandas as pd
filename = 'A地CO2浓度.xls'
df1 = pd.read_excel(filename)
plt.scatter(df1.年份,df1.CO2浓度)
plt.show()

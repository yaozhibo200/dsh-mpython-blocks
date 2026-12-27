#mPythonType:1
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np
filename = 'A地CO2浓度.xls'
df1 = pd.read_excel(filename)
X=np.linspace(-np.pi,np.pi,256,endpoint=True)
plt.plot(X,np.sin(X))
plt.show()

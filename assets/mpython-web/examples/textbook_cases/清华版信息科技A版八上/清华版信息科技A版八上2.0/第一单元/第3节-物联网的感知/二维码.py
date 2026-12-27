#mPythonType:1
import qrcode
# 调用qrcode的make()方法传入url或者想要展示的内容
img = qrcode.make('二维码存储的信息')
img.show()
# 将数据写入图像文件
with open('test.png','wb') as f:
    img.save(f)

# DFRobot wiki 三板块 · 全量适配清单（3.5.0）

数据来源：https://wiki.dfrobot.com.cn/ 首页导航树里的「传感器」「功能模块」「继电器」三个板块，抓取日期 2026-12-27。

## 一眼看全

| 项目 | 数量 |
| --- | --- |
| 导航条目（三个板块） | 408 |
| 去重后唯一 SKU / 条目 | 353（含少量无 SKU 条目） |
| 已适配并拆成独立扩展的设备 | 110（三板块内 101 个 + 三板块外/同页系列补充 9 个：SER0006、SEN0161-V2、SEN0329 与 SEN0294–SEN0299） |
| 本批生成的独立扩展包 | 110 个（全部在 `extensions/dfrobot-gravity/packages/`） |
| 待后续批次 | 169 |
| 不直接适配（板卡/转接件/独立控制器等） | 48 |
| 资料缺失/下架/待公布 | 35 |

> 结论：**不是所有 wiki 条目都能在掌控板上驱动**。三板块共 408 条导航、353 个唯一键；其中有相当比例是 Arduino 扩展板、树莓派 HAT、转接板、独立网络继电器控制器或已下架页面。本鱼只给**能真实落到掌控板接口上的设备**出驱动，不伪造积木；未完成部分的状态逐条见下表。

## 已适配的 110 个独立扩展（每设备一个，不融合）

| 扩展 ID | SKU | 设备 | 类别 | 接口 | 积木数 |
| --- | --- | --- | --- | --- | --- |
| `dfrobot_sht31` | SEN0334 | Gravity SHT31 数字温湿度传感器 | 温湿度传感器 | I2C | 3 |
| `dfrobot_bmp280` | SEN0226 | Gravity I2C BMP280 气压温度传感器 | 气体类传感器 | I2C | 3 |
| `dfrobot_urm09` | SEN0304 | Gravity URM09 超声波传感器（I2C） | 超声波传感器 | I2C | 3 |
| `dfrobot_dfr0473` | DFR0473 | 3V 继电器模块 | 继电器 | 执行器/输出 | 1 |
| `dfrobot_dfr0017` | DFR0017 | 数字继电器模块 | 继电器 | 执行器/输出 | 1 |
| `dfrobot_df9gms` | SER0006 | DF9GMS 180° 微型舵机 | 舵机 | 执行器/输出 | 1 |
| `dfrobot_dfr0605` | DFR0605 | Gravity 数字 RGB 全彩 LED 模块 | 显示模块 | 执行器/输出 | 3 |
| `dfrobot_lm35` | DFR0023 | LM35 线性模拟温度传感器 | 温度湿度传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0026` | DFR0026 | 模拟环境光线传感器 | 光线传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0034` | DFR0034 | 模拟声音传感器 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0051` | DFR0051 | 模拟电压检测模块 V2 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0052` | DFR0052 | 模拟压电陶瓷震动传感器 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0053` | DFR0053 | 60 行程模拟直滑传感器 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0054` | DFR0054 | 300° 模拟旋转角度传感器 V1 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0058` | DFR0058 | 模拟多圈旋转角度传感器 V2 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0022` | DFR0022 | 模拟灰度传感器 | 颜色传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0076` | DFR0076 | 火焰传感器（模拟） | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0075` | DFR0075 | ADKeyboard 模拟五按键模块 | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0172` | SEN0172 | LX1972 模拟环境光传感器 | 光线传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0043` | SEN0043 | TEMT6000 模拟环境光传感器 | 光线传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0175` | SEN0175 | ML8511 紫外线传感器 | 光线传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0114` | SEN0114 | Moisture Sensor 土壤湿度传感器 | 温度湿度传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0121` | SEN0121 | 水分传感器 | 温度湿度传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0132` | SEN0132 | Gravity 模拟一氧化碳传感器（MQ-7） | 气体类传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0307` | SEN0307 | URM09 模拟超声波传感器 | 超声波传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0232` | SEN0232 | 模拟声级计（分贝计） | 其他传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0027` | DFR0027 | 数字震动传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0028` | DFR0028 | 数字钢球倾角传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0029` | DFR0029 | 数字大按钮模块 V2 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0030` | DFR0030 | 数字触摸传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0033` | DFR0033 | 数字贴片磁感应传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0423` | DFR0423 | 自锁按钮模块 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0018` | SEN0018 | 数字人体红外热释电运动传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0019` | SEN0019 | 红外数字避障传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0042` | SEN0042 | 数字防跌落传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0185` | SEN0185 | 数字霍尔磁传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0192` | SEN0192 | 微波运动传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0223` | SEN0223 | 电导开关传感器 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0239` | SEN0239 | 漫反射红外线光电开关 | 传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0032` | DFR0032 | 数字蜂鸣器模块 | 其他传感器 | 执行器/输出 | 1 |
| `dfrobot_sen0227` | SEN0227 | SHT20 I2C 防水型温湿传感器 | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0330` | SEN0330 | SHT30 温湿度传感器（Breakout） | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0331` | SEN0331 | SHT31 温湿度传感器（Breakout） | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0332` | SEN0332 | SHT31-DIS-F 温湿度传感器 | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0333` | SEN0333 | SHT35 温湿度传感器（Breakout） | 温度湿度传感器 | I2C | 3 |
| `dfrobot_toy0054` | TOY0054 | Si7021 温湿度传感器 | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0497` | SEN0497 | DHT20 I2C 温湿度传感器 | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0097` | SEN0097 | BH1750 数字环境光传感器 | 光线传感器 | I2C | 2 |
| `dfrobot_sen0206` | SEN0206 | MLX90614 红外测温传感器（SEN0206/SEN0263） | 温度湿度传感器 | I2C | 3 |
| `dfrobot_sen0212` | SEN0212 | TCS34725 颜色传感器 | 颜色传感器 | I2C | 5 |
| `dfrobot_sen0291` | SEN0291 | Gravity I2C 数字功率计（INA219） | 电流传感器 | I2C | 4 |
| `dfrobot_sen0032` | SEN0032 | ADXL345 三轴加速度传感器 | 惯性测量传感器 | I2C | 4 |
| `dfrobot_sen0224` | SEN0224 | Gravity I2C LIS2DH 三轴加速度传感器 | 惯性测量传感器 | I2C | 4 |
| `dfrobot_sen0374` | SEN0374 | BNO055 智能 9 轴姿态传感器 | 惯性测量传感器 | I2C | 5 |
| `dfrobot_sen0311` | SEN0311 | A02YYUW 防水超声波传感器 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0312` | SEN0312 | ME007YS 防水超声波传感器 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0313` | SEN0313 | A01NYUB 防水超声波传感器 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0153` | SEN0153 | URM07-UART 单探头超声波传感器 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0150` | SEN0150 | URM06-UART 大功率超声波测距模块 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0243` | SEN0243 | URM08-UART 防水超声波测距传感器 | 超声波传感器 | UART TX/RX | 3 |
| `dfrobot_sen0259` | SEN0259 | TF Mini LiDAR ToF 激光测距（12m） | 激光传感器 | UART TX/RX | 4 |
| `dfrobot_sen0309` | SEN0309 | TFmini Plus 激光测距传感器（12m） | 激光传感器 | UART TX/RX | 4 |
| `dfrobot_sen0177` | SEN0177 | PM2.5 激光粉尘传感器 | 其他传感器 | UART TX/RX | 5 |
| `dfrobot_sen0220` | SEN0220 | 红外二氧化碳传感器（0–50000ppm） | 气体类传感器 | UART TX/RX | 3 |
| `dfrobot_sen0013` | SEN0013 | Sharp GP2Y0A02YK 红外测距传感器（20–150cm） | 红外传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0014` | SEN0014 | Sharp GP2Y0A21 红外测距传感器（10–80cm） | 红外传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0143` | SEN0143 | Sharp GP2D120X 红外测距传感器（4–30cm） | 红外传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0085` | SEN0085 | Sharp GP2Y0A710K 红外测距传感器（100–550cm） | 红外传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0165` | SEN0165 | Analog ORP Meter 模拟 ORP 计 | 溶液检测传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0169` | SEN0169 | Analog pH Meter Pro 模拟 pH 计专业版 | 溶液检测传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0244` | SEN0244 | 模拟 TDS 传感器 | 溶液检测传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_dfr0061` | DFR0061 | JoyStick 摇杆模块 | 其他传感器 | 多接口/自定义 | 4 |
| `dfrobot_dfr0332` | DFR0332 | FAN Module 风扇模块 | 其他传感器 | 执行器/输出 | 1 |
| `dfrobot_dfr0144` | DFR0144 | Relay Shield for Arduino V2.1（4 路继电器） | 继电器 | 执行器/输出 | 4 |
| `dfrobot_sen0236` | SEN0236 | BME280 环境传感器（温度/湿度/气压） | 气体类传感器 | I2C | 4 |
| `dfrobot_sen0372` | SEN0372 | BMP280 数字气压温度传感器模块 | 气体类传感器 | I2C | 3 |
| `dfrobot_toy0058` | TOY0058 | BMP180 大气压强传感器 | 气体类传感器 | I2C | 3 |
| `dfrobot_toy0045` | TOY0045 | TMP100 数字温度传感器（Gadgeteer） | 温度湿度传感器 | I2C | 2 |
| `dfrobot_sen0251` | SEN0251 | Gravity BMP388 气压温度传感器 | 气体类传感器 | I2C | 3 |
| `dfrobot_sen0371` | SEN0371 | BMP388 数字气压传感器模块 | 气体类传感器 | I2C | 3 |
| `dfrobot_sen0250` | SEN0250 | Gravity BMI160 6 轴惯性运动传感器 | 运动姿态传感器 | I2C | 7 |
| `dfrobot_sen0318` | SEN0318 | Gravity CCS811 数字空气质量传感器 | 气体类传感器 | I2C | 3 |
| `dfrobot_sen0228` | SEN0228 | Gravity 数字环境光传感器（VEML7700） | 光线传感器 | I2C | 3 |
| `dfrobot_sen0303` | SEN0303 | VEML6075 紫外线传感器 | 光线传感器 | I2C | 4 |
| `dfrobot_sen0161` | SEN0161-V2 | Gravity 模拟 pH 计 V2 | 水质传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0189` | SEN0189 | 浊度传感器 | 水质传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0308` | SEN0308 | Gravity 模拟防水土壤湿度传感器 | 土壤传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0214` | SEN0214 | 20A 电流传感器（ACS712） | 电流传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0257` | SEN0257 | 水压传感器 | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0262` | SEN0262 | 电流转电压传感器 | 电流传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0256` | SEN0256 | TS01 红外线温度传感器（0–3V） | 红外测温 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0249` | SEN0249 | 模拟锥形 pH 计 | 水质传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0293` | SEN0293 | 薄膜压力传感器 SEN0293（<20g 触发，20g–10kg+） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0294` | SEN0294 | 薄膜压力传感器 SEN0294（20g 触发，20g–6kg） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0295` | SEN0295 | 薄膜压力传感器 SEN0295（20g 触发） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0296` | SEN0296 | 薄膜压力传感器 SEN0296（20g–10kg） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0297` | SEN0297 | 薄膜压力传感器 SEN0297（30g 触发） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0298` | SEN0298 | 薄膜压力传感器 SEN0298（30g 触发） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0299` | SEN0299 | 薄膜压力传感器 SEN0299（<20g 触发，20g–10kg+） | 压力传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0231` | SEN0231 | 甲醛传感器（DAC 模式） | 气体类传感器 | 模拟 P0–P3 | 3 |
| `dfrobot_sen0289` | SEN0289 | 数字晃动传感器 | 震动传感器 | 数字 GPIO | 2 |
| `dfrobot_sen0017` | SEN0017 | Mini 寻线传感器 | 巡线传感器 | 数字 GPIO | 2 |
| `dfrobot_dfr0721` | DFR0721 | 8421 Encoder - Vertical（垂直版 16 档编码开关） | 编码器 | 多接口/自定义 | 2 |
| `dfrobot_dfr0722` | DFR0722 | 8421 Encoder - Horizontal（水平版 16 档编码开关） | 编码器 | 多接口/自定义 | 2 |
| `dfrobot_dfr0067` | DFR0067 | DHT11 数字温湿度传感器 V2 | 温度湿度传感器 | 多接口/自定义 | 3 |
| `dfrobot_sen0137` | SEN0137 | 高精度 DHT22 温湿度传感器 | 温度湿度传感器 | 多接口/自定义 | 3 |
| `dfrobot_sen0328` | SEN0328 | TF03 ToF 激光测距（100m） | 激光传感器 | UART TX/RX | 3 |
| `dfrobot_sen0329` | SEN0329 | TF03 ToF 激光测距（180m） | 激光传感器 | UART TX/RX | 3 |
| `dfrobot_sen0238` | SEN0238 | DE-LIDAR TF02 ToF 激光测距（22m） | 激光传感器 | UART TX/RX | 4 |
| `dfrobot_sen0306` | SEN0306 | 24GHz 微波测距雷达 | 测距雷达 | UART TX/RX | 3 |

## 关键设计

- **地址码 → 接口引脚**：I2C 传感器不再暴露地址字段，改为 SCL、SDA 两个下拉字段（默认 P19/P20，可选其它数字引脚）；SHT3x 自动探测 0x45→0x44、BMP280 0x76→0x77、SHT20/Si7021 0x40、MLX90614 0x5A、ADXL345 0x53、LIS2DH 0x18/0x19、TCS34725 0x29、INA219 0x45/0x44/0x41/0x40、BNO055 0x28/0x29、DHT20 0x38、BH1750 0x23，URM09 0x11 等全部由驱动处理。
- **接口域**：模拟量只有 P0–P3（ADC）；数字量 P0–P16、P19、P20；PWM P0–P16；I2C 选 SCL/SDA；UART 选 TX/RX（默认 TX=P16、RX=P15，波特率写在驱动里）；摇杆是 X/Y 模拟 + Z 数字三个接口。
- **每个设备独立**：110 个扩展各自有独立 ID、积木、生成器、toolbox.xml、元数据条目、ZIP 安装包；安装/卸载只影响该设备。
- **限制与边界**：所有驱动仅做静态/仿真验证，没有实物上板；5V 器件、超 3.3V 输入、窄脉冲轮询、预热、校准、多 UART 共用 UART(1) 等提醒写在各扩展 README 与设备说明里。

## 已完成 / 后续批次

**3.5.0 本轮（继续传感器板块，功能模块仍暂停）新增 36 个**：
- I2C 10 个：BME280（SEN0236）、BMP280 模块版（SEN0372）、BMP180（TOY0058）、TMP100（TOY0045）、BMP388（SEN0251 Gravity / SEN0371 模块）、BMI160（SEN0250）、CCS811（SEN0318）、VEML7700 环境光（SEN0228）、VEML6075 紫外线（SEN0303）。
- 模拟 16 个：pH 计 V2（SEN0161-V2）、浊度（SEN0189）、模拟防水土壤（SEN0308）、20A 电流（SEN0214）、水压（SEN0257）、电流转电压（SEN0262）、TS01 0–3V 红外测温（SEN0256）、锥形 pH（SEN0249）、薄膜压力 SEN0293–SEN0299 七个、甲醛 DAC（SEN0231）。
- 数字 4 个：数字晃动（SEN0289）、Mini 寻线（SEN0017）、8421 编码器 DFR0721（垂直）/ DFR0722（水平）。
- DHT 2 个：DHT11（DFR0067）、DHT22（SEN0137）——使用固件内置 dht 模块。
- UART 4 个：TF03 100m（SEN0328）、TF03 180m（SEN0329）、TF02（SEN0238）、24GHz 微波测距雷达（SEN0306，57600bps）。

**3.4.0（传感器 + 继电器）新增 34 个（历史）**：I2C 14（SHT20、SHT30、SHT31 Breakout、SHT31-DIS-F、SHT35、Si7021、DHT20、BH1750、MLX90614、ADXL345、LIS2DH、TCS34725、INA219、BNO055）；UART 10（A02YYUW、ME007YS、A01NYUB、URM07、URM06-UART、URM08-UART、TF Mini、TFmini Plus、PM2.5、红外 CO₂）；其他 10（Sharp 红外 4 路、ORP 计、pH Pro、TDS、JoyStick、DFR0332 风扇、DFR0144 四路 Relay Shield）。

**仍待后续（按可适配性再分批）**：
1. I2C 剩余：BME680（SEN0248/SEN0375）、BMX160（SEN0373）、VL53L0X/VL53L1X、PAJ7620U2、APDS9960 颜色挥手（SEN0187）、AS7341（SEN0364/0365）、电容指纹（SEN0348）、小 MU/HuskyLens、URM13（I2C 模式）等（部分需复杂初始化或固件）。
2. UART / RS485 剩余：URM13（SEN0352）、URM14/URM08-RS485（需收发器）、SEN0254 红外阵列（Modbus）、SEN0258 10DOF、RS01 毫米波雷达（SEN0489，RS485）、SEN0300/0301 防水超声波（触发式）、SEN0314 小 MU、SEN0305 HuskyLens、SEN0237 溶解氧、SEN0337 TOF Sense、SEN0001 URM37、SEN0149/0151/0152 等。
3. 模拟/数字剩余：电导率 EC（DFR0300）、溶解氧（SEN0237 模拟）、DS18B20/KIT0021（单总线）、SEN0160 称重、SEN0144 GP2Y10、DFR0143 MMA7361、SEN0178 FXLN83XX、SEN0241 巡线光敏（5V 输出）、IR 收发（DFR0094/0095/0107）、SEN0230/0235 编码器脉冲、SEN0101 TCS3200、SEN0203/0213/0240 心电/肌电/心率、SEN0170 风速（wiki 明确掌控板不可用，建议改 RS485 风速变送器）等。
4. 功能模块：按主人要求继续暂停（已适配的只有 DFR0605）；电磁阀 FIT0616/FIT0617 已向主人说明需 12V + 继电器，本轮未做；继电器板块里 DFR0222/DFR0289/DFR0290 为非直接适配（见逐条清单）。

## 全量逐条清单

> 状态是自动初筛 + 人工核对继电器/已适配项的结果：`待后续批次` 表示接口上有可能适配、尚未实现；`不直接适配` 多为板卡/扩展板/转接件/独立控制器。初筛之外的实际可行性会在对应批次逐条核对 wiki 后更新。

### ✅ 已适配（3.5.0）（110）

| SKU / 键 | 设备（wiki 标题） | 分类 | 状态/原因 |
| --- | --- | --- | --- |
| DFR0022 | DFR0022 模拟灰度传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0023 | DFR0023 LM35线性模拟温度传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0026 | DFR0026 模拟环境光线传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0027 | DFR0027 数字震动传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0028 | DFR0028 数字钢球倾角传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0029 | DFR0029 数字大按钮模块 V2 | 传感器 /  | 已适配（3.5.0） |
| DFR0030 | DFR0030 数字触摸传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0032 | DFR0032 数字蜂鸣器模块 | 传感器 /  | 已适配（3.5.0） |
| DFR0033 | DFR0033 数字贴片磁感应传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0034 | DFR0034 模拟声音传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0051 | DFR0051 模拟电压检测模块 | 传感器 /  | 已适配（3.5.0） |
| DFR0052 | DFR0052 模拟压电陶瓷震动传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0053 | DFR0053 60行程模拟直滑传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0054 | DFR0054 300度模拟旋转角度传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0058 | DFR0058 模拟多圈旋转角度传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0061 | DFR0061 JoyStick摇杆模块 | 传感器 /  | 已适配（3.5.0） |
| DFR0067 | DFR0067 DHT11数字温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| DFR0075 | DFR0075 ADKeyboard 模拟5按键模块 | 传感器 /  | 已适配（3.5.0） |
| DFR0076 | DFR0076 Flame sensor火焰传感器 V2 | 传感器 /  | 已适配（3.5.0） |
| DFR0332 | DFR0332 FAN Module风扇模块 | 传感器 /  | 已适配（3.5.0） |
| DFR0423 | DFR0423 自锁按钮模块 Self-Locking Switch | 传感器 /  | 已适配（3.5.0） |
| DFR0721 | DFR0721 8421 Encoder-Vertical | 传感器 /  | 已适配（3.5.0） |
| DFR0722 | DFR0722 8421 Encoder-Horizontal | 传感器 /  | 已适配（3.5.0） |
| SEN0013 | SEN0013 Sharp GP2Y0A02YK 红外测距传感器 20~150cm | 传感器 /  | 已适配（3.5.0） |
| SEN0014 | SEN0014 Sharp GP2Y0A21 红外测距传感器 10~80cm | 传感器 /  | 已适配（3.5.0） |
| SEN0017 | SEN0017 Mini寻线传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0018 | SEN0018 数字人体红外热释电运动传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0019 | SEN0019 红外数字避障传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0032 | SEN0032 ADXL345 三轴加速度角度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0042 | SEN0042 数字防跌落传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0043 | SEN0043 TEMT6000模拟环境光传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0085 | SEN0085 Sharp GP2Y0A710K 100-550cm 红外测距传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0097 | SEN0097 BH1750数字环境光传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0114 | SEN0114 Moisture Sensor土壤湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0121 | SEN0121 水分传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0132 | SEN0132 Gravity 模拟一氧化碳气体传感器 MQ7 | 传感器 /  | 已适配（3.5.0） |
| SEN0137 | SEN0137 高精度DHT22温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0143 | SEN0143 SHARP GP2D120X红外距离传感器 4-30cm | 传感器 /  | 已适配（3.5.0） |
| SEN0150 | SEN0150 URM06-UART 大功率超声波测距模块 | 传感器 /  | 已适配（3.5.0） |
| SEN0153 | SEN0153 URM07-UART单探头超低功耗超声波测距传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0165 | SEN0165 Analog ORP Meter 模拟ORP计 | 传感器 /  | 已适配（3.5.0） |
| SEN0169 | SEN0169 Analog pH Meter Pro 模拟pH计专业版 | 传感器 /  | 已适配（3.5.0） |
| SEN0172 | SEN0172 LX1972模拟环境光传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0175 | SEN0175 UV Sensor V1.0-ML8511紫外线传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0177 | SEN0177 PM2.5激光粉尘传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0185 | SEN0185 数字霍尔磁传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0189 | SEN0189 Turbidity sensor浊度传感器模块 | 传感器 /  | 已适配（3.5.0） |
| SEN0192 | SEN0192 Microwave sensor微波传感器模块 | 传感器 /  | 已适配（3.5.0） |
| SEN0206 | SEN0206 IR Thermometer Sensor-MLX90614 红外温度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0212 | SEN0212 Color Sensor-TCS34725 颜色传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0214 | SEN0214 20A电流传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0220 | SEN0220 Infrared CO2 Sensor 0-50000ppm Wide Range 二氧化碳传感器模块 | 传感器 /  | 已适配（3.5.0） |
| SEN0223 | SEN0223 电导开关传感器Conductivity Switch Sensor | 传感器 /  | 已适配（3.5.0） |
| SEN0224 | SEN0224 Gravity I2C LIS2DH 三轴加速度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0226 | SEN0226 Gravity I2C BMP280 气压温度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0227 | SEN0227 SHT20 I2C 防水型温湿传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0228 | SEN0228 Gravity Digital Ambient Light Sensor数字环境光传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0231 | SEN0231 甲醛传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0232 | SEN0232 模拟分贝计 | 传感器 /  | 已适配（3.5.0） |
| SEN0236 | SEN0236 BME280 Environmental Sensor | 传感器 /  | 已适配（3.5.0） |
| SEN0238 | SEN0238 DE-LIDAR TF01 One - Way RangeFinder Lidar | 传感器 /  | 已适配（3.5.0） |
| SEN0239 | SEN0239 漫反射红外线光电开关 | 传感器 /  | 已适配（3.5.0） |
| SEN0243 | SEN0243 URM08-UART Waterproof Sonar Range Finder | 传感器 /  | 已适配（3.5.0） |
| SEN0244 | SEN0244 模拟TDS传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0249 | SEN0249 模拟锥形pH计 | 传感器 /  | 已适配（3.5.0） |
| SEN0250 | SEN0250 Gravity BMI160 6轴惯性运动传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0251 | SEN0251 Gravity BMP388 Barometric Pressure Sensors 气压温度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0256 | SEN0256 TS01红外线温度传感器0-3V | 传感器 /  | 已适配（3.5.0） |
| SEN0257 | SEN0257 Water pressure sensor水压传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0259 | SEN0259 TF Mini LiDAR ToF 激光测距传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0262 | SEN0262 Current to Voltage Converter电流转电压传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0289 | SEN0289 数字晃动传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0291 | SEN0291 Gravity I2C数字功率计 | 传感器 /  | 已适配（3.5.0） |
| SEN0293 | SEN0293 SEN0294 SEN0295 SEN0296 SEN0297 SEN0298 SEN0299 薄膜压力传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0303 | SEN0303 VEML6075 UV sensor module VEML6075紫外线传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0304 | SEN0304 URM09 Ultrasonic Sensor Gravity I²C V1.0 超声波传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0306 | SEN0306 24GHz微波测距雷达 | 传感器 /  | 已适配（3.5.0） |
| SEN0307 | SEN0307 URM09 Ultrasonic Sensor Gravity Analog V1.0 超声波传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0308 | SEN0308 Gravity 模拟防水土壤湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0309 | SEN0309 TF Mini LiDAR ToF 激光测距传感器 TFmini Plus ToF 激光测距 12m | 传感器 /  | 已适配（3.5.0） |
| SEN0311 | SEN0311 A02YYUW 防水超声波传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0312 | SEN0312 ME007YS 防水超声波传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0313 | SEN0313 A01NYUB 防水超声波传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0318 | SEN0318 Gravity CCS811数字空气质量传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0328 | SEN0328 SKU SEN0329 TF03 ToF 激光测距 100m TF03 ToF 激光测距 180m | 传感器 /  | 已适配（3.5.0） |
| SEN0330 | SEN0330 SHT30 温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0331 | SEN0331 SHT31 温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0332 | SEN0332 SHT31-DIS-F 温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0333 | SEN0333 SHT35 温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0334 | SEN0334 Gravity SHT31数字温湿度传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0371 | SEN0371 BMP388 Digital pressure sensor module | 传感器 /  | 已适配（3.5.0） |
| SEN0372 | SEN0372 BMP280 Digital pressure sensor module | 传感器 /  | 已适配（3.5.0） |
| SEN0374 | SEN0374 BNO055 Intelligent 9-axis sensor module | 传感器 /  | 已适配（3.5.0） |
| SEN0497 | SEN0497 IIC 温湿度传感器-DHT20 | 传感器 /  | 已适配（3.5.0） |
| TOY0045 | TOY0045 TMP100 Temperature Sensor Gadgeteer Compatible | 传感器 /  | 已适配（3.5.0） |
| TOY0054 | TOY0054 Si7021 Temperature and humidity Sensor | 传感器 /  | 已适配（3.5.0） |
| TOY0058 | TOY0058 BMP180 大气压强传感器 | 传感器 /  | 已适配（3.5.0） |
| SEN0294 | 薄膜压力传感器 SEN0294（20g 触发，20g–6kg） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0295 | 薄膜压力传感器 SEN0295（20g 触发） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0296 | 薄膜压力传感器 SEN0296（20g–10kg） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0297 | 薄膜压力传感器 SEN0297（30g 触发） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0298 | 薄膜压力传感器 SEN0298（30g 触发） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0299 | 薄膜压力传感器 SEN0299（<20g 触发，20g–10kg+） | 传感器（薄膜压力系列 SEN0293–SEN0299 补充） / 压力传感器 | 已适配（3.5.0） |
| SEN0161-V2 | Gravity 模拟 pH 计 V2 | 传感器（SEN0161 同页的 V2 型号补充） / 水质传感器 | 已适配（3.5.0） |
| SEN0329 | TF03 ToF 激光测距（180m） | 传感器（SEN0328 同页的 180m 型号补充） / 激光传感器 | 已适配（3.5.0） |
| DFR0605 | DFR0605 Gravity 数字RGB全彩LED模块 | 功能模块 /  | 已适配（3.5.0） |
| DFR0017 | DFR0017 数字继电器模块 | 继电器 /  | 已适配（3.5.0） |
| DFR0144 | DFR0144 Relay Shield for Arduino V2.1 | 继电器 /  | 已适配（3.5.0） |
| DFR0473 | DFR0473 3V继电器模块 | 继电器 /  | 已适配（3.5.0） |
| SER0006 | DF9GMS 180° 微型舵机 | 其他（wiki 三板块之外） / 舵机 | 已适配（3.5.0） |

### 🟡 待后续批次（169）

| SKU / 键 | 设备（wiki 标题） | 分类 | 状态/原因 |
| --- | --- | --- | --- |
| DFR0760 | DFROBOT DFR0760 Gravity：中英文语音合成模块 产品资料 使用教程 | 传感器 /  | 待适配（后续批次） |
| DFR0024 | DFR0024 DS18B20数字温度传感器 | 传感器 /  | 待适配（后续批次） |
| DFR0066 | DFR0066 SHT1x数字温湿度传感器 | 传感器 /  | 待适配（后续批次） |
| DFR0094 | DFR0094 IR Receiver Module红外接收模块 | 传感器 /  | 待适配（后续批次） |
| DFR0095 | DFR0095 IR Transmitter Module红外发射模块 | 传感器 /  | 待适配（后续批次） |
| DFR0107 | DFR0107 IR Receiver Module红外无线遥控套件 | 传感器 /  | 待适配（后续批次） |
| DFR0143 | DFR0143 MMA7361三轴加速度传感器 | 传感器 /  | 待适配（后续批次） |
| DFR0188 | DFR0188 FlyMaple 惯导控制器 | 传感器 /  | 待适配（后续批次） |
| DFR0300 | DFR0300-H 模拟电导率计 K=10 | 传感器 /  | 待适配（后续批次） |
| DFR0515 | DFR0515 OSD Character Overlay Module | 传感器 /  | 待适配（后续批次） |
| DFR0558 | DFR0558 Digital High Temperature Sensor K-Type 数字K型高温传感器 | 传感器 /  | 待适配（后续批次） |
| FIT0449 | FIT0449 带功放喇叭模块Speaker | 传感器 /  | 待适配（后续批次） |
| KIT0021 | KIT0021 防水温度传感器 | 传感器 /  | 待适配（后续批次） |
| KIT0139 | KIT0139 投入式液位变送器 | 传感器 /  | 待适配（后续批次） |
| SEN0001 | SEN0001 URM37V5.0超声波测距传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0002 | SEN0002 URM04V2.0超声波测距传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0004 | SEN0004 SRF01超声波测距传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0005 | SEN0005 SRF02超声波测距传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0038 | SEN0038 A4WD 3PA 机器人小车专用编码器脉冲计数器套件 | 传感器 /  | 待适配（后续批次） |
| SEN0101 | SEN0101 TCS3200颜色传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0140 | SEN0140 10 DOF Sensor传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0144 | SEN0144 Sharp GP2Y10 空气质量传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0147 | SEN0147 Smart Grayscale Sensor 智能灰度传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0149 | SEN0149 URM06-RS485 大功率超声波测距模块 | 传感器 /  | 待适配（后续批次） |
| SEN0151 | SEN0151 URM06-PULSE 大功率超声波测距模块 | 传感器 /  | 待适配（后续批次） |
| SEN0152 | SEN0152 URM06-ANALOG 大功率超声波测距模块 | 传感器 /  | 待适配（后续批次） |
| SEN0158 | SEN0158 Positioning IR Camera 红外定位摄像头模块 | 传感器 /  | 待适配（后续批次） |
| SEN0159 | SEN0159 CO2 二氧化碳传感器模块 V2 | 传感器 /  | 待适配（后续批次） |
| SEN0160 | SEN0160 重量传感器模块 | 传感器 /  | 待适配（后续批次） |
| SEN0161 | SEN0161-V2 Gravity Analog pH Meter V2 模拟pH计V2 | 传感器 /  | 待适配（后续批次） |
| SEN0170 | SEN0170 风速传感器电压型 0-5V | 传感器 /  | 待适配（后续批次） |
| SEN0178 | SEN0178-SEN0181 FXLN83XX三轴加速度传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0186 | SEN0186 APRS气象站传感器套件 | 传感器 /  | 待适配（后续批次） |
| SEN0187 | SEN0187 颜色识别挥手传感器模块 | 传感器 /  | 待适配（后续批次） |
| SEN0202 | SEN0202 3D手势识别迷你传感器模块 | 传感器 /  | 待适配（后续批次） |
| SEN0203 | SEN0203 心率传感器heart rate sensor | 传感器 /  | 待适配（后续批次） |
| SEN0204 | SEN0204 液位传感器Liquid Level Sensor-XKC-Y25-T12V | 传感器 /  | 待适配（后续批次） |
| SEN0205 | SEN0205 液位传感器Liquid Level Sensor-FS-IR02 | 传感器 /  | 待适配（后续批次） |
| SEN0213 | SEN0213 单导联心电检测传感器heart rate monitor | 传感器 /  | 待适配（后续批次） |
| SEN0221 | SEN0221 角度传感器Hall angle sensor | 传感器 /  | 待适配（后续批次） |
| SEN0229 | SEN0229 5V直流水流发电机DC Water Turbine Generator 5V | 传感器 /  | 待适配（后续批次） |
| SEN0230 | SEN0230 增量式光电旋转编码器 - 400P R | 传感器 /  | 待适配（后续批次） |
| SEN0235 | SEN0235 360度编码器开关 | 传感器 /  | 待适配（后续批次） |
| SEN0237 | SEN0237 溶解氧传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0240 | SEN0240 肌电传感器 Analog EMG Sensor by OYMotion | 传感器 /  | 待适配（后续批次） |
| SEN0241 | SEN0241 Gravity tracker&light sensor 巡线&光敏传感器板 | 传感器 /  | 待适配（后续批次） |
| SEN0245 | SEN0245 VL53L0 Distance Ranging Sensor | 传感器 /  | 待适配（后续批次） |
| SEN0246 | SEN0246 URM08-RS485 Waterproof Sonar Range Finder | 传感器 /  | 待适配（后续批次） |
| SEN0248 | SEN0248 BME680 Environmental Sensor | 传感器 /  | 待适配（后续批次） |
| SEN0253 | SEN0253 BNO055+BMP280智能10轴绝对定向传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0254 | SEN0254 TC01 16x4红外线阵列温度传感器Modbus | 传感器 /  | 待适配（后续批次） |
| SEN0258 | SEN0258 10DOF Attitude Sensor | 传感器 /  | 待适配（后续批次） |
| SEN0264 | SEN0264 TS01红外线温度传感器4-20mA | 传感器 /  | 待适配（后续批次） |
| SEN0285 | SEN0285 Gesture&Touch Sensor V1.0手势识别及触摸传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0290 | SEN0290 闪电传感器 Lightning Sensor | 传感器 /  | 待适配（后续批次） |
| SEN0300 | SEN0300 Water-proof Ultrasonic Sensor ULS | 传感器 /  | 待适配（后续批次） |
| SEN0301 | SEN0301 Water-proof Ultrasonic Sensor ULA | 传感器 /  | 待适配（后续批次） |
| SEN0302 | SEN0302 VL53L1X TOF Laser-ranging sensor | 传感器 /  | 待适配（后续批次） |
| SEN0305 | SEN0305 Gravity HUSKYLENS 人工智能摄像头 | 传感器 /  | 待适配（后续批次） |
| SEN0314 | SEN0314 小MU视觉传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0315 | SEN0315 Gravity PAJ7620U2 Gesture Sensor 手势识别传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0321 | SEN0321 Gravity IIC Ozone Sensor 0-10PPM 臭氧传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0322 | SEN0322 Gravity IIC Oxygen Sensor 0-25%vol 氧气传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0337 | SEN0337 TOF Sense激光测距 5m | 传感器 /  | 待适配（后续批次） |
| SEN0348 | SEN0348 电容式指纹识别传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0352 | SEN0352 URM13 Ultrasonic Sensor | 传感器 /  | 待适配（后续批次） |
| SEN0358 | SEN0358 URM14 RS485 Ultrasonic Sensor 防水超声波传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0364 | SEN0364 Gravity:AS7341可见光谱传感器 | 传感器 /  | 待适配（后续批次） |
| SEN0365 | SEN0365 AS7341可见光谱传感器-breakout | 传感器 /  | 待适配（后续批次） |
| SEN0373 | SEN0373 BMX160 9-axis sensor module | 传感器 /  | 待适配（后续批次） |
| SEN0375 | SEN0375 BME680 Environmental Sensor module | 传感器 /  | 待适配（后续批次） |
| SEN0489 | SEN0489 RS01毫米波雷达测距传感器 | 传感器 /  | 待适配（后续批次） |
| TEL0140 | TEL0140/TEL0142 Gravity 数字量无线开关 | 传感器 /  | 待适配（后续批次） |
| TOY0035 | TOY0035 Gadgeteer LSM303电子罗盘传感器 | 传感器 /  | 待适配（后续批次） |
| TOY0044 | TOY0044 UV Sensor Gadgeteer Compatible | 传感器 /  | 待适配（后续批次） |
| TOY0048 | TOY0048 Gradienter水平仪 Gadgeteer Compatible | 传感器 /  | 待适配（后续批次） |
| DFR0013 | DFR0013 IIC TO GPIO模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0057 | DFR0057 SDB V2.0 传感器驱动板 | 功能模块 /  | 待适配（后续批次） |
| DFR0063 | DFR0063 IIC LCD1602 display module 兼容Gadgeteer | 功能模块 /  | 待适配（后续批次） |
| DFR0064 | DFR0064 386AMP Module音频放大模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0071 | DFR0071 SD Module | 功能模块 /  | 待适配（后续批次） |
| DFR0090 | DFR0090 SPI LED模块 兼容Arduino | 功能模块 /  | 待适配（后续批次） |
| DFR0091 | DFR0091 SPI LCD12864 模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0116 | DFR0116 USBtinyISP下载器 | 功能模块 /  | 待适配（后续批次） |
| DFR0117 | DFR0117 EEPROM数据存储模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0151 | DFR0151 DS1307 Real Time Clock Module V1.1 | 功能模块 /  | 待适配（后续批次） |
| DFR0154 | DFR0154 IIC TWI LCD2004液晶模块 Arduino兼容 | 功能模块 /  | 待适配（后续批次） |
| DFR0189 | DFR0189 ASR Board 语音识别控制板 | 功能模块 /  | 待适配（后续批次） |
| DFR0202 | DFR0202 8*8 LED RGB Matrix | 功能模块 /  | 待适配（后续批次） |
| DFR0231 | DFR0231-H Gravity UART & I2C NFC近场通讯模块 V1.0 | 功能模块 /  | 待适配（后续批次） |
| DFR0233 | DFR0233 传感器数据采集模块 转RS485输出 | 功能模块 /  | 待适配（后续批次） |
| DFR0299 | DFR0299 DFPlayer Mini模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0316 | DFR0316 MCP3424 18-Bit ADC 4 Channel with Programmable Gain Amplifier 可编程4通道18位ADC模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0360 | DFR0360 XSP－ Arduino二合一编程器 | 功能模块 /  | 待适配（后续批次） |
| DFR0411 | DFR0411 130 DC Motor pack电机风扇模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0438 | DFR0438 Bright LED 高亮LED模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0439 | DFR0439 彩色LED灯带 | 功能模块 /  | 待适配（后续批次） |
| DFR0440 | DFR0440 Vibration 微型振动模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0448 | DFR0448 暖白色LED灯带 | 功能模块 /  | 待适配（后续批次） |
| DFR0459 | DFR0459 8x8 RGB LED Matrix | 功能模块 /  | 待适配（后续批次） |
| DFR0461 | DFR0461 8x8 RGB全彩LED柔性点阵屏 | 功能模块 /  | 待适配（后续批次） |
| DFR0462 | DFR0462 8x32 RGB全彩LED柔性点阵屏 | 功能模块 /  | 待适配（后续批次） |
| DFR0463 | DFR0463 16x16 RGB全彩LED柔性点阵屏 | 功能模块 /  | 待适配（后续批次） |
| DFR0469 | DFR0469 Gravity I2C SD2405 RTC 实时时钟模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0471 | DFR0471 32x16 RGB LED Matrix - 6mm pitch | 功能模块 /  | 待适配（后续批次） |
| DFR0472 | DFR0472 32x32 RGB LED Matrix - 4mm pitch | 功能模块 /  | 待适配（后续批次） |
| DFR0474 | DFR0474 Gravity Flashing colour LED | 功能模块 /  | 待适配（后续批次） |
| DFR0486 | DFR0486 Gravity I2C OLED-2864显示屏 | 功能模块 /  | 待适配（后续批次） |
| DFR0499 | DFR0499 64x64 RGB LED Matrix - 3mm pitch | 功能模块 /  | 待适配（后续批次） |
| DFR0503 | DFR0503 嵌入式热敏打印机 | 功能模块 /  | 待适配（后续批次） |
| DFR0504 | DFR0504 模拟量隔离模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0516 | DFR0516 双模风扇模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0520 | DFR0520 Dual Digital Pot 100K双路数字电位器 | 功能模块 /  | 待适配（后续批次） |
| DFR0529 | DFR0529 2.2 inch TFT LCD Display SPI接口 | 功能模块 /  | 待适配（后续批次） |
| DFR0534 | DFR0534 Voice Module | 功能模块 /  | 待适配（后续批次） |
| DFR0552 | DFR0552 12-Bit I2C DAC Module | 功能模块 /  | 待适配（后续批次） |
| DFR0553 | DFR0553 I2C 16-Bit ADC Module | 功能模块 /  | 待适配（后续批次） |
| DFR0555 | DFR0555\DF0556\DFR0557 Gravity LCD1602 Module V1.0 LCD1602模块 IIC接口 | 功能模块 /  | 待适配（后续批次） |
| DFR0563 | DFR0563 Gravity 3.7V Li Battery Fuel Gauge 3.7V锂电池电量计 | 功能模块 /  | 待适配（后续批次） |
| DFR0565 | DFR0565 数字量隔离模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0576 | DFR0576 Gravity-I2C Multiplexer Module I2C扩展模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0597 | DFR0597 7x71 Flexible RGB LED Matrix | 功能模块 /  | 待适配（后续批次） |
| DFR0620 | DFR0620 ESP-EYE开发板 | 功能模块 /  | 待适配（后续批次） |
| DFR0627 | DFR0627 IIC to dual UART module | 功能模块 /  | 待适配（后续批次） |
| DFR0641 | DFR0641 DS3231M MEMS RTC实时时钟模块 | 功能模块 /  | 待适配（后续批次） |
| DFR0645 | DFR0645-G DFR0645-R 4-Digital LED Segment Display Module | 功能模块 /  | 待适配（后续批次） |
| DFR0646 | DFR0646-G DFR0646-R 8-Digital LED Segment Display Module | 功能模块 /  | 待适配（后续批次） |
| DFR0715 | DFR0715 Gravity：I2C 离线语音识别模块 | 功能模块 /  | 待适配（后续批次） |
| FIT0021 | FIT0021 LCD12864点阵液晶显示器兼容Arduino | 功能模块 /  | 待适配（后续批次） |
| FIT0259 | FIT0259 记忆合金驱动器-Dash4 | 功能模块 /  | 待适配（后续批次） |
| FIT0328 | FIT0328 2.7英寸12864OLED液晶显示模块兼容Arduino | 功能模块 /  | 待适配（后续批次） |
| FIT0612 | FIT0612 FIT0613 RGB LED 彩色灯带 2米 带3M背胶-黑 白 | 功能模块 /  | 待适配（后续批次） |
| FIT0616 | FIT0616 FIT0617 电磁阀门-DN15 DN20 | 功能模块 /  | 待适配（后续批次） |
| T:Gravity OBLOQ - IoT Module 物联网模块 IIC版本 | Gravity OBLOQ - IoT Module 物联网模块 IIC版本 | 功能模块 /  | 待适配（后续批次） |
| SEN0117 | SEN0117 Speech Synthesizer Bee语音合成模块 | 功能模块 /  | 待适配（后续批次） |
| SEN0197 | SEN0197 Voice Recorder-ISD1820录放音模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0005 | TEL0005 APC220 USB无线数传1000米传输距离 | 功能模块 /  | 待适配（后续批次） |
| TEL0023 | TEL0023 Bluetooh Bee V2 | 功能模块 /  | 待适配（后续批次） |
| TEL0026 | TEL0026 DF-BluetoothV3蓝牙串口模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0037 | TEL0037 Arduino 2.4G 无线程序下载模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0067 | TEL0067 Wifi Bee无线模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0070 | TEL0070 Multiplexer 多功能转换器 | 功能模块 /  | 待适配（后续批次） |
| TEL0073 | TEL0073 BLE-Link 蓝牙4.0无线通讯模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0080 | TEL0080 ID01 UHF RFID Reader-USB 远距离RFID标签读卡器 | 功能模块 /  | 待适配（后续批次） |
| TEL0081 | TEL0081 ID01 UHF RFID Reader-RS485 远距离RFID标签读卡器 | 功能模块 /  | 待适配（后续批次） |
| TEL0082 | TEL0082 ID01 UHF RFID Reader-UART 远距离RFID标签读卡器 | 功能模块 /  | 待适配（后续批次） |
| TEL0083 | TEL0083-A GPS接收器 5Hz刷新频率 | 功能模块 /  | 待适配（后续批次） |
| TEL0084 | TEL0084 BLEmicro | 功能模块 /  | 待适配（后续批次） |
| TEL0086 | TEL0086 BLEMicro EVB V2.0 | 功能模块 /  | 待适配（后续批次） |
| TEL0087 | TEL0087 USBBLE-LINK V1.0 Bluno无线下载适配器 | 功能模块 /  | 待适配（后续批次） |
| TEL0092 | TEL0092 WiFi Bee-ESP8266 无线模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0094 | TEL0094 V.KEL GPS模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0103 | TEL0103 WifiIO-MT7681模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0107 | TEL0107 WiFiBee 进阶使用指南 | 功能模块 /  | 待适配（后续批次） |
| TEL0112 | TEL0112 Gravity 315MHz无线射频接收模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0113 | TEL0113 Gravity A6 GSM&GPRS Module | 功能模块 /  | 待适配（后续批次） |
| TEL0114 | TEL0114 LoRa MESH Radio Module-433MHZ | 功能模块 /  | 待适配（后续批次） |
| TEL0115 | TEL0115 LoRa Radio Module-868MHZ | 功能模块 /  | 待适配（后续批次） |
| TEL0116 | TEL0116 LoRa Radio Module-433MHZ | 功能模块 /  | 待适配（后续批次） |
| TEL0117 | TEL0117 LoRa MESH Radio Module-868MHZ | 功能模块 /  | 待适配（后续批次） |
| TEL0118 | TEL0118 Gravity OBLOQ - IoT Module 物联网模块 | 功能模块 /  | 待适配（后续批次） |
| TEL0120 | TEL0120 DFRobot BLE4.1 Module | 功能模块 /  | 待适配（后续批次） |
| TOY0005 | TOY0005 OLED 2828 color display module .NET Gadgeteer Compatible | 功能模块 /  | 待适配（后续批次） |
| TOY0006 | TOY0006 OLED 9664 color display module .NET Gadgeteer Compatible | 功能模块 /  | 待适配（后续批次） |
| TOY0007 | TOY0007 OLED 2864 display module .NET Gadgeteer Compatible | 功能模块 /  | 待适配（后续批次） |
| TOY0008 | TOY0008 DFRduino Player MP3播放模块 | 功能模块 /  | 待适配（后续批次） |
| TOY0032 | TOY0032 GSM GPRS Module 通信模块 Gadgeteer Compatible | 功能模块 /  | 待适配（后续批次） |
| DFR0615 | : DFR0615 10.1 inch 800x1280 IPS Display | 功能模块 /  | 待适配（后续批次） |
| T:Ws2812 RGB灯 | Ws2812 RGB灯 | 功能模块 /  | 待适配（后续批次） |

### ⛔ 不直接适配（48）

| SKU / 键 | 设备（wiki 标题） | 分类 | 状态/原因 |
| --- | --- | --- | --- |
| DFR0308 | DFR0308 DTMF扩展板 V1.0 | 传感器 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0577 | DFR0577 Gravity IO Expansion Shield for PyBoar | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0009 | DFR0009 LCD Keypad Shield Arduino兼容 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0015 | DFR0015 XBee扩展板 Arduino兼容 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0019 | DFR0019 Proto Shield 原型开发板 兼容Arduino | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0062 | DFR0062 WiiChuck转接器 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0165 | DFR0165 Mega传感器扩展板V2 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0177 | DFR0177 中文语音识别扩展板 v1.1 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0210 | DFR0210 Bees shield 兼容Arduino | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0259 | DFR0259 RS485扩展板 RS485 Shield | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0265 | DFR0265 IO 传感器扩展板 V7.1 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0270 | DFR0270 Bluno Accessory Shield 扩展板 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0273 | DFR0273 Speech Synthesis Shield中英文语音合成模块 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0287 | DFR0287 LCD12864 shield 兼容Arduino | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0312 | DFR0312 Raspberry Pi GPIO Extension Board V1.0树莓派扩展版 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0327 | DFR0327 Arduino Expansion Shield for Raspberry Pi B+ 树莓派B+扩展板 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0342 | DFR0342 W5500 Ethernet with POE Mainboar | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0347 | DFR0347 2.8 TFT Touch Shield with 4MB Flash for Arduino and mbe | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0348 | DFR0348 3.5 TFT Touch Shield with 4MB Flash for Arduino and mbe | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0356 | DFR0356 Bluno Beetle Shield V1.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0370 | DFR0370 CAN-BUS Shield V2 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0371 | DFR0371 IO Expansion Shield for Bluno M3 扩展板 V2.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0375 | DFR0375 Cookie-IO Expansion Shield V2 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0382 | DFR0382 LED Keypad Shield V1.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0387 | DFR0387 TELEMATICS LCD SHIELD V1.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0412 | DFR0412 Gravity IO Expansion Shield For DFRduino M0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0420 | DFR0420 Audio Shield for DFRduino M0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0505 | DFR0505 DFR0572 SIM7000 Arduino NB-IoT LTE GPRS 扩展板 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0506 | DFR0506 7 HDMI Display with Capacitive Touchscreen V2.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0518 | DFR0518 Micro Mate多功能微型扩展板 兼容Gravity | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0578 | DFR0578 IO Expansion Shield for OpenMV Cam M7 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0626 | DFR0626 MCP23017 IIC to 16 digital IO expansion module | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0684 | DFR0684 LattePanda V1 RS485接口扩展板 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0734 | DFR0734 LattePanda V1 RS232接口扩展版 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| FIT0511 | FIT0511 Cable Adapter Module 4线传感器转接板 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0002 | TEL0002 Bluetooth CSR 4.0 Dongle 蓝牙4.0适配器 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0044 | TEL0044 DFRduino GPS Shield-LEA-5H | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0047 | TEL0047 wifi shield V2.2低功耗Wifi扩展板 支持b g n | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0051 | TEL0051 GPS GPRS GSM 扩展板 V3.0 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0075 | TEL0075 RF Shield 315MHz接收模块 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0078 | TEL0078 WIFI Shield V3 PCB Antenna WIFI扩展板 V3 PCB天线 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0079 | TEL0079 WIFI Shield V3 RPSMA WIFI扩展板 V3 PRSMA接口 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0089 | TEL0089 SIM800C GPRS GSM Shield V2.0通信模块 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0097 | TEL0097 SIM808 GPS GPRS GSM Shield V1.0通信模块 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0108 | TEL0108 Bluetooth CSR 4.0 Dongle 蓝牙4.0适配器 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| TEL0124 | TEL0124 SIM7600CE-T 4G LTE Shield V1.0 通信模块 | 功能模块 /  | 不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动） |
| DFR0222 | DFR0222 X-Board继电器 | 继电器 /  | 不直接适配：X-Board 网络继电器（自带 Atmel MCU + W5100 网口） |
| DFR0289 | DFR0289 RLY-8-POE-USB V1.0 POE and USB Controlled 8 Channels 12A Relay Controller | 继电器 /  | 不直接适配：POE/USB 8 路网络继电器控制器（上位机/USB） |

### ❓ 资料缺失/下架（35）

| SKU / 键 | 设备（wiki 标题） | 分类 | 状态/原因 |
| --- | --- | --- | --- |
| SEN0465 | SEN0465_Gravity_气体传感器_I2C_UART | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| T:??? 9轴气压姿态传感器 即将公布。。。 | ??? 9轴气压姿态传感器 即将公布。。。 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0049 | DFR0049 模拟气体传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0006 | SEN0006 SRF05超声波测距传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0007 | SEN0007 SRF08超声波测距传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0008 | SEN0008 SRF10超声波测距传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0072 | SEN0072 CMPS10带倾斜补偿电子罗盘 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0073 | SEN0073 9自由度惯性导航传感器- Razor IMU | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0218 | SEN0218 URM11V1.0超声波测距传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0219 | SEN0219 Infrared CO2 Sensor 0-5000ppm 二氧化碳传感器模块 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0233 | SEN0233 Arduino空气质量监测仪 - PM2.5, 温湿度 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0252 | SEN0252 BMX160+BMP388 10轴传感器 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| SEN0292 | SEN0292 Multi touch control panel多点触控板 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| T:SENXXXX 针刺型pH meter pH计 | SENXXXX 针刺型pH meter pH计 | 传感器 /  | 资料缺失/已下架（wiki 空页或 404） |
| T:DFR Gravity IO Expansion HAT for Raspber | DFR Gravity IO Expansion HAT for Raspberry Pi | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0012 | DFR00126 频谱分析模块 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0258 | DFR0258 RS232扩展板 RS232 Shiel | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0269 | DFR0269 CAN-BUS Shiel | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0293 | DFR0293 ASR Shield 语音识别语音播放扩展板 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0311 | DFR0311 Arduino Expansion Shield for Raspberry Pi B+ 树莓派B+扩展板 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0334 | DFR0334 GPIO Shield for Arduino V1.0 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0374 | DFR0374 DFR0936 1602 RGB LCD Display Expansion Board | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0460 | DFR0460 64x32 RGB LED Matrix - 4mm pitch | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0464 | DFR0464 DFR0554 Gravity LCD1602 RGB Backlight Module 彩色背光液晶屏 IIC接口 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0467 | DFR0467 Smart Camera Module | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0502 | DFR0502 Gravity IO Expansion & Motor Driver Shiel | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0526 | DFR0526 IO Expansion Shield for WuHan | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0540 | DFR0540 HDMI Adapter A To A | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0541 | DFR0541 HDMI Adapter A To C | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0598 | DFR0598 12x48 Flexible RGB LED Matrix | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0606 | DFR0606 Gravity 全彩4x4x4光立方 | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| TEL0111 | TEL0111 ESP3212 WiFiBluetooth Module | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| TOY0020 | TOY0020 SD2403 Real-Time clock Module .NET Gadgeteer Compatible | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| TOY0021 | TOY0021 SD2405 Real-Time clock Module .NET Gadgeteer Compatible | 功能模块 /  | 资料缺失/已下架（wiki 空页或 404） |
| DFR0290 | DFR0290 RLY-8-POE-RS485 V1.0 POE and RS485 Controlled 8 Channels 12A Relay Controller | 继电器 /  | 资料缺失/已下架（wiki 空页或 404） |


# DFRobot 独立扩展包（mPython 0.8.8 自制扩展）

**每个设备一个独立扩展，互不融合。** 本目录由 `scripts/build-dfrobot-extension.mjs` 根据 `src/dfrobot/` 自动生成；当前 **3.5.0** 提供 **110 个设备扩展 / 321 个积木**，全部支持 `master: mPython,mPython_V3`。

> 范围：DFRobot wiki「传感器 / 功能模块 / 继电器」三板块共 408 条导航、353 个唯一键；当前已适配 **110 个**（三板块内 101 个 + 板外/同页系列补充 9 个：SER0006、SEN0161-V2、SEN0329、SEN0294–SEN0299）。**剩下 169 个待后续、48 个初筛不直接适配、35 个资料缺失/待公布**，逐条见 [../../docs/DFRobot-适配总表.md](../../docs/DFRobot-适配总表.md)。功能模块板块与电磁阀按主人要求暂停（仅已适配的 DFR0605 保留）。

## 快速安装（单个设备）

1. **完全退出 mPython**（任务栏/托盘都不要留）。
2. 在 `packages/` 里找到要装的设备，例如 `dfrobot_sht31.zip`，解压到任意文件夹。
3. 双击 `install.cmd`。脚本只登记这个设备，先备份 `block_other_data.json`、保留你已有的其它自制扩展，重复安装不会重复登记。
4. 重新打开 mPython →「扩展」→ 找到这个扩展（名称为「设备名（SKU）」）。
5. 卸载：运行该包解压目录里的 `uninstall.cmd`，只移除这个设备。

也可以把整个 `dfrobot-mpython-extensions-collection.zip` 解压（里面是 110 个独立 ZIP + 本说明），按需挑单个安装。`packages/` 里每个 ZIP 相互独立，**不要**把多个 ZIP 直接覆盖到同一个目录安装——每个包有自己的 `block_other_data.json`。

如果想让 mPython「扩展」列表一次出现全部 110 个（它们仍是 110 条独立扩展）：在本目录双击 `install.cmd`，它按根 `block_other_data.json` 安装全部；`uninstall.cmd` 移除全部。**本机真实 mPython 用户目录尚未安装本批次**，安装脚本只在隔离的临时用户目录验证过。

## 3.3.0 的 40 个扩展

| 类别 | 设备（SKU） | 默认接口 | 备注 |
| --- | --- | --- | --- |
| I2C 传感器 | SHT31（SEN0334） | SCL P19 / SDA P20 | 自动探测 0x45→0x44 |
| I2C 传感器 | BMP280（SEN0226） | SCL P19 / SDA P20 | 自动探测 0x76→0x77 |
| I2C 传感器 | URM09（SEN0304） | SCL P19 / SDA P20 | 地址 0x11 |
| 模拟 | LM35（DFR0023） | P0 | wiki 警告 ESP32 ADC 不准，仅作相对趋势 |
| 模拟 | 模拟环境光线（DFR0026） | P0 | 用 3.3V 供电，信号 ≤3.3V |
| 模拟 | 模拟声音（DFR0034） | P0 | 增益可调；防超 3.3V |
| 模拟 | 模拟电压检测 V2（DFR0051） | P0 | 读数 ×5；掌控板量程约 16.5V |
| 模拟 | 压电陶瓷震动（DFR0052） | P0 | 敲击瞬间电压可能超 3.3V，需限幅 |
| 模拟 | 60 行程直滑（DFR0053） | P0 | 输出 0–3.3V 电压 |
| 模拟 | 300° 旋转角度 V1（DFR0054） | P0 | 输出 0–3.3V 电压 |
| 模拟 | 多圈旋转角度 V2（DFR0058） | P0 | 输出 0–3.3V 电压 |
| 模拟 | 模拟灰度（DFR0022） | P0 | 明亮/反光环境效果差 |
| 模拟 | 火焰（DFR0076） | P0 | 3.3V 供电，防超 3.3V |
| 模拟 | ADKeyboard 五按键（DFR0075） | P0 | 返回 0–4，-1 未按；阈值需实测校准 |
| 模拟 | LX1972 环境光（SEN0172） | P0 | 3.3V 供电，信号 ≤3.3V |
| 模拟 | TEMT6000 环境光（SEN0043） | P0 | 3.3V 供电，信号 ≤3.3V |
| 模拟 | ML8511 紫外线（SEN0175） | P0 | 0.99–2.8V ⇒ 0–15 mW/cm² |
| 模拟 | 土壤湿度（SEN0114） | P0 | 越湿读数越大；0–2.3V |
| 模拟 | 水分传感器（SEN0121） | P0 | 3.3V 供电，0–3.0V |
| 模拟 | MQ-7 一氧化碳（SEN0132） | P0 | 原始读数；需预热，ppm 需标定 |
| 模拟 | URM09 模拟超声波（SEN0307） | P0 | 距离 = raw×520/4095（2–500cm） |
| 模拟 | 模拟声级计（SEN0232） | P0 | 分贝 = 电压×50（0.6–2.6V ⇒ 30–130dBA） |
| 数字 | 震动（DFR0027） | P8 | 平时高、震动低脉冲（可能漏检） |
| 数字 | 钢球倾角（DFR0028） | P8 | 倾斜触发高电平（以实测为准） |
| 数字 | 大按钮 V2（DFR0029） | P8 | 按下高电平 |
| 数字 | 触摸（DFR0030） | P8 | 触摸高电平 |
| 数字 | 磁感应（DFR0033） | P8 | wiki 前后对电平表述冲突，请实测 |
| 数字 | 自锁按钮（DFR0423） | P8 | 按一下锁存，再按释放 |
| 数字 | 人体红外（SEN0018） | P8 | 有人活动输出高；输出约 4V，建议 3.3V 供电 |
| 数字 | 红外避障（SEN0019） | P8 | 平时高、检测到目标低；5V 供电注意电平 |
| 数字 | 防跌落（SEN0042） | P8 | 2–10cm 低电平 |
| 数字 | 霍尔（SEN0185） | P8 | 平时低，磁性靠近高 |
| 数字 | 微波运动（SEN0192） | P8 | 5V 供电；检测到移动由高变低约 0.5s，注意电平 |
| 数字 | 电导开关（SEN0223） | P8 | 导电接触高电平 |
| 数字 | 光电开关（SEN0239） | P8 | 0=无检测物，1=检测到；3–5V |
| 执行器 | DFR0473 3V 继电器 | P8 | 高≥2.8V 吸合；强电操作需成人断电接线 |
| 执行器 | DFR0017 数字继电器 | P8 | wiki 标 5V TTL，3.3V 可能吸合不牢 |
| 执行器 | DF9GMS 舵机（SER0006） | P9 (PWM) | 0–180° 驱动内钳位；4.8V 外供共地 |
| 执行器 | DFR0605 RGB 灯 | P13 | WS2812 单总线，1–100 灯珠；可级联 |
| 输出 | DFR0032 数字蜂鸣器 | P8 | 高电平发声；wiki 标 +5V，注意电平 |

## 3.4.0 新增 34 个（传感器 + 继电器；功能模块暂停）

| 类别 | 设备（SKU） | 接口 | 要点 |
| --- | --- | --- | --- |
| I2C | SHT20（SEN0227） | SCL/SDA 默认 P19/P20 | 0x40；0xF3/0xF5；防水探头 |
| I2C | SHT30（SEN0330）/ SHT31（SEN0331）/ SHT31-DIS-F（SEN0332）/ SHT35（SEN0333） | SCL/SDA | Breakout 6Pin；地址 0x44/0x45 自动探测；各自独立扩展 |
| I2C | Si7021（TOY0054） | SCL/SDA | 0x40；0xE3/0xE5；3.3V |
| I2C | DHT20（SEN0497） | SCL/SDA | 0x38；0xAC 0x33 0x00 触发；80ms |
| I2C | BH1750（SEN0097） | SCL/SDA | 0x23；连续高分辨率，等待 180ms；照度=raw/1.2 |
| I2C | MLX90614（SEN0206/SEN0263） | SCL/SDA | 0x5A；物体 0x06、环境 0x07；0.02K/LSB |
| I2C | ADXL345（SEN0032） | SCL/SDA | 0x53；±2g 10-bit；0.00390625 g/LSB |
| I2C | LIS2DH（SEN0224） | SCL/SDA | 0x18/0x19；100Hz；1mg/LSB |
| I2C | TCS34725（SEN0212） | SCL/SDA | 0x29；RGBC 16 位原始值；不控制模块 LED |
| I2C | INA219 功率计（SEN0291） | SCL/SDA | 0x45/0x44/0x41/0x40；按 0.1Ω 采样电阻换算 V/mA/mW |
| I2C | BNO055（SEN0374） | SCL/SDA | 0x28/0x29；NDOF；heading/roll/pitch/温度；需磁校准 |
| UART | A02YYUW（SEN0311） | TX/RX 默认 P16/P15 | 9600；0xFF 帧；mm；3–450cm |
| UART | ME007YS（SEN0312） | TX/RX | 9600；0xFF 帧；mm；28–450cm |
| UART | A01NYUB（SEN0313） | TX/RX | 9600；0xFF 帧；mm；28–750cm |
| UART | URM07（SEN0153） | TX/RX | 19200；URM 命令帧；cm；20–750cm |
| UART | URM06-UART（SEN0150） | TX/RX | 19200；URM 命令帧；mm；6–12V 供电 |
| UART | URM08-UART（SEN0243） | TX/RX | 19200；URM 命令帧；cm；6–12V 供电 |
| UART | TF Mini（SEN0259） | TX/RX | 115200；0x59 0x59 帧；距离 cm、信号强度 |
| UART | TFmini Plus（SEN0309） | TX/RX | 115200；同 TFmini 帧；距离 cm、信号强度 |
| UART | PM2.5（SEN0177） | TX/RX | 9600；32 字节 0x42 0x4D 帧；PM1.0/2.5/10；5V 独立供电 |
| UART | 红外 CO₂（SEN0220） | TX/RX | 9600；FF 01 86 ... 命令；ppm；预热 3 分钟 |
| 模拟 | Sharp GP2Y0A02YK（SEN0013） | P0–P3，默认 P0 | 20–150cm；5V 供电，输出需分压 |
| 模拟 | Sharp GP2Y0A21（SEN0014） | P0–P3 | 10–80cm；公式按 10 位 ADC 换算 |
| 模拟 | Sharp GP2D120X（SEN0143） | P0–P3 | 4–30cm；输出需分压 |
| 模拟 | Sharp GP2Y0A710K（SEN0085） | P0–P3 | 100–550cm；5P 接口 |
| 模拟 | ORP 计（SEN0165） | P0–P3 | 公式来自 wiki（OFFSET=0）；mV |
| 模拟 | pH 计 Pro（SEN0169） | P0–P3 | pH=3.5×V，默认 Offset=0；需标准液校准 |
| 模拟 | TDS（SEN0244） | P0–P3 | 多项式公式；ppm；未做温度补偿（按 25℃） |
| 自定义 | JoyStick（DFR0061） | X/Y 模拟 + Z 数字 | 原始 ADC 0–4095；按键 0/1 |
| 执行器 | DFR0332 风扇 | PWM，默认 P8 | write_analog 0–1023；3–6V 风扇 |
| 执行器 | DFR0144 四路 Relay Shield | P2/P7/P8/P10 默认 | ⚠ Arduino Shield，7–12V 供电，5V 控制电平未在 3.3V 验证 |

## 3.5.0 新增 36 个（继续传感器板块；功能模块与电磁阀仍暂停）

| 类别 | 设备（SKU） | 接口 | 要点 |
| --- | --- | --- | --- |
| I2C | BME280（SEN0236） | SCL/SDA 默认 P19/P20 | 0x76/0x77，ID 0x60；温度/湿度/气压（Bosch 浮点补偿，含 H1–H6） |
| I2C | BMP280 模块版（SEN0372） | SCL/SDA | 0x76/0x77；与 SEN0226 同芯片 |
| I2C | BMP180（TOY0058） | SCL/SDA | 固定 0x77；OSR=0；wiki 标 5V 供电 |
| I2C | TMP100（TOY0045） | SCL/SDA | 0x48–0x4F 自动扫描；12 位 0.0625℃ |
| I2C | BMP388 Gravity（SEN0251）/ 模块（SEN0371） | SCL/SDA | 0x76/0x77，ID 0x50；Bosch/PX4 整数补偿；300–1250hPa |
| I2C | BMI160（SEN0250） | SCL/SDA | 0x68/0x69，ID 0xD1；±2g / ±125°/s，100Hz；6 个读数 |
| I2C | CCS811（SEN0318） | SCL/SDA | 0x5A/0x5B，ID 0x81；eCO2/TVOC；首次更新等 1.1s，预热约 15s |
| I2C | VEML7700（SEN0228） | SCL/SDA | 0x10；100ms/×1；0.0672 lx/ct（0.0042×(800/100)×(2/1)） |
| I2C | VEML6075（SEN0303） | SCL/SDA | 0x10，ID 0x26；100ms+high dynamic；UVA/UVB/UVI（经验系数） |
| 模拟 | pH V2（SEN0161-V2） | P0–P3 | 0–3.0V；默认曲线 1.500V≈pH7、2.032V≈pH4；需标准液校准 |
| 模拟 | 浊度（SEN0189） | P0–P3 | A 档；输出电压；5V 下 0–4.5V 需分压，3.3V 供电仅相对比较 |
| 模拟 | 防水土壤（SEN0308） | P0–P3 | 0–2.9V；输出电压；12 位 ADC 需自行定标 |
| 模拟 | 20A 电流（SEN0214） | P0–P3 | 5V 供电、2.5V 零点/100mV/A；需分压后重算 |
| 模拟 | 水压（SEN0257） | P0–P3 | 5V 供电、0.5–4.5V ↔ 0–1.6MPa；需分压 |
| 模拟 | 电流转电压（SEN0262） | P0–P3 | 0–25mA ↔ 0–3V；可直接接 ADC |
| 模拟 | TS01 0–3V（SEN0256） | P0–P3 | T=U/3×340−70；5–24V 供电 |
| 模拟 | 锥形 pH（SEN0249） | P0–P3 | 5V 供电、0–4V；pH=3.5×V（OFFSET=0）；需分压/校准 |
| 模拟 | 薄膜压力 SEN0293–SEN0299（7 个独立扩展） | P0–P3 | 10kΩ 下拉分压；R=(3.3−V)×10/V kΩ；定性 |
| 模拟 | 甲醛 DAC（SEN0231） | P0–P3 | SW 拨 DAC；0.4–2.0V ↔ 0–5ppm；预热 ≤3 分钟 |
| 数字 | 数字晃动（SEN0289） | 默认 P8 | 静止 1、晃动低脉冲 0；单方向敏感 |
| 数字 | Mini 寻线（SEN0017） | 默认 P8 | 黑线 0、白底 1；1–2cm |
| 数字 | 8421 编码器 V/H（DFR0721/DFR0722） | P8/P4/P2/P1 默认 P8–P11 | 读 8/4/2/1 四路电平合成 0–15；公共端 C 接 VCC、X 接 GND |
| DHT | DHT11（DFR0067） | 默认 P8 | 固件内置 dht；0–50℃/20–90%RH；wiki 标 5V，建议 3.3V |
| DHT | DHT22（SEN0137） | 默认 P8 | 固件内置 dht；-40–80℃/0–100%RH |
| UART | TF03 100m（SEN0328）/ 180m（SEN0329） | TX/RX 默认 P16/P15 | 115200；0x59 0x59 9 字节帧；距离 cm；5–24V 供电 |
| UART | TF02（SEN0238） | TX/RX | 115200；与 TF Mini 同 0x59 帧；距离/强度；4.5–6V |
| UART | 24GHz 微波雷达（SEN0306） | TX/RX | 57600；0xFF×3 + 高/低 + 0x00×3；0.5–20m；4–8V |

## 接口规则（地址码 → 接口）

- **I2C 设备**（SHT31 / BMP280 / URM09 / BME280 / BMP388 / BMI160 / CCS811 / VEML7700 / VEML6075 等）：积木里只有 `SCL`、`SDA` 两个引脚下拉（默认 P19/P20），**没有地址码字段**。驱动负责芯片探测与地址：SHT31 先 0x45 失败再 0x44；BMP280/BME280/BMP388 先 0x76 失败再 0x77；URM09 写 0x11；BMI160 0x69/0x68；CCS811 0x5A/0x5B；TMP100 扫描 0x48–0x4F；BMP180 固定 0x77；VEML7700/VEML6075 0x10。多设备可共用同一 I2C 总线（同 SCL/SDA 只建一个总线对象）。P19/P20 同时被板载 OLED/加速度计等使用，请确认总线不冲突。
- **模拟量**：只能选 **P0 / P1 / P2 / P3**（掌控板 ADC 引脚；mPython `read_analog_pin` 的列表）。所有模拟扩展用 12 位 `0–4095`，电压 = raw×3.3/4096。**不要用 P15/P16 接模拟传感器**——它们不是 ADC；模拟传感器的「接口」只能是 P0–P3。数字/舵机/继电器/RGB 才可以选到 P15/P16。
- **UART 设备**：积木只有 `TX`、`RX` 两个引脚下拉（默认 P16/P15，可改），波特率与协议写在驱动里；URM 的固定地址 0x11 也不暴露。UART 端口用 mPython 的 `UART(1, baudrate, tx, rx, timeout=200)` 并按 (tx,rx,baud) 缓存——**同一项目一次只建议接一个 UART 设备**，多路需改 UART 编号或软串口。
- **数字量**：P0–P16、P19、P20；默认 P8（可改）。DHT11/DHT22 用固件内置 `dht` 模块（默认 P8，读取间隔分别建议 ≥1s / ≥2s）；8421 编码器是 4 路数字输入（默认 P8/P9/P10/P11）。
- **PWM（舵机）**：P0–P16；默认 P9。
- **数字输出（继电器/RGB/蜂鸣器/风扇/DFR0144）**：P0–P16、P19、P20；默认按设备（DFR0473 P8、舵机 P9、RGB P13、DFR0144 通道默认 P2/P7/P8/P10、DFR0332 P8）。

## 每个包的内容

```
dfrobot_sht31.zip
├─ README.md                    ← 该设备的接线、提醒、安装/卸载
├─ install.cmd / install.ps1
├─ uninstall.cmd / uninstall.ps1
├─ block_other_data.json       ← 只含该设备一条
└─ blockly_other/dfrobot_sht31/{blocks.js, generators.js, toolbox.xml}
```

- 安装脚本只写 `%USERPROFILE%\.mPython\resources\blockly_other\`，不动 mPython 安装包，不需要管理员权限。
- manifest 的 `master` 固定 `mPython,mPython_V3`；`type` 为 `sensor_extension` 或 `Actuator_extension`；`other: 1`、`system: 64`、`third_party: false`。
- 积木内的 Python 驱动全部内联（`from mpython import *`；舵机额外 `from servo import Servo`；RGB `import neopixel`；BMP280 `import struct`），不依赖额外库。
- 生成原理：`src/dfrobot/extension-builder.js` 生成 Block Factory 积木定义 + `Blockly.Python` 生成器 + toolbox；`scripts/build-dfrobot-extension.mjs` 落盘并逐个打 ZIP；根目录还生成 `dfrobot-mpython-extensions-collection.zip`（110 个独立 ZIP 的合集）。

## 验证

- Node 测试 48/48（含 110 个设备/321 块元数据、每设备独立与无 ADDR、I2C 的 SCL/SDA、模拟 P0–P3、UART 的 TX/RX、DHT/8421 字段域、生成器回退/钳位、每设备 ZIP 同步、隔离用户目录安装/重复安装/只卸载指定设备）。
- Python 3.8 仿真（`node scripts/verify-dfrobot-simulation.mjs`）：默认与备用地址两条路径；SHT31/BMP280/URM09、14 个 I2C（SHT20/Si7021/DHT20/BH1750/MLX90614/ADXL345/LIS2DH/TCS34725/INA219/BNO055）、10 个 UART（A02YYUW/ME007YS/A01NYUB/URM07/URM06/URM08/TF Mini/TFmini Plus/PM2.5/CO₂）、Sharp/ORP、DFR0144/风扇、JoyStick/pH Pro/TDS；3.5.0 第三场景新增 BME280/BMP180/BMP388/BMI160/CCS811/VEML7700/VEML6075、DHT11/DHT22、pH V2/浊度/土壤/20A/水压/电流转电压/TS01/锥形 pH/薄膜压力/甲醛、数字晃动/Mini 寻线/8421、TF03/TF02/24GHz 雷达全部通过；场景、特殊场景、第三场景与全积木代码均可被 Python 3.8 编译。
- 真实 DSH 原版引擎：3.3.0 的两个演示工程（74 块 / 45 块）官方生成代码与参考生成器逐行一致；3.4.0/3.5.0 新批次的真实引擎验证见主 README 对应历史段（3.5.0 新演示与 3.4.0 一样尚未在 DSH 面板重新读取原版引擎渲染）。
- **未接实物**：读数精度、供电、带载、I2C 长线、5V 器件电平、舵机抖动、继电器吸合等都没有实测；请按各设备 wiki 和本包 README 的提醒确认后再通电。强电/大电流负载建议由成人操作。

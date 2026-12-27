# mPython 创作台（mPython Studio）

给 **DeepSeek Harness（DSH）** 用的 mPython 图形化工程代写插件。

不是让你自己拖积木：**你在对话里提需求，本鱼（DSH Agent）调用真正的 mPython 工具去读写 `.mxml` 工程；「mPython 创作台」面板把每一步的说明、改动和修改前后快照实时摊开给你看。** 写出来的文件就是 mPython 能直接打开的 Blockly XML 工程，不是自造的中间格式。

> 本插件不连接真实掌控板、不负责烧录。硬件烧录请在 mPython 桌面应用里进行。

## 安装（DeepSeek Harness）

- **插件市场**：在 DSH 的插件市场（dshmarket / Discover）搜索 `mpython-blocks`（收录 PR 合并后可见）。
- **从 GitHub Release 安装**（推荐，预构建 tarball）：在 DSH Desktop 的「插件 → 添加插件」里填入
  `https://github.com/yaozhibo200/dsh-mpython-blocks/releases/download/v3.5.0/dsh-mpython-blocks-3.5.0.tgz`；
  或命令行：`dsh plugin --profile <profile> add https://github.com/yaozhibo200/dsh-mpython-blocks/releases/download/v3.5.0/dsh-mpython-blocks-3.5.0.tgz`。
- **从 GitHub 源码安装**：`dsh plugin --profile <profile> add github:yaozhibo200/dsh-mpython-blocks`（需要能访问 GitHub；会安装 `blockly` 依赖）。
- 本包名称为 `dsh-mpython-blocks`，`package.json` 已声明 `dsh.bundle` 与 `cordis.patch.yml`；`engines.dsh` 为 `^0.4.0-rc.1`。
- 仓库：<https://github.com/yaozhibo200/dsh-mpython-blocks>（MIT 许可；问题/建议走 Issues）。

### 配置（可选）

插件默认把工程放在 `~/mpython-projects`，Studio 状态放在 `~/mpython-studio/studio.json`，备份放在 `~/mpython-studio/backups`。
可以在 DSH 插件配置里覆盖，也可以用环境变量：

| 配置项 | 环境变量 | 默认值 |
| --- | --- | --- |
| `projectDir` | `MPYTHON_PROJECT_DIR` | `~/mpython-projects` |
| `studioFile` | `MPYTHON_STUDIO_FILE` | `~/mpython-studio/studio.json` |
| `backupDir` | `MPYTHON_BACKUP_DIR` | `~/mpython-studio/backups` |
| `mpythonShortcut` | `MPYTHON_SHORTCUT` | 空（自动读取 `.lnk` 目标） |
| `mpythonExe` | `MPYTHON_EXE` | 空（需指向 `mPython.exe`） |
| `mpythonBuildDir` | `MPYTHON_BUILD_DIR` | 空（使用内置 mPython 0.8.8 引擎） |
| `elevate` / `preferUac` | — | `true` / `false` |

没有安装 mPython 桌面版时，**读写 `.mxml`、原版积木/代码预览仍可使用**；只有「在 mPython 中打开」需要配置 `mpythonShortcut` 或 `mpythonExe`。
`mpythonBuildDir` 留空时使用包内自带的 `assets/mpython-web`，也能通过它覆盖为本机 mPython 的 build 目录。

## 它包含什么

- **4 个 Agent 工具**：`mpython_open`、`mpython_edit`、`mpython_finish`、`mpython_shortcut`，用真实 `.mxml` 工程做语义化修改。
- **真实的 `.mxml` 引擎**：解析、校验、保真序列化；支持 mxml 里的 `mPythonType` 标记、Blockly `<variables>`、`<mutation>`（if/elseif/else、列表等）、注释和未知积木。
- **可播放的创作过程**：每次操作记录为一步，含中文说明、改动清单、`beforeXml` / `afterXml` 完整快照；点任意一步，右侧切到那一步之后的工程。
- **全量积木与 Python 代码**：插件内置 **mPython 0.8.8 原版 Web 引擎**（与本机 `mPython.lnk` 同版本 `0.8.8-alpha.2.20261230001`）。「积木」标签直接由 mPython 自己渲染全部积木类型；「MicroPython」标签由 mPython 自己的生成器生成代码——不再只是 27 种常用积木的近似视图。查看仍然只读。
- **三层视图**：原版 mPython 积木工作区（只读、可平移缩放）、mPython 原版生成代码、原始 MXML 代码，三个标签逐一步切换。引擎不可用时回退到内置的 Blockly 13.5.1 常用积木视图 + 参考预览。
- **历史项目切换**：同一个对话里写过的工程都保留在过程状态里；工程栏的「历史项目 N」按钮列出本对话的项目、状态和步数，点一下就能切回之前的工程。切换只改活动工程的指针，不新增步骤，也不改写 `.mxml`。
- **DFRobot 独立扩展库**：按 DFRobot wiki 的「传感器 / 功能模块 / 继电器」板块逐设备拆分 mPython 自制扩展；当前 3.5.0 已交付 **110 个独立设备扩展 / 321 个积木**（3.3.0 交付 40 个，3.4.0 新增 34 个传感器/继电器，3.5.0 继续传感器板块新增 36 个；每设备一个扩展 ID、一个安装包）。积木只暴露**接口引脚**（模拟 P0–P3、数字 P0–P16/P19/P20、PWM P0–P16、I2C SCL/SDA），没有地址码字段。全量 353 个唯一条目的逐条状态见 [docs/DFRobot-适配总表.md](docs/DFRobot-适配总表.md)。
- **mPython 联动**：通过桌面 `mPython.lnk` 找到 mPython；可从面板或 `mpython_finish` 打开 `.mxml`。启动前清除了 DSH 注入的 `ELECTRON_RUN_AS_NODE`，否则 mPython 会把 `.mxml` 当 Node 脚本执行。
- **安全**：API 仅当前 Host 的 owner 可用；写入前备份旧文件、原子替换；过程状态在本机磁盘；不是“猜一猜”的结果。

## 开始使用

1. 在 DSH 的 **插件** 页确认「mPython 创作台」已启用；侧边栏会出现同名入口。
2. 在对话里直接说需求，例如：

   > 帮我写一个从网络同步时间的 mPython 程序，用官方示例改：NTP 服务器换成 ntp.aliyun.com，东 8 区，再在 OLED 第 3 行显示「时间已同步」。

   或者直接指定要改的文件：`D:\Users\OneDrive\桌面\从网络同步时间.mxml`。
3. 本鱼会先用 `mpython_open` 读取/新建工程，返回带 `ref`（如 `b8`）的积木目录；再用 `mpython_edit` 做 `set_field`、`set_input`、`add_block` 等语义修改；最后用 `mpython_finish` 收尾。
4. 打开侧边栏 **mPython 创作台**，可以实时看到：
   - 左侧每一步：新建/读取、改写、完成、打开 mPython……
   - 右侧当前步骤之后的 mPython 原版积木工作区、mPython 原版 MicroPython 代码、MXML 源码。
   - 点「在 mPython 中打开」时，mPython 可能先显示上次的程序并问 **「是否覆盖源程序？」——点「覆盖」** 就会载入新工程（mPython 自身的行为，本插件不能替它跳过）。
5. 完成后文件保存在工程目录（默认 `~/mpython-projects`；作者本机演练时设为 `D:\work\mpython-projects`）。本次演练的成品是：
   `D:\work\mpython-projects\从网络同步时间-阿里云校时.mxml`

### 面板操作

- **左侧时间线**：点任意一步，右侧切到该步之后的快照；回到最新可点「回到最新」或点最新一步。
- **积木**：mPython 原版 Web 引擎渲染该步骤的 `.mxml`（全部积木类型、原始配色、字段/下拉/嵌套/主程序图标；只读，可拖动平移、滚轮或右下角按钮缩放）。
- **MicroPython**：由 mPython 原版引擎生成，与 mPython 自己「代码」页的结果一致；可以复制。只读，不运行也不烧录。
- **MXML 源码**：该步之后的完整 `.mxml` 快照，可以复制。
- **历史项目**：工程栏右侧的「历史项目 N」按钮会列出当前对话保存的工程（标题、已完成/编写中、步数、更新时间）。点选即切换当前工程，左侧时间线和右侧快照一起回到那个工程；后续本鱼编辑的也会是当前选中的工程。列表只包含本对话的工程，新对话看不到别的对话的项目。
- **在 mPython 中打开**：保存好的 `.mxml` 交给 mPython。mPython 已在运行时是单实例，不会加载新文件——先关掉旧窗口再点。
- **打开文件夹**：在资源管理器中定位工程文件。
- **帮助**：面板右上角问号，说明流程、路径与限制。

> 面板是只读观景台。修改永远来自对话里 Agent 的 `mpython_edit`；你不需要自己编辑，也没有“拖错积木”的风险。

### 积木与 Python：内置 mPython 原版引擎（全量对齐）

- `assets/mpython-web/` 是**随插件内置**的 mPython 0.8.8 原版 Web 构建（来自本机 mPython.lnk 指向的 `resources/app/build`，版本 `0.8.8-alpha.2.20261230001`）。不是本鱼仿写的 Blockly：它包含 mPython 自己的全部积木定义、渲染器、字段组件、右侧代码生成器和主题。
- 面板用**同源 iframe** 嵌入这个引擎，通过 mPython 自己的 Vuex 方法工作：
  `window.vm.$store.commit('loadXMLCode', { title, xmlCode, notClear: false })` 载入该步快照，
  `window.vm.$store.state.workspace.getAllBlocks(false)` 得到真实积木，
  `window.vm.$store.state.teachPyCode` 就是官方生成的 MicroPython。
- 运行时只保留积木画布：mPython 自己的顶栏、右侧硬件/代码面板、左侧工具箱、帮助气泡、扩展入口等用 CSS 隐藏（引擎本体不改）；隐藏后重新测量并 `zoomToFit()`，窗口变化也会自动适配。
- **只读**：把 mPython 工作区的 `options.readOnly` 设为 `true`；不能拖积木、改字段、增删积木或编辑 if 分支。可以拖动平移、滚轮或右下角 mPython 原版缩放按钮缩放。修改仍然只来自对话里本鱼的 `mpython_edit`。
- **DSH 兼容修正**：DSH 的面板页面运行在自定义协议 `dsh-app://app/...` 下，Electron UA 会让 mPython 误以为自己该等桌面 preload 的 `window.router_desk`，从而永远不挂载 Vue。路由在返回入口 HTML 时注入一个极小的 `mx-embed-boot` 脚本，只去掉 `navigator.userAgent/appVersion` 里的 Electron 标记，让引擎走官方网页版启动路径。
- **失效回退**：只有原版引擎载入超时/出错（或引擎文件缺失）时，才回退到 2.1.0 的内置 Blockly 常用积木视图与参考预览；此时旧提示会说明哪些积木尚未适配。回退是兜底，不是默认路径。
- 引擎文件可由 `mpythonBuildDir` 覆盖；默认永远优先用插件内置的 `assets/mpython-web`，所以即使 mPython 没有运行、插件脱离安装目录也能全量展示与生成代码。

### DFRobot 独立扩展库（每设备一个扩展 · 3.5.0）

- 范围：wiki「传感器 / 功能模块 / 继电器」三个板块共 **408 条导航、353 个唯一键**。**3.5.0 已交付 110 个独立设备扩展 / 321 个积木**（3.3.0 的 40 个 + 3.4.0 的 34 个 + 3.5.0 的 36 个，功能模块与电磁阀仍暂停）；逐条状态、原因与后续批次见 [docs/DFRobot-适配总表.md](docs/DFRobot-适配总表.md) 与 [CSV](docs/DFRobot-适配总表.csv)。
- **一个设备一个扩展**：扩展 ID 为 `dfrobot_<设备>`；每个设备独立拥有 `blockly_other/<id>/{blocks.js,generators.js,toolbox.xml}`、一条 `block_other_data.json`、一个 `extensions/dfrobot-gravity/packages/<id>.zip`。安装/卸载只影响这一个设备；`dfrobot-mpython-extensions-collection.zip` 只是把 110 个独立包放在一起方便下载（**不是**融合安装包）。
- **地址码改成接口**：I2C 传感器删掉「地址/ADDR」字段，换成 `SCL`/`SDA` 两个下拉字段（默认 P19/P20，可选任意数字引脚）；SHT31 自动探测 0x45→0x44、BMP280 自动探测 0x76→0x77、URM09 固定 0x11。模拟量接口只给 **P0–P3**（掌控板 ADC 引脚），数字量 P0–P16/P19/P20，PWM P0–P16；UART 批次已启用：积木的 TX/RX 是接口下拉（默认 P16/P15），波特率、固定地址（URM 的 0x11）都在驱动里；扩展自带 `from machine import UART`。
- 3.3.0 的 40 个：
  - **I2C 传感器（3）**：SHT31（SEN0334）、BMP280（SEN0226）、URM09（SEN0304）。
  - **模拟量（19）**：LM35（DFR0023）、模拟光线 DFR0026、模拟声音 DFR0034、电压检测 DFR0051、压电震动 DFR0052、直滑 DFR0053、旋转角度 V1/V2 DFR0054/DFR0058、灰度 DFR0022、火焰 DFR0076、ADKeyboard DFR0075、LX1972 光线 SEN0172、TEMT6000 光线 SEN0043、ML8511 紫外线 SEN0175、土壤湿度 SEN0114、水分 SEN0121、MQ-7 SEN0132、URM09 模拟 SEN0307、声级计 SEN0232。
  - **数字量（13）**：震动 DFR0027、钢球倾角 DFR0028、大按钮 DFR0029、触摸 DFR0030、磁感应 DFR0033、自锁按钮 DFR0423、人体红外 SEN0018、红外避障 SEN0019、防跌落 SEN0042、霍尔 SEN0185、微波运动 SEN0192、电导开关 SEN0223、光电开关 SEN0239。
  - **执行器/输出（5）**：DFR0473 3V 继电器（默认 P8）、DFR0017 数字继电器（默认 P8；wiki 标 5V TTL，3.3V 可能吸合不牢，已带警告）、DF9GMS 舵机（SER0006，默认 P9，0–180° 驱动内钳位）、DFR0605 RGB（默认 P13）、DFR0032 蜂鸣器（默认 P8）。
- **3.4.0 新增 34 个（传感器 + 继电器；功能模块按要求暂停）**：
  - **I2C（14）**：SHT20（SEN0227）、SHT30（SEN0330）、SHT31 Breakout（SEN0331）、SHT31-DIS-F（SEN0332）、SHT35（SEN0333）、Si7021（TOY0054）、DHT20（SEN0497）、BH1750（SEN0097）、MLX90614（SEN0206/SEN0263）、ADXL345（SEN0032）、LIS2DH（SEN0224）、TCS34725（SEN0212）、INA219 功率计（SEN0291）、BNO055（SEN0374）。
  - **UART（10）**：A02YYUW（SEN0311）、ME007YS（SEN0312）、A01NYUB（SEN0313）、URM07（SEN0153）、URM06-UART（SEN0150）、URM08-UART（SEN0243）、TF Mini（SEN0259）、TFmini Plus（SEN0309）、PM2.5（SEN0177）、红外 CO₂（SEN0220）。接口是 TX/RX 两个下拉，默认 TX=P16、RX=P15，波特率写在驱动里。
  - **其他（10）**：Sharp 红外测距 4 个（SEN0013/SEN0014/SEN0143/SEN0085）、模拟 ORP 计（SEN0165）、模拟 pH 计 Pro（SEN0169）、模拟 TDS（SEN0244）、JoyStick 摇杆（DFR0061，X/Y 模拟 + Z 数字）、DFR0332 风扇（PWM）、DFR0144 四路 Relay Shield（带 Arduino Shield 5V 控制警告）。
- **3.5.0 新增 36 个（继续传感器板块；功能模块与电磁阀仍暂停）**：
  - **I2C（10）**：BME280（SEN0236）、BMP280 模块版（SEN0372）、BMP180（TOY0058）、TMP100（TOY0045）、BMP388（SEN0251 Gravity / SEN0371 模块）、BMI160（SEN0250）、CCS811（SEN0318）、VEML7700 环境光（SEN0228）、VEML6075 紫外线（SEN0303）。全部只选 SCL/SDA，地址与芯片 ID 由驱动探测。
  - **模拟（16）**：pH V2（SEN0161-V2）、浊度（SEN0189）、防水土壤（SEN0308）、20A 电流（SEN0214）、水压（SEN0257）、电流转电压（SEN0262）、TS01 0–3V（SEN0256）、锥形 pH（SEN0249）、薄膜压力 SEN0293–SEN0299 七个、甲醛 DAC（SEN0231）。
  - **数字（4）**：数字晃动（SEN0289）、Mini 寻线（SEN0017）、8421 编码器 DFR0721（垂直）/ DFR0722（水平）——四个引脚 8/4/2/1，默认 P8/P9/P10/P11。
  - **DHT（2）**：DHT11（DFR0067）、DHT22（SEN0137）——使用固件内置 dht 模块（`import dht`）；DHT11 wiki 标 5V，建议 3.3V 供电以免 5V 数据线超 IO 电平。
  - **UART（4）**：TF03 100m（SEN0328）、TF03 180m（SEN0329）、TF02（SEN0238）、24GHz 微波测距雷达（SEN0306，57600bps）。积木只选 TX/RX；TF03 是 9 字节 0x59 0x59 帧，TF02 与 TF Mini 同帧。
  - **限制提醒**：甲醛用 DAC 模式（wiki 推荐 UART 精度更高）；20A 电流/水压/锥形 pH 的 5V 输出超过掌控板 ADC 3.3V，需分压后重算；浊度在 3.3V 供电下只宜作相对比较；BMP180 wiki 标 5V；薄膜压力需 10kΩ 下拉分压且只适合定性；UART 同时只接一个设备（UART(1)）；所有驱动未实物上板。
- **提醒**：模拟读数公式/阈值来自各 wiki 页面；5V 器件要防超 3.3V 输入；LM35 的 wiki 明确警告 ESP32 ADC 不准，本扩展保留但只能当相对趋势；压电/火焰等要限幅；MQ-7 需要预热；震动/微波/霍尔等窄脉冲轮询有漏检风险（SEN0289 已在 3.5.0 作为数字量加入，窄脉冲仍是轮询读取）。每条的提醒都写在对应扩展 README 与 tooltip 里。
- **安装**：完全退出 mPython → 解压单个设备 ZIP → 双击 `install.cmd` → 重开 mPython →「扩展」。`install.ps1` 只按包内 `block_other_data.json` 登记该设备，先备份、保留其它扩展，可重复安装；`uninstall.cmd` 只移除本设备。根目录的 install.cmd 会一次登记全部 110 个（仍是 110 条独立扩展）。**本机真实 mPython 用户目录没有安装新批次**，安装脚本只在隔离的假用户目录验证过。
- **代码结构**：`src/dfrobot/pins.js`（接口引脚表）、`extension-builder.js`（Block Factory/生成器/DSH 目录生成）、`devices.js`（核心 7 个 + 汇总 110 个）、`gpio-devices.js`（33 个模拟/数字/蜂鸣器）、`i2c-sensors.js`（14 个 I2C）、`uart-sensors.js`（10 个 UART）、`special-devices.js`（10 个 Sharp/水质/摇杆/风扇/DFR0144）、`i2c-sensors-b3.js`（10 个 I2C 第三批）、`sensor-analog-b3.js`（16 个模拟）、`sensor-digital-b3.js`（4 个数字/8421）、`dht-sensors.js`（2 个 DHT）、`uart-sensors-b3.js`（4 个 UART）；`src/dfrobot-extension.js` 组装输出，供 `blockdefs` / `generator` / `blockly-defs` / `OfficialMpythonFrame` 共用。`scripts/build-dfrobot-extension.mjs` 生成 110 个包，`scripts/build-dfrobot-catalog.mjs` 生成全量清单，`scripts/verify-dfrobot-simulation.mjs` 跑仿真。
- **DSH 原版引擎**：`DFROBOT_EXTENSION_JS`（110 段独立 `blocks.js+generators.js`）通过 `updateExtensionsFn` 注入；每设备一个 DSH 分类（`dfr_<id>`）。表达式生成器返回 `[code, ORDER_ATOMIC]`（mPython 的 value 生成器约定）；OLED 行显示的 `message` 保持 String 检查，数值要先存变量再显示（mPython 官方同样要求）。
- **mPython 自制扩展机制**（查自本机 mPython 0.8.8 的 `resources/app/blockfactory/`、`preload.min.js` 与 `mainJs.min.js`）：扩展 → 添加扩展 → 内置 Block Factory；导出时填 ID/主控/名称/颜色/网址/介绍；「导入 mPython」写入 `%USERPROFILE%\.mPython\resources\blockly_other\<id>\{blocks.js,generators.js,toolbox.xml}` 并更新 `block_other_data.json`；mPython 通过 `getOtherBlockly()` 读取并在 `otherBlockly` watcher 里本地 `eval` 注册。本库按同一落盘格式生成，安装脚本只写用户目录、不动 mPython 安装包。

## `.mxml` 兼容与编辑能力

- 支持 mPython 的 `<!--mPythonType:0-->` / `<!--mPythonType:1-->` 标记、BOM、CRLF/LF、`<variables>`、`<comment>`、`<mutation>`、`<shadow>`、`<next>` 等结构。
- 已对 mPython 0.8.8 内置的 **228 个官方示例**做「解析 → 序列化 → 再解析」检查：结构 100% 保持，未知积木、字段、输入和额外属性不会丢。
- **展示与生成是全量的**：内置 mPython 原版引擎直接渲染任意 mPython 积木并生成其代码，不再受「常用 27 种」限制；本鱼用 1956、AI 人脸检测、离线语音合成、掌控 IoT、发送邮件等原本未适配的官方示例实测，官方引擎都能渲染出积木并给出代码（无 unknown block）。
- **本鱼的结构化修改**：`mpython_edit.ops` 的 `set_field` / `set_input` / `add_block` 等和回退预览，除 27 种内置常用积木外，还覆盖 321 个 DFRobot 独立扩展积木（共 348 种）。其它积木本鱼不能直接改字段，但会原样保留；也可用 `xml` 整份替换后由 mPython 图形化编辑。
- 生成的 `.mxml` 可以由 mPython 直接载入。实测中将改写后的工程载入 mPython 0.8.8：21 个 Blockly 积木、680 字符生成代码，与本插件内置引擎对同一工程生成的代码逐字相同。

### 演示工程做了什么

基准是官方掌控板示例「从网络同步时间」（与桌面原文件 SHA-256 相同），**桌面原文件没有被修改**：

| 步骤 | 操作 |
| --- | --- |
| 1 | 用官方示例新建 `D:\work\mpython-projects\从网络同步时间-阿里云校时.mxml` |
| 2 | `mpython_ntptime_settime.server`：`time.windows.com` → `ntp.aliyun.com`（时区仍是东 8 区） |
| 3 | 在「一直重复」内添加一个 `mpython_display_DispChar_5lines` 积木 |
| 4 | 新行号设为 3、显示内容设为文本「时间已同步」 |
| 5 | `mpython_finish` 标记完成并写总结 |
| 6 | 点「在 mPython 中打开」，启动 mPython 并载入成品 |

演示里的 Wi-Fi 名称仍是 `wifi`、密码为空——它们是官方示例的占位值，**使用前请在 mPython 里改成你的真实网络**。

## Agent 工具

工具由 Host 注册，随插件激活出现；面板、Web API 和工具共用同一份 `Studio` 状态与文件操作。

### `mpython_open`

打开已有 `.mxml`、用模板新建工程，或不带参数查看当前工程（只读，不增加步骤）。

- `create:true` + `template:"blank" | "sync_time"` 新建。
- 返回：当前工程信息、带 `ref` 的积木目录、字段可选项提示、变量、MicroPython 预览状态。
- 不修改已有文件；真正的写入在 `mpython_edit`。

### `mpython_edit`

修改当前工程并**原子写回文件**，记录为创作过程的一步。`note` 是给用户看的中文进度说明；参数二选一：`ops`（推荐）或 `xml`（整份替换）。

`ops` 常用 `kind`：

| kind | 参数 | 说明 |
| --- | --- | --- |
| `set_field` | `ref`, `field`, `value` | 修改字段（`ssid`、`password`、`timezone`、`server`、`TEXT`、`NUM`、`ms_us` 等） |
| `set_input` | `ref`, `input`, `type`, `value?`, `fields?` | 更换输入表达式；`type` 可为 `text`、`math_number` 或其它表达式块；if 条件用 `IF0`、`IF1` 等 |
| `add_block` | `type`, `parent_ref?`, `slot?`, `fields?` | 添加语句块；无 `parent_ref` 追加到主程序末尾；槽名如 `DO`、`DO0`、`ELSE` |
| `delete_block` | `ref` | 删除语句块（连同内部）；值槽里的表达式回退到 shadow；不能删主程序 |
| `duplicate_block` / `move_block` | `ref` / `ref`, `delta` | 复制 / 同层上移(-1)或下移(1) |
| `add_if_branch` / `remove_if_branch` / `toggle_if_else` | `ref` / `ref`, `branch?` | 管理 if 的否则如果 / 否则分支 |
| `add_variable` / `rename_variable` | `value` / `variable`, `value` | 变量新增/重命名 |

目标积木首选 `ref`（`mpython_open` 或上一步返回的 `bN`，已有 ref 在后续步骤中保持稳定）；也可用 `block_type` + `nth`。一次 `ops` 最多 20 项，把工作拆成几步，用户才能逐步观看。

### `mpython_finish`

标记工程完成，写入一句 `summary` 作为给用户的总结；`open_in_mpython:true` 会在完成后通过 `mPython.lnk` 打开成品（Windows 上可能触发 UAC；如果 mPython 已有旧窗口，需要先关闭）。

### `mpython_shortcut`

- `action:"inspect"`：读取 `mPython.lnk` 指向。
- `action:"create"`：为当前工程创建一个 `.lnk`（默认桌面，同名工程快捷方式；不覆盖 mPython 应用本身的快捷方式）。双击后等价于 `mPython.exe "工程.mxml"`。

## 配置

默认值在 `studio.js` 的 `DEFAULTS` 中（跨用户通用）；发布包的 `cordis.patch.yml` 不再写死路径。
在 DSH 的插件配置里覆盖（也可以通过上面列出的环境变量覆盖；修改后重载插件生效）：

```yaml
config:
  projectDir: '~/mpython-projects'
  studioFile: '~/mpython-studio/studio.json'
  backupDir: '~/mpython-studio/backups'
  mpythonShortcut: ''        # 或本机 mPython.lnk 的绝对路径
  mpythonExe: ''             # 或本机 mPython.exe 的绝对路径
  mpythonBuildDir: ''
  elevate: true
  preferUac: false
```

> 作者本机开发记录里的 `D:\work\...` 路径是历史示例；其他用户按自己的目录配置即可。

- `projectDir`：相对路径和新建的默认位置；也可用绝对路径。
- `studioFile`：过程记录（当前/历史工程快照、每一步的 `beforeXml/afterXml`），**按 DSH 对话（session）分桶保存**。这是本机 JSON，刷新页面不会丢；新对话不会继承旧对话的活动工程。
- `backupDir`：每次改动已有文件前，先在这里留一份旧 `.mxml`（如 `xxx.mxml.<时间>.bak`）。
- `mpythonShortcut`：用来解析 mPython 的位置；缺失时回退到 `mpythonExe`。
- `mpythonBuildDir`：可选，留空即用**随插件内置**的 `assets/mpython-web` 原版引擎；填入某个 mPython 的 `resources/app/build` 绝对路径可覆盖内置引擎（用于版本升级/排查）。
- `elevate`：普通启动失败时是否走 UAC 提权；默认 true。
- `preferUac`：默认先用 Windows `RunAsInvoker` 兼容层尝试非提权启动（够用于看工程/编辑代码）；设 true 可强制走 UAC（需要管理员功能的场景）。

## 数据与安全

- 面板 API：`POST /mpython-blocks/api`，`auth: 'required'`，并再次检查 peer 为 owner；只接受 JSON POST，请求体有上限。
- mPython 原版引擎：`GET`/`HEAD /mpython-blocks/mpython-app/<path>`，`auth: 'required'` + owner 校验；默认读取随包的 `assets/mpython-web/`（可用 `mpythonBuildDir` 覆盖）。拒绝目录穿越，只返回构建目录内普通文件；入口 HTML 注入 `mx-embed-boot` 并带 `X-Frame-Options: SAMEORIGIN`。
- Blockly 媒体：`GET`/`HEAD /mpython-blocks/blockly-media/<文件名>`，同样 `auth: 'required'` + owner 校验；只按扁平文件名读取随包的 `assets/blockly-media/` 资源（拒绝目录分隔符、点文件和穿越），带 `nosniff`。
- 文件写入：只接受 `.mxml` / `.xml`；写入前重新解析校验；写前备份；临时文件 + 原子替换。
- 过程与快照保存在 `studioFile` 指定的本机文件，按对话的 DSH `sessionId` 隔离；旧 `studio.json` 每次写入前留 `.bak`；损坏/不支持的旧状态会被备份为 `.corrupt-*` / `.unsupported-*`，不会静默丢弃。升级前的全局旧状态会迁移到旧记录所属的对话（Host 环境没有当前 session id 时由第一个真实对话认领），不会带到之后新建的对话。
- 工具只有本机 DSH Agent 能调用；不会上传工程内容。演示中的 Wi-Fi 字段是官方示例自带的占位值，不是真实凭据。
- 不替用户确认 UAC；不自动修改桌面上的原始示例（除非 Agent 明确用 `mpython_open` 打开它并编辑）。

## 验证情况（mPython 0.8.8-alpha.2 / DSH 0.3.0-rc.5）

- **48 / 48** 项 Node 测试通过，覆盖：mxml 解析/序列化往返（含 228 个官方示例）、引用稳定、字段/表达式/if 分支/变量/复制/移动/删除操作、生成器、Studio 持久化/备份/拒绝非法编辑、Host 路由与 owner 校验、内置原版引擎发现与媒体路由、引擎静态路由（owner/非 owner、方法、穿越拒绝、404、启动脚本注入）、Blockly 媒体路由、全部已适配积木都有 Blockly 定义、4 个工具注册与工具调用流程、启动环境处理与早退检测、主按钮文字颜色回归、按 DSH 对话隔离（工具/API/新对话为空/旧对话保留）、旧全局状态的迁移与认领、项目列表与切换（仅本对话可见、切换不新增步骤、选中项持久化、跨对话拒绝）、**DFRobot 独立扩展（74 个设备 / 211 个块）：每设备一个扩展、无 ADDR 字段、I2C/UART/多引脚接口下拉与回退/钳制、表达式生成器返回 `[code, ORDER_ATOMIC]`、Block Factory 定义、全积木参考生成、每设备 ZIP 与合集、隔离用户目录下安装/重复安装/只卸载指定设备**。
- 演示工程生成的 MicroPython 经 Python 3.8 `py_compile` 通过。
- 真实 mPython GUI 验收：通过面板按钮启动 mPython（先清掉 `ELECTRON_RUN_AS_NODE`），在它弹出「是否覆盖源程序？」后点「覆盖」，mPython 载入 21 个积木的改写工程；从其 Vue store 读到文件名 `从网络同步时间-阿里云校时.mxml`、`ntp.aliyun.com`、`时间已同步`，并取得它实际生成的 680 字符代码与预览逐字相同。
- DSH UI Automation 验收：创作台出现并实时更新 6 步；点旧步骤（第 1 步）右侧切回 `time.windows.com` 且无「时间已同步」的历史快照；MicroPython / MXML 标签切换；帮助弹窗打开/关闭；「在 mPython 中打开」按钮产生第 6 步。
- CUA 窗口截图仍反复返回 `WINDOW_CHANGED`，因此用 UIA 文本与边界核对两栏布局、积木/字段/按钮和每步历史切换，并用系统截图看了浅色主题的实际画面（1296×828、最大化 1936×1056）。深色主题、英文界面与全部 228 个示例的逐像素对比未做。

### 2026-12-27 按对话隔离（3.0.1）

- 问题：新开对话后，mPython 创作台仍显示上一个对话的工程与步骤——因为 Studio 原先只有一份全局 `projects/activeProjectId`，不区分 DSH session。
- 修复：`Studio` 状态改为 `sessions[sessionId] + projects[].sessionId`；4 个工具从 `exec.agent.session.id` 取会话并写入对应桶；面板通过 root slot 的 `useSessions` 取当前主视图会话（含未发消息的空白新会话），`studio.get/launch/reveal` 都带 `sessionId`，页面以会话 id 为 key 重新挂载，旧对话的原版引擎 iframe 会随卸载销毁。绑定到具体对话后，同一个 `.mxml` 在不同对话里也有各自独立的打开/编辑历史。
- 旧状态迁移：旧 `studio.json` 的全局工程会归回原来的对话——若 Host 有 `DSH_SESSION_ID` 直接归它，否则先放进 `__legacy__`，由升级后第一个真实对话（非空白草稿、非 `default`）认领后持久化。本机旧 17 步记录已归属 `session-75615e0e-c420-46d8-98d5-178a49456cdf`，状态文件已改写为 `sessions` 结构。
- 实测（真实 DSH，已最大化）：在旧对话里创作台正常显示旧工程与 17 步，原版引擎照常载入；点「新建会话」→ 打开创作台显示「还没有代写记录，先跟本鱼说一句吧」，没有旧工程/旧步骤；切回旧对话再开创作台，旧工程、17 步与原版积木全部回来。

### 2026-12-27 历史项目切换（3.1.2）

- 需求：写第二个工程后，创作台只显示当前活动工程，之前的《从网络同步时间-阿里云校时》在面板里找不到入口。
- 界面：工程栏新增「历史项目 N」按钮（刷新后显示 2）；点开是当前对话的项目菜单，逐项显示标题、已完成/编写中、步数、更新时间与当前标记，并提供「查看 / 当前」。新对话里没有历史项目，仍显示空状态。
- 状态/API：`statePayload` 增加 `projects` 摘要（仅当前 session 的工程，按更新时间排序）；新增 `Studio.selectProject`、`POST /mpython-blocks/api` 的 `studio.select`（带 `sessionId + projectId`）。切换时只改 `sessions[sessionId].activeProjectId` 并递增 rev，不新增步骤、不改工程文件；选中同一工程是 no-op，选择其他对话的工程会被拒绝。
- 实测（真实 DSH）：在《护眼小助手》（12 步）创作台点「历史项目 2」→ 菜单列出护眼小助手（当前，12 步）与从网络同步时间-阿里云校时（17 步）；点旧工程 → 面板切回旧工程/17 步/第 17 步之后，原版积木引擎正常；再切回护眼小助手 → 12 步与原版积木正常。状态里两份工程的 events 仍分别是 17 与 12，未因切换新增步骤。

### 2026-12-27 继续适配传感器板块（3.5.0）

- 主人指示：电磁阀先到这儿，继续适配传感器板块。新增 **36 个独立设备扩展**（总 **110 个 / 321 个积木**；功能模块与电磁阀仍暂停）：I2C 10（BME280、BMP280 模块版 SEN0372、BMP180、TMP100、BMP388×2、BMI160、CCS811、VEML7700、VEML6075）、模拟 16（pH V2、浊度、防水土壤、20A 电流、水压、电流转电压、TS01 0–3V、锥形 pH、薄膜压力 SEN0293–SEN0299 七个、甲醛 DAC）、数字 4（数字晃动、Mini 寻线、8421 编码器 DFR0721/DFR0722）、DHT 2（DHT11/DHT22）、UART 4（TF03 100m/180m、TF02、24GHz 微波雷达）。每个仍是独立 ID / 独立 ZIP / 独立 manifest。
- 构建器扩展：`IMPORT_DEFS` 加 `dht`（`import dht`）；I2C 驱动内置芯片探测与 Bosch/PX4 补偿公式（BMP388 整数补偿、BME280 含 H1–H6 湿度补偿）；DHT 用固件 `dht` 模块；8421 是 4 路数字输入（8/4/2/1，默认 P8–P11）；甲醛走 DAC（0.4–2V ↔ 0–5ppm）。
- 新增演示《DFRobot-环境传感演示》（`D:\work\mpython-projects\DFRobot-环境传感演示.mxml`，10 步，52 个有效积木 / 29 条语句）：BME280 温湿度/气压、VEML7700 光照、DHT22、BMI160 加速度、TF03 100m 距离、甲醛 DAC、8421 编码器；OLED 四行显示温度/湿度/气压/光照，串口打印 DHT22 温度、BMI160 加速度 X、TF03 距离、8421 编码与甲醛浓度，等待 1 秒。参考生成代码 227 个非空行 / 7889 字符，`py_compile` 通过。
- 验证：Node 测试 **48 / 48** 通过（新增 3.5.0 测试：36 个扩展、I2C 只 SCL/SDA、模拟只 P0–P3、DHT/8421/UART 字段与生成器、驱动常量）。仿真扩为三组场景（旧地址双场景、旧特殊场景、3.5.0 第三场景）：BME280 25.08℃/50.00%RH/1006.56hPa、BMP180 15.05℃/699.61hPa、BMP388 25.00℃/1013.28hPa、BMI160 (1.0/−0.5/0.5)g 与 (10/−5/2.5)°/s、CCS811 500ppm/100ppb、VEML7700 1000.0lx、VEML6075 UVA 711.5/UVB 118.0/UVI 0.67、DHT11 25.0℃/55.0%RH、DHT22 22.5℃/45.0%RH、pH V2 5.31、薄膜压力 6.5kΩ、8421=15、TF03 300cm/1200cm、TF02 500cm/强度 800、微波雷达 250cm；全量 110 个扩展积木代码 Python 3.8 `py_compile` 通过。
- **未上板**；3.5.0 新演示与原版引擎 UI 复验同 3.4.0 情况：本次没有在 DSH 面板重新读取原版引擎渲染（DSH 窗口当前停在另一个对话）；已通过 `mpython_edit` 写入、参考生成器与 Python 编译验证。3.3.0 的两个演示此前在真实原版引擎验证过。
- 总表更新：已适配 110（三板块内 101 + 板外/同页系列补充 9：SER0006、SEN0161-V2、SEN0329、SEN0294–SEN0299）；待后续 169、不直接适配 48、资料缺失/待公布 35。传感器板块已适配 105 个独立设备（69 + 36）；总表里传感器待后续仍有 76 行（其中 SEN0161 那一行对应同页的 V2 型号，已由 SEN0161-V2 覆盖）。功能模块与电磁阀仍暂停（电磁阀 FIT0616/FIT0617 本轮只向主人说明需 12V + 继电器，未写驱动）。

### 2026-12-27 传感器 + 继电器继续适配（3.4.0）

- 主人指示：功能模块先适配到这，继续适配其他两个板块（传感器、继电器）。
- 新增 **34 个独立设备扩展**（总 **74 个 / 211 个积木**）：I2C 14（SHT20、SHT30、SHT31 Breakout、SHT31-DIS-F、SHT35、Si7021、DHT20、BH1750、MLX90614、ADXL345、LIS2DH、TCS34725、INA219、BNO055）、UART 10（A02YYUW、ME007YS、A01NYUB、URM07、URM06-UART、URM08-UART、TF Mini、TFmini Plus、PM2.5、红外 CO₂）、其他 10（Sharp 红外 4 路、ORP 计、pH Pro、TDS、JoyStick、DFR0332 风扇、DFR0144 四路 Relay Shield）。每个仍然是独立 ID / 独立 ZIP / 独立 manifest。
- 构建器扩展：新增 `kind: 'uart'`——积木只有 TX/RX 引脚下拉（默认 P16/P15，可改），波特率、帧协议与固定地址（URM 的 0x11）放在驱动里；UART 设备自动带 `from machine import UART` 与 `_dfr_uart` 端口缓存。I2C 沿用 SCL/SDA 接口与自动地址探测。新增 `src/dfrobot/i2c-sensors.js`、`uart-sensors.js`、`special-devices.js`，全部按同一 `devices.js` 目录汇入。
- 新增演示《DFRobot-I2C-UART演示》（`D:\work\mpython-projects\DFRobot-I2C-UART演示.mxml`，9 步，43 个有效积木 / 25 条语句）：SHT20、MLX90614、A02YYUW、PM2.5 的读数保存到变量后 OLED 四行显示；DFR0144 通道 1 吸合/断开、DFR0332 风扇 PWM 启停。UART 两路分别用 TX/RX = P16/P15 与 P14/P13。参考生成代码 103 个非空行 / 3497 字符，Python 3.8 `py_compile` 通过。
- 验证：Node 测试 **47 / 47** 通过（新增 I2C/UART/特殊设备的字段域、地址封装、UART 导入与回退、DFR0144/风扇生成断言）。仿真脚本扩展为三组场景：默认/备用 I2C 地址、10 个新 I2C、10 个 UART、Sharp/ORP、DFR0144/风扇、JoyStick/pH Pro/TDS；关键读数：SHT20/Si7021/DHT20 25.0℃/50.0%RH、BH1750 500lx、MLX90614 30.0/25.0℃、ADXL345 1.0/−0.5/0.391g、LIS2DH 1.0/−0.5/2.0g、TCS34725 C/R/G/B=1000/500/300/200、INA219 12.0V/1234.5mA/14814mW、BNO055 90/−10/15°、A02YYUW 1953mm、ME007YS 3100mm、A01NYUB 7500mm、URM07 202cm、URM06-UART 4660mm、URM08-UART 202cm、TF Mini 300cm/强度 600、TFmini Plus 1200cm/600、PM2.5 16/32/48、CO₂ 500ppm、TDS 879.1ppm、pH Pro 6.3、JoyStick 310/969/z=1、ORP −1027.9mV、Sharp 150/24.4/4.0cm（含钳位）、DFR0144 P2/P7 写入与风扇 PWM 512。全积木与场景代码 Python 3.8 编译通过。
- **未上板**；另外 3.4.0 新演示的 mPython 原版引擎 UI 渲染本次没有在 DSH 面板重新读取（DSH 窗口当前停在另一个对话的会话上）；它已通过 `mpython_edit` 写入、参考生成器与 Python 编译验证；3.3.0 的两个演示此前已在真实原版引擎验证。剩余 197 个待后续、48 个初筛不直接适配、35 个资料缺失/待公布。

### 2026-12-27 按 wiki 三板块全量拆分（3.3.0）

- 需求：把 wiki 的「传感器 / 功能模块 / 继电器」里所有模块逐设备独立适配，**地址码改成接口（如 P15、P16）**，不要融合。
- 盘点：三个板块 408 条导航 → 353 个唯一键；本批适配 40 个（板块内 39 个 + 板块外 SER0006 舵机）；剩余 230 待后续批次、49 初筛不直接适配、35 资料缺失/待公布。完整逐条表见 [docs/DFRobot-适配总表.md](docs/DFRobot-适配总表.md)。
- 结构改造：`src/dfrobot-extension.js` 从「2 套融合扩展」改为 40 个独立设备扩展；Block Factory 文件、每设备 manifest 和 ZIP 全部自动生成；`block_other_data.json` 根清单含 40 条。安装脚本改为从包内 manifest 读 ID，不再硬编码。
- 原版引擎修复：① 表达式生成器原先返回字符串，mPython 的 value 生成器要求 `[code, ORDER_ATOMIC]`，否则 `workspaceToCode` 失败；② mPython 的 OLED 行显示 `message` 输入 check 为 String，数值表达式不能直接插槽，演示改为「先存变量再显示」，DSH 块目录也同步去掉了数值类型。修复后真实 DSH 中两个演示都完整生成代码。
- 实测（真实 DSH，重新打开面板后读取 mPython 原版引擎）：《DFRobot-配件演示》原来 74 个积木、迁到接口化积木后仍 74 个；官方代码 151 个非空行 / 4805 字符，与参考生成器逐行（去掉 UIA 丢失的缩进/首尾空白后）完全一致；《DFRobot-传感器扩展演示》45 个积木、66 个非空行 / 2323 字符，同样逐行一致；两份参考代码 Python 3.8 `py_compile` 通过。（UIA 文本会把缩进吞掉，因此没有做原始字节 SHA 对比。）
- 仿真（`node scripts/verify-dfrobot-simulation.mjs`）：默认地址与 0x44/0x77 备用地址两条路径都通过——SHT31 25.0℃/50.0%RH、BMP280 25.08℃/1006.56hPa、URM09 123cm/25.4℃；模拟量 LM35 25.0℃、URM09 模拟 123.0cm、声级计 90.0dBA、ML8511 8.37mW/cm²；数字读数 1/0；舵机 120→(999 钳位)180→(-5 钳位)0；I2C 默认 P19/P20 与自定义 P15/P16 总线、RGB、继电器/蜂鸣器写接口事件全部符合预期；场景代码与全积木代码均 Python 3.8 编译通过。
- 范围与边界：**不是 353 个全部完成**——功能模块里大量是 Arduino 扩展板、树莓派 HAT、转接板、独立控制器（继电器板块 6 个里只有 DFR0473、DFR0017 能直接数字控制；DFR0222 自带 MCU+网口、DFR0144 是 Arduino Shield、DFR0289 是 POE/USB 控制器、DFR0290 需 RS485 收发器），还有下架/空页。这些没有伪造积木，逐条列在总表里。**全程无实物上板**。

### 2026-12-27 DFRobot Gravity 配件适配（3.2.0）

- 需求：先把 mPython 0.8.8 的「自制扩展」机制摸清，再给 DFRobot wiki 的配件做适配；GitHub/插件市场步骤先暂停。
- 查清并落地：Block Factory → `blockly_other/<id>/{blocks.js,generators.js,toolbox.xml}` + `block_other_data.json`；`master: mPython,mPython_V3`、`type: sensor_extension / Actuator_extension`、`other: 1`。自制扩展 ZIP 由 `scripts/build-dfrobot-extension.mjs` 从 `src/dfrobot-extension.js` 生成，`install.cmd` 只写用户目录、先备份并合并登记、`uninstall.cmd` 可撤销。
- 6 个配件 / 14 个积木：SHT31（SEN0334）、BMP280（SEN0226）、URM09（SEN0304）、DFR0473 3V 继电器、SER0006 DF9GMS 舵机、DFR0605 WS2812 RGB 灯。驱动函数按需内联，无额外 Python 库；默认 I2C P19/P20、执行器 P8/P9/P13。
- 原版引擎集成：`OfficialMpythonFrame` 用 mPython 自己的 `updateExtensionsFn` 注入自定义扩展；真实 DSH 中演示工程加载 74 个积木（含全部 DFRobot 块），官方代码 101 行 / 3380 字符与参考生成器逐字一致。
- 静态验证：Python 3.8 `py_compile` OK；仿真 I2C/执行器验证通过（SHT31 25.0/50.0、BMP280 25.08/1006.56 hPa、URM09 123cm/25.4℃、RGB×4/继电器×2/舵机 0→90→180→90）；隔离用户目录测试安装、重复安装与卸载，并确认保留原有 `keep_me` 扩展。**未上板实测**；本机 mPython 用户目录未改动。

### 2026-12-27 全量对齐（3.0.0）

- 原版引擎内置：`assets/mpython-web/` 来自本机 mPython 0.8.8-alpha.2.20261230001 的 `resources/app/build`（约 41 MB；只省略了 3 张约 80 MB 的 IoT 模板展示 GIF）；Javascript、CSS、示例、图片、字体随插件归档，离线可用。
- 面板从「同款 Blockly」改为加载 mPython 自己的引擎：用 `loadXMLCode` 灌入每步 `.mxml`，读 `teachPyCode` 作为 MicroPython 标签内容；积木的外形、配色、全部积木类型和生成代码都由 mPython 本身决定。原来的 Blockly 13.5.1 视图与参考生成器保留为引擎失败时的回退。
- DSH 实测（1920 最大化窗口）：原版引擎在 `dsh-app://app/...` 的自定义协议同源 iframe 中载入成功；面板显示 21 个积木（含主程序小图标、if 齿轮、OLED 三行），顶部元信息显示 `21 个积木 · mPython 原版引擎`；切到 MicroPython 标签展示官方生成的 680 字符代码（`from mpython import *`、`ntp.aliyun.com`、`时间已同步`）。
- 关键兼容修复：DSH 是 Electron，mPython 会因 `navigator.appVersion` 含 `Electron` 而进入等待桌面 preload 的启动分支（永远不挂载）。在入口 HTML 前注入 `mx-embed-boot` 去掉 Electron 标记后，mPython 走官方网页版启动路径，`window.vm` 正常出现。
- 官方引擎批量验证（Edge Chromium 驱动同一套 mPython 0.8.8 引擎，对 228 个官方 `.mxml` 示例逐个调用 `loadXMLCode`）：**228 / 228** 成功渲染，0 个异常、0 个 unknown block、0 个 0 积木、0 个 0 代码；最少 4 块、最多 355 块，生成代码 100–4343 字符，全部非空。此前单独试过的「发送邮件」「1956 图片」「AI 人脸检测」「离线语音合成」「掌控 IoT」等扩展示例也都无 unknown block 并生成代码。
- 只读验证：引擎的 Blockly `options.readOnly = true`；引擎顶栏/右侧/工具箱等隐藏，只留画布与官方缩放按钮；mPython 的窗口/侧栏变化会重新适配。没有把可编辑工作区暴露给面板。

### 2026-12-27 同款 Blockly 积木区（2.1.0）

- **3.0.0 起降级为回退方案**；常规路径是内置原版引擎，以下为此前阶段记录。
- 之前「积木」是自绘只读卡片，和 mPython 的 Blockly 外观差得远。现在改用真正的 **Blockly 13.5.1**（`geras` 渲染器）载入每步 `.mxml`。
- 实测对比 mPython 0.8.8 的当前工程：21 个积木、字段文本（`wifi`、`ntp.aliyun.com`、`东8区`、`1/2/3`、`时间已同步`）、下拉选项、if 齿轮与缩进结构全部与 mPython 对应；配色取自 mPython 运行中的 Blockly 主题。
- 只读验证：调用 if 齿轮的「编辑这个块」按钮没有弹出编辑界面；缩放 + / 重置按钮生效（块坐标随之变化）；点第 1 步后 Blockly 切到 `time.windows.com` 且只显示前两行 OLED，点「回到最新」又恢复 3 行；最大化窗口后积木自动放大填满。
- 新增 owner-only 的 Blockly 媒体路由并测试；客户端新增约 1.35 MB 的 Blockly 代码（已打包进 `client.js`，运行不依赖 `node_modules`）。许可证见 `THIRD-PARTY-NOTICES.md` 与 `licenses/Blockly-LICENSE.txt`。

### 2026-12-27 按钮显示修复

浅色主题下，右上角「在 mPython 中打开」和帮助弹窗的「知道了，去看本鱼写」主按钮曾显示成纯黑矩形：通用 `.mx-page button { color: inherit; }` 的优先级高于 `.mx-btn-primary`，把白字覆盖成了深色。现已改为零优先级的 `.mx-page :where(button)` reset，并增加 `tests/ui.test.mjs` 回归测试（当前共 46 项全部通过）。修复后已用系统截图确认按钮文字和外跳图标清晰可见。

## 已知限制与未验证

- 不是完整可编辑的 mPython IDE：全量积木与官方生成代码由内置原版引擎提供，但面板**只读**、隐藏了工具箱/顶栏/右侧面板，不能拖积木、改字段、编辑 if 分支，也不能在面板里运行或烧录；要直接编辑/烧录，点「在 mPython 中打开」。
- 引擎版本固定在随包的 mPython 0.8.8-alpha.2.20261230001（与当前 mPython.lnk 一致）。mPython 升级后若想同步，需更新 `assets/mpython-web` 或设置 `mpythonBuildDir` 指向新构建；旧引擎的积木/代码结果不一定等同新版本。
- 本鱼用 `mpython_edit` 做结构化语义修改、以及回退参考预览时，覆盖 27 种内置常用积木 + 321 个 DFRobot 独立扩展积木（共 348 种）；其它积木只能保留或以整份 `xml` 替换。回退模式下未适配积木仍会提示不完整。
- 未连接真实掌控板、未烧录；代码仅做语法编译检查。
- **DFRobot 配件没有实物上板验证**：接线/供电/电平与地址跳线以 DFRobot wiki 为准；驱动公式/阈值来自 wiki 与芯片数据手册，只用仿真与静态检查。当前 110 个扩展不代表 wiki 三板块全部 353 个唯一键都已完成（逐条状态见 docs/DFRobot-适配总表.md）。mPython 自制扩展安装器只在隔离的临时用户目录验证，新批次还没装进本机真实 mPython 用户目录；要使用请先退出 mPython 再运行对应 ZIP 的 `install.cmd`。
- 已实测普通（非提权）启动路径。UAC 允许/取消的真实交互未在自动化里代替用户确认（脚本/错误路径有测试）；如设 `preferUac:true` 或直接启动失败，会显示 UAC。
- mPython 是单实例：它已经在运行时再点「在 mPython 中打开」会明确提示先关闭旧窗口；此时文件仍已安全保存。
- mPython 启动后可能载入之前的程序，需在它自己的「是否覆盖源程序？」里点「覆盖」；这是 mPython 自身状态恢复，不是本插件的编辑失败。
- CUA 窗口截图在本会话不可用（`WINDOW_CHANGED`）；已用无障碍树与系统截图核对，但未做深色主题、英文 locale 与全部积木类型的逐像素对比；mPython 侧栏/工具栏与本创作台的面板壳不追求一致。
- mPython 原版 Web 引擎不是专门为嵌入设计的：本插件隐藏了它的大部分界面并强制只读；若后续升级 mPython 后其 DOM/启动逻辑变化，可能需要重新适配 UA 注入与隐藏选择器。隐藏区域里的远程图片（例如推荐位）可能仍由引擎自行请求；面板只负责本地积木与代码。UAC/管理员启动、真实烧录、串口通信不在本插件的验收范围内。

## 开发

工作区：`D:\work\mpython-blocks`

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 入口：注册工具、`/mpython-blocks/api`、mPython 原版引擎路由与 Blockly 媒体路由；注入 UA 修复脚本 |
| `tools.js` | 4 个 Agent 工具的 ToolDefinition 与中文渲染 |
| `studio.js` | 创作状态、事件/快照、文件读写、备份、启动与快捷方式 |
| `mpython-system.js` | 快捷方式解析、启动环境、UAC 辅助脚本、工程快捷方式 |
| `mpython-web.js` | 发现随包/安装目录中的 mPython Web 构建并给出可用版本 |
| `src/mxml.js` | mxml 解析、校验、序列化与 id/树结构遍历 |
| `src/blockdefs.js` | 真实积木字段/输入/默认值目录 |
| `src/model.js` | 积木/值/if 分支/变量编辑规则 |
| `src/authoring.js` | ref 账本、结构化 `ops`、积木目录、改动说明 |
| `src/generator.js` | mPython 0.8.8 兼容的 MicroPython 参考生成器 |
| `src/OfficialMpythonFrame.jsx` | 原版引擎 iframe 桥：载入、只读、隐藏外壳、读官方代码 |
| `src/blockly-defs.js` | 同款 Blockly 主题、mPython 自定义积木定义与中文 locale |
| `src/dfrobot/` | DFRobot 设备目录与生成器：`pins.js`（接口引脚域）、`extension-builder.js`（每设备独立扩展/Block Factory/DSH 目录/生成器）、`devices.js`（核心 7 个 + 汇总）、`gpio-devices.js`（33 个模拟/数字/蜂鸣器）、`i2c-sensors.js`（14 个 I2C）、`uart-sensors.js`（10 个 UART）、`special-devices.js`（10 个 Sharp/水质/摇杆/风扇/DFR0144）、`i2c-sensors-b3.js`（10 个 I2C）、`sensor-analog-b3.js`（16 个模拟）、`sensor-digital-b3.js`（4 个数字/8421）、`dht-sensors.js`（2 个 DHT）、`uart-sensors-b3.js`（4 个 UART） |
| `src/dfrobot-extension.js` | DFRobot 目录入口：把 `src/dfrobot/` 组装为 `DFR_EXTENSIONS`（110 个）、`DFROBOT_EXTENSION_JS`、DSH 块定义、参考生成器记录与元数据 |
| `src/BlocklyView.jsx` | 只读 Blockly 工作区组件（加载快照/自适应缩放/回退） |
| `src/SnapshotView.jsx` | 卡片式只读积木树（未适配积木的回退视图） |
| `src/app.jsx` / `src/styles.css` | 创作过程面板 |
| `assets/from-network-time.mxml` | 内置的官方「从网络同步时间」模板（来自 mPython 安装包；版权归 mPython 所有） |
| `assets/blockly-media/` | Blockly 自带媒体资源（缩放图标、光标、下拉箭头等；Apache-2.0，见 `licenses/`） |
| `assets/mpython-web/` | 随插件内置的 mPython 0.8.8 原版 Web 引擎（41.3 MB；来源、改动与 CC0 元数据见 `licenses/mPython-NOTICE.md`） |
| `extensions/dfrobot-gravity/` | 110 个独立设备的 mPython 自制扩展：`blockly_other/<id>/`、`packages/<id>.zip`、根 manifest、合集 ZIP、安装/卸载脚本与说明 |
| `examples/DFRobot-配件演示.mxml` | 核心 7 个设备（SHT31/BMP280/URM09/DFR0473/DF9GMS/DFR0605）的演示：74 块，I2C 用 SCL/SDA 接口（迁移自 3.2.0 演示） |
| `examples/DFRobot-传感器扩展演示.mxml` | 3.3.0 基础传感器演示：LM35、光线、声音、URM09 模拟、大按钮、震动，45 块，14 步 |
| `examples/DFRobot-I2C-UART演示.mxml` | 3.4.0 演示：SHT20、MLX90614、A02YYUW、PM2.5、DFR0144、DFR0332 风扇，43 块，9 步 |
| `examples/DFRobot-环境传感演示.mxml` | 3.5.0 演示：BME280、VEML7700、DHT22、BMI160、TF03 100m、甲醛 DAC、8421 编码器，52 块，10 步 |
| `docs/DFRobot-适配总表.md` / `.csv` | wiki 三板块 408 条导航 / 353 个唯一键的逐条适配状态与后续批次；由 `scripts/build-dfrobot-catalog.mjs` 生成 |
| `tests/dfrobot-simulation/` | mPython 仿真桩与场景断言（Python 3.8）；`scripts/verify-dfrobot-simulation.mjs` 生成场景代码并运行（含备用 I2C 地址、GPIO、舵机钳位、RGB） |
| `THIRD-PARTY-NOTICES.md`、`licenses/` | 第三方组件与许可证说明 |
| `tests/` | Node 测试与 mPython 实际代码基准 `fixtures/mpython-aliyun-code.txt`；`fixtures/dfrobot-*` 为全积木/场景生成物 |
| `scripts/` | `build.mjs`（客户端）、`build-dfrobot-extension.mjs`（110 个包）、`build-dfrobot-catalog.mjs`（总表）、`verify-dfrobot-simulation.mjs`（仿真） |

```powershell
# 构建 client.js：先安装 blockly 构建依赖（运行时不依赖 node_modules）
& 'C:\Program Files\nodejs\npm.cmd' install --prefix 'D:\work\mpython-blocks'
# esbuild 位于工作区 .tools，可用 ESBUILD_DIR 指定
& 'C:\Program Files\nodejs\node.exe' 'D:\work\mpython-blocks\scripts\build.mjs'

# 重新生成 110 个 mPython 独立扩展与 ZIP（修改 src/dfrobot/ 后）
& 'C:\Program Files\nodejs\node.exe' 'D:\work\mpython-blocks\scripts\build-dfrobot-extension.mjs'

# 重新生成 wiki 三板块全量适配总表（需 .tmp-wiki 抓取缓存）
& 'C:\Program Files\nodejs\node.exe' 'D:\work\mpython-blocks\scripts\build-dfrobot-catalog.mjs'

# 生成场景代码、Python 3.8 py_compile 与 I2C/GPIO/执行器仿真
& 'C:\Program Files\nodejs\node.exe' 'D:\work\mpython-blocks\scripts\verify-dfrobot-simulation.mjs'

# 测试
& 'C:\Program Files\nodejs\node.exe' --test 'D:\work\mpython-blocks\tests\*.test.mjs'

# 安装（首次）
# 在 DSH 插件页「添加插件」→ 选 D:\work\mpython-blocks；当前 profile 已链接安装。
```

更新内置引擎：从对应版本 mPython 的 `resources/app/build` 复制到 `assets/mpython-web`（可省略 `img/siot-template-pic*.gif`），`mpython-web.js` 会自动读取新 `index.html` 标题里的版本号。

参考：[mPython 2.x 官方 API 文档](https://mpython.readthedocs.io/zh-cn/v2.1.1/library/mPython/mpython.html)。本插件的 mxml 解析/结构化编辑规则、回退生成器来自本机安装的 mPython 0.8.8 资源（`resources/app/build/js/app.f1cb8a2b.js` 等）及 228 个官方示例；内置原版 Web 引擎的许可与来源见 `licenses/mPython-NOTICE.md`。Blockly 按 Apache-2.0 随客户端打包，详见 `THIRD-PARTY-NOTICES.md`。

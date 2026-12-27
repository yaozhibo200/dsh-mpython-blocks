import fs from 'node:fs';
const all = JSON.parse(fs.readFileSync('D:/work/.tmp-wiki/all-skus.json','utf8'));
import { DFR_DEVICES, DFR_EXTENSIONS } from '../src/dfrobot-extension.js';
const adapted = new Map(DFR_DEVICES.map(d => [d.sku || ('id:'+d.id), d]));
// page coverage by href
const pageByHref = new Map();
for (const f of fs.readdirSync('D:/work/.tmp-wiki/pages').filter(f=>f.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync('D:/work/.tmp-wiki/pages/'+f,'utf8'));
  const ok = j.bodyLen >= 120 && !(j.finalUrl||'').endsWith('/404');
  pageByHref.set(j.href, (pageByHref.get(j.href)||false) || ok);
}
function status(a){
  const sku=a.key;
  if (adapted.has(sku) || (a.sku && adapted.has(a.sku))) return ['done','已适配（3.5.0）'];
  const hrefs=a.hrefs||[];
  if (hrefs.length && hrefs.every(h=>!pageByHref.get(h))) return ['missing','资料缺失/已下架（wiki 空页或 404）'];
  if (a.title.includes('即将公布')) return ['pending','待公布'];
  if (a.cat==='继电器') {
    if (sku==='DFR0222') return ['incompatible','不直接适配：X-Board 网络继电器（自带 Atmel MCU + W5100 网口）'];
    if (sku==='DFR0144') return ['incompatible','不直接适配：Arduino Relay Shield（7–12V，数字口 2/7/8/10）'];
    if (sku==='DFR0289') return ['incompatible','不直接适配：POE/USB 8 路网络继电器控制器（上位机/USB）'];
    if (sku==='DFR0290') return ['later','后需评估：POE/RS485 8 路继电器控制器（需 RS485 收发器）'];
  }
  if (/Shield|HAT|Expansion|扩展板|转接板|转接器|转接模块|Raspberry|树莓派|LattePanda|HDMI|POE|Dongle|X-Board|主控|Mainboard/i.test(a.title)) return ['incompatible','不直接适配：板卡/扩展板/转接件/独立控制器（无独立可编程外设驱动）'];
  return ['later','待适配（后续批次）'];
}
const rows=[]; const counts={};
for(const a of all){ const [st,label]=status(a); counts[st]=(counts[st]||0)+1; rows.push({...a,status:st,note:label}); }
console.log(counts);
// adapted not in boards
for(const [sku,d] of adapted){ if(!all.some(a=>a.key===sku||a.sku===sku)){ const cat = (sku >= 'SEN0294' && sku <= 'SEN0299') ? '传感器（薄膜压力系列 SEN0293–SEN0299 补充）' : (sku === 'SEN0161-V2' ? '传感器（SEN0161 同页的 V2 型号补充）' : (sku === 'SEN0329' ? '传感器（SEN0328 同页的 180m 型号补充）' : '其他（wiki 三板块之外）')); rows.push({key:sku,sku,title:d.name,cat,groups:[d.group||''],hrefs:[],status:'done',note:'已适配（3.5.0）'}); } }

const byStatus = {}; for(const r of rows) (byStatus[r.status] ||= []).push(r);
const extByDevice = new Map(DFR_EXTENSIONS.map(e=>[e.deviceId,e]));
const lines=[];
const inBoardDone = all.filter(a => adapted.has(a.key) || (a.sku && adapted.has(a.sku))).length;
const outsideDone = DFR_DEVICES.length - inBoardDone;
lines.push('# DFRobot wiki 三板块 · 全量适配清单（3.5.0）','');
lines.push('数据来源：https://wiki.dfrobot.com.cn/ 首页导航树里的「传感器」「功能模块」「继电器」三个板块，抓取日期 2026-12-27。','');
lines.push('## 一眼看全','');
lines.push('| 项目 | 数量 |','| --- | --- |');
lines.push(`| 导航条目（三个板块） | 408 |`);
lines.push(`| 去重后唯一 SKU / 条目 | ${all.length}（含少量无 SKU 条目） |`);
lines.push(`| 已适配并拆成独立扩展的设备 | ${DFR_DEVICES.length}（三板块内 ${inBoardDone} 个 + 三板块外/同页系列补充 ${outsideDone} 个：SER0006、SEN0161-V2、SEN0329 与 SEN0294–SEN0299） |`);
lines.push(`| 本批生成的独立扩展包 | ${DFR_EXTENSIONS.length} 个（全部在 \`extensions/dfrobot-gravity/packages/\`） |`);
lines.push(`| 待后续批次 | ${(counts.later||0)} |`);
lines.push(`| 不直接适配（板卡/转接件/独立控制器等） | ${(counts.incompatible||0)} |`);
lines.push(`| 资料缺失/下架/待公布 | ${(counts.missing||0)+(counts.pending||0)} |`);
lines.push('');
lines.push('> 结论：**不是所有 wiki 条目都能在掌控板上驱动**。三板块共 408 条导航、353 个唯一键；其中有相当比例是 Arduino 扩展板、树莓派 HAT、转接板、独立网络继电器控制器或已下架页面。本鱼只给**能真实落到掌控板接口上的设备**出驱动，不伪造积木；未完成部分的状态逐条见下表。','');
lines.push(`## 已适配的 ${DFR_DEVICES.length} 个独立扩展（每设备一个，不融合）`,'');
lines.push('| 扩展 ID | SKU | 设备 | 类别 | 接口 | 积木数 |');
lines.push('| --- | --- | --- | --- | --- | --- |');
for(const d of DFR_DEVICES){ const e=extByDevice.get(d.id); const kind=d.kind==='i2c'?'I2C':d.kind==='uart'?'UART TX/RX':d.kind==='analog'?'模拟 P0–P3':d.kind==='digital'?'数字 GPIO':d.kind==='actuator'?'执行器/输出':'多接口/自定义'; lines.push(`| \`${e.id}\` | ${d.sku} | ${d.name.replace(/\|/g,'/')} | ${d.group||'—'} | ${kind} | ${e.blocks.length} |`); }
lines.push('');
lines.push('## 关键设计','');
lines.push('- **地址码 → 接口引脚**：I2C 传感器不再暴露地址字段，改为 SCL、SDA 两个下拉字段（默认 P19/P20，可选其它数字引脚）；SHT3x 自动探测 0x45→0x44、BMP280 0x76→0x77、SHT20/Si7021 0x40、MLX90614 0x5A、ADXL345 0x53、LIS2DH 0x18/0x19、TCS34725 0x29、INA219 0x45/0x44/0x41/0x40、BNO055 0x28/0x29、DHT20 0x38、BH1750 0x23，URM09 0x11 等全部由驱动处理。');
lines.push('- **接口域**：模拟量只有 P0–P3（ADC）；数字量 P0–P16、P19、P20；PWM P0–P16；I2C 选 SCL/SDA；UART 选 TX/RX（默认 TX=P16、RX=P15，波特率写在驱动里）；摇杆是 X/Y 模拟 + Z 数字三个接口。');
lines.push(`- **每个设备独立**：${DFR_EXTENSIONS.length} 个扩展各自有独立 ID、积木、生成器、toolbox.xml、元数据条目、ZIP 安装包；安装/卸载只影响该设备。`);
lines.push('- **限制与边界**：所有驱动仅做静态/仿真验证，没有实物上板；5V 器件、超 3.3V 输入、窄脉冲轮询、预热、校准、多 UART 共用 UART(1) 等提醒写在各扩展 README 与设备说明里。','');
lines.push('## 已完成 / 后续批次','');
lines.push('**3.5.0 本轮（继续传感器板块，功能模块仍暂停）新增 36 个**：');
lines.push('- I2C 10 个：BME280（SEN0236）、BMP280 模块版（SEN0372）、BMP180（TOY0058）、TMP100（TOY0045）、BMP388（SEN0251 Gravity / SEN0371 模块）、BMI160（SEN0250）、CCS811（SEN0318）、VEML7700 环境光（SEN0228）、VEML6075 紫外线（SEN0303）。');
lines.push('- 模拟 16 个：pH 计 V2（SEN0161-V2）、浊度（SEN0189）、模拟防水土壤（SEN0308）、20A 电流（SEN0214）、水压（SEN0257）、电流转电压（SEN0262）、TS01 0–3V 红外测温（SEN0256）、锥形 pH（SEN0249）、薄膜压力 SEN0293–SEN0299 七个、甲醛 DAC（SEN0231）。');
lines.push('- 数字 4 个：数字晃动（SEN0289）、Mini 寻线（SEN0017）、8421 编码器 DFR0721（垂直）/ DFR0722（水平）。');
lines.push('- DHT 2 个：DHT11（DFR0067）、DHT22（SEN0137）——使用固件内置 dht 模块。');
lines.push('- UART 4 个：TF03 100m（SEN0328）、TF03 180m（SEN0329）、TF02（SEN0238）、24GHz 微波测距雷达（SEN0306，57600bps）。');
lines.push('');
lines.push('**3.4.0（传感器 + 继电器）新增 34 个（历史）**：I2C 14（SHT20、SHT30、SHT31 Breakout、SHT31-DIS-F、SHT35、Si7021、DHT20、BH1750、MLX90614、ADXL345、LIS2DH、TCS34725、INA219、BNO055）；UART 10（A02YYUW、ME007YS、A01NYUB、URM07、URM06-UART、URM08-UART、TF Mini、TFmini Plus、PM2.5、红外 CO₂）；其他 10（Sharp 红外 4 路、ORP 计、pH Pro、TDS、JoyStick、DFR0332 风扇、DFR0144 四路 Relay Shield）。');
lines.push('');
lines.push('**仍待后续（按可适配性再分批）**：');
lines.push('1. I2C 剩余：BME680（SEN0248/SEN0375）、BMX160（SEN0373）、VL53L0X/VL53L1X、PAJ7620U2、APDS9960 颜色挥手（SEN0187）、AS7341（SEN0364/0365）、电容指纹（SEN0348）、小 MU/HuskyLens、URM13（I2C 模式）等（部分需复杂初始化或固件）。');
lines.push('2. UART / RS485 剩余：URM13（SEN0352）、URM14/URM08-RS485（需收发器）、SEN0254 红外阵列（Modbus）、SEN0258 10DOF、RS01 毫米波雷达（SEN0489，RS485）、SEN0300/0301 防水超声波（触发式）、SEN0314 小 MU、SEN0305 HuskyLens、SEN0237 溶解氧、SEN0337 TOF Sense、SEN0001 URM37、SEN0149/0151/0152 等。');
lines.push('3. 模拟/数字剩余：电导率 EC（DFR0300）、溶解氧（SEN0237 模拟）、DS18B20/KIT0021（单总线）、SEN0160 称重、SEN0144 GP2Y10、DFR0143 MMA7361、SEN0178 FXLN83XX、SEN0241 巡线光敏（5V 输出）、IR 收发（DFR0094/0095/0107）、SEN0230/0235 编码器脉冲、SEN0101 TCS3200、SEN0203/0213/0240 心电/肌电/心率、SEN0170 风速（wiki 明确掌控板不可用，建议改 RS485 风速变送器）等。');
lines.push('4. 功能模块：按主人要求继续暂停（已适配的只有 DFR0605）；电磁阀 FIT0616/FIT0617 已向主人说明需 12V + 继电器，本轮未做；继电器板块里 DFR0222/DFR0289/DFR0290 为非直接适配（见逐条清单）。','');
lines.push('## 全量逐条清单','');
lines.push('> 状态是自动初筛 + 人工核对继电器/已适配项的结果：`待后续批次` 表示接口上有可能适配、尚未实现；`不直接适配` 多为板卡/扩展板/转接件/独立控制器。初筛之外的实际可行性会在对应批次逐条核对 wiki 后更新。','');
const order=[['done','✅ 已适配（3.5.0）'],['later','🟡 待后续批次'],['pending','🟠 待公布'],['incompatible','⛔ 不直接适配'],['missing','❓ 资料缺失/下架']];
for(const [st,label] of order){ const arr=byStatus[st]||[]; if(!arr.length) continue; lines.push(`### ${label}（${arr.length}）`,''); lines.push('| SKU / 键 | 设备（wiki 标题） | 分类 | 状态/原因 |','| --- | --- | --- | --- |'); for(const r of arr.sort((a,b)=>a.cat.localeCompare(b.cat)||a.title.localeCompare(b.title))) lines.push(`| ${r.sku||r.key} | ${String(r.title).replace(/^SKU\s*|^_SKU_/,'').replace(/\|/g,'/')} | ${r.cat}${r.groups?.length?' / '+r.groups.join('、'):''} | ${r.note} |`); lines.push(''); }
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/DFRobot-适配总表.md', lines.join('\n')+'\n');
// CSV
const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
const csv=['SKU,标题,板块,分组,状态,说明'];
for(const r of rows.sort((a,b)=>a.cat.localeCompare(b.cat)||a.title.localeCompare(b.title))) csv.push([r.sku||r.key,r.title,r.cat,(r.groups||[]).join(' / '),r.note].map(esc).join(','));
fs.writeFileSync('docs/DFRobot-适配总表.csv','\ufeff'+csv.join('\n')+'\n');
console.log('wrote docs; rows',rows.length,'lines',lines.length);

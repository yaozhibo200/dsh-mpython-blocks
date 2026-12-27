(function () {
  Blockly.Blocks["dfr_sen0291_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0291_update",
  "message0": "更新 INA219 电压、电流、功率（SCL %1 / SDA %2）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "SCL",
      "options": [
        [
          "P0",
          "0"
        ],
        [
          "P1",
          "1"
        ],
        [
          "P2",
          "2"
        ],
        [
          "P3",
          "3"
        ],
        [
          "P4",
          "4"
        ],
        [
          "P5",
          "5"
        ],
        [
          "P6",
          "6"
        ],
        [
          "P7",
          "7"
        ],
        [
          "P8",
          "8"
        ],
        [
          "P9",
          "9"
        ],
        [
          "P10",
          "10"
        ],
        [
          "P11",
          "11"
        ],
        [
          "P12",
          "12"
        ],
        [
          "P13",
          "13"
        ],
        [
          "P14",
          "14"
        ],
        [
          "P15",
          "15"
        ],
        [
          "P16",
          "16"
        ],
        [
          "P19",
          "19"
        ],
        [
          "P20",
          "20"
        ]
      ]
    },
    {
      "type": "field_dropdown",
      "name": "SDA",
      "options": [
        [
          "P0",
          "0"
        ],
        [
          "P1",
          "1"
        ],
        [
          "P2",
          "2"
        ],
        [
          "P3",
          "3"
        ],
        [
          "P4",
          "4"
        ],
        [
          "P5",
          "5"
        ],
        [
          "P6",
          "6"
        ],
        [
          "P7",
          "7"
        ],
        [
          "P8",
          "8"
        ],
        [
          "P9",
          "9"
        ],
        [
          "P10",
          "10"
        ],
        [
          "P11",
          "11"
        ],
        [
          "P12",
          "12"
        ],
        [
          "P13",
          "13"
        ],
        [
          "P14",
          "14"
        ],
        [
          "P15",
          "15"
        ],
        [
          "P16",
          "16"
        ],
        [
          "P19",
          "19"
        ],
        [
          "P20",
          "20"
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Gravity I2C 数字功率计（INA219）（SEN0291）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。INA219；默认地址 0x45，自动探测 0x45/0x44/0x41/0x40；按模块 R100（0.1Ω）采样电阻换算，电流=分流电压/0.1Ω。配置寄存器 0x399F（32V、±320mV、12-bit）；量程约 0–26V、±8A（以模块额定为准）。"
}); } };
  Blockly.Blocks["dfr_sen0291_voltage"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0291_voltage",
  "message0": "INA219 电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电压；先执行「更新 INA219 电压、电流、功率」积木。"
}); } };
  Blockly.Blocks["dfr_sen0291_current"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0291_current",
  "message0": "INA219 电流（mA）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电流；先执行「更新 INA219 电压、电流、功率」积木。"
}); } };
  Blockly.Blocks["dfr_sen0291_power"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0291_power",
  "message0": "INA219 功率（mW）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "功率；先执行「更新 INA219 电压、电流、功率」积木。"
}); } };
})();

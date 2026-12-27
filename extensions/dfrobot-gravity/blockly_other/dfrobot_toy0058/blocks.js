(function () {
  Blockly.Blocks["dfr_toy0058_update"] = { init: function () { this.jsonInit({
  "type": "dfr_toy0058_update",
  "message0": "更新 BMP180 温度与气压（SCL %1 / SDA %2）",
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
  "tooltip": "BMP180 大气压强传感器（TOY0058）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。wiki 标 5V 供电（模块带稳压；I2C 电平需确认与 3.3V 主控兼容）；固定地址 0x77；OSR=0 单次测量，温度/气压按 BMP180 数据手册浮点补偿（气压单位 Pa→hPa）。"
}); } };
  Blockly.Blocks["dfr_toy0058_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_toy0058_temperature",
  "message0": "BMP180 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BMP180 温度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_toy0058_pressure"] = { init: function () { this.jsonInit({
  "type": "dfr_toy0058_pressure",
  "message0": "BMP180 气压（hPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "气压；先执行「更新 BMP180 温度与气压」积木。"
}); } };
})();

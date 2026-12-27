(function () {
  Blockly.Blocks["dfr_sen0371_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0371_update",
  "message0": "更新 BMP388 模块 温度与气压（SCL %1 / SDA %2）",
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
  "tooltip": "BMP388 数字气压传感器模块（SEN0371）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5.5V；默认 I2C 地址 0x76（wiki 标注），驱动同样兼容 0x77；芯片 ID 0x50；与 SEN0251 同芯片同驱动算法，Breakout 板型。"
}); } };
  Blockly.Blocks["dfr_sen0371_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0371_temperature",
  "message0": "BMP388 模块 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BMP388 模块 温度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_sen0371_pressure"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0371_pressure",
  "message0": "BMP388 模块 气压（hPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "气压；先执行「更新 BMP388 模块 温度与气压」积木。"
}); } };
})();

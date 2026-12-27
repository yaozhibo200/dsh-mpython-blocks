(function () {
  Blockly.Blocks["dfr_sen0372_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0372_update",
  "message0": "更新 BMP280 模块 温度与气压（SCL %1 / SDA %2）",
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
  "tooltip": "BMP280 数字气压温度传感器模块（SEN0372）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5.5V；I2C 0x76/0x77 自动探测；与 Gravity BMP280（SEN0226）同芯片、同一驱动算法，仅板型不同（Breakout）。默认 SCL=P19、SDA=P20。"
}); } };
  Blockly.Blocks["dfr_sen0372_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0372_temperature",
  "message0": "BMP280 模块 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BMP280 模块 温度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_sen0372_pressure"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0372_pressure",
  "message0": "BMP280 模块 气压（hPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "气压；先执行「更新 BMP280 模块 温度与气压」积木。"
}); } };
})();

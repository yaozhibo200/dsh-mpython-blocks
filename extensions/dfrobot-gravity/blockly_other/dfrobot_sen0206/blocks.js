(function () {
  Blockly.Blocks["dfr_sen0206_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0206_update",
  "message0": "更新 MLX90614 物体温度与环境温度（SCL %1 / SDA %2）",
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
  "tooltip": "MLX90614 红外测温传感器（SEN0206/SEN0263）（SEN0206）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。I2C 地址 0x5A；RAM 0x06 为物体温度、0x07 为环境温度；原始值 ×0.02 − 273.15（℃）。SEN0206 视场 35°，SEN0263 视场 5°；3.3–5V 供电。"
}); } };
  Blockly.Blocks["dfr_sen0206_object"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0206_object",
  "message0": "MLX90614 物体温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "物体温度；先执行「更新 MLX90614 物体温度与环境温度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0206_ambient"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0206_ambient",
  "message0": "MLX90614 环境温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "环境温度；先执行「更新 MLX90614 物体温度与环境温度」积木。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0032_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0032_update",
  "message0": "更新 ADXL345 三轴加速度（SCL %1 / SDA %2）",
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
  "tooltip": "ADXL345 三轴加速度传感器（SEN0032）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。I2C 地址 0x53（SDO 接 GND）；置 0x2D=0x08 进入测量，默认 ±2g（10-bit），换算 0.00390625 g/LSB；X/Y/Z 单位 g。传感器轴方向与模块安装方向有关。"
}); } };
  Blockly.Blocks["dfr_sen0032_x"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0032_x",
  "message0": "ADXL345 X 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "X 轴加速度；先执行「更新 ADXL345 三轴加速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0032_y"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0032_y",
  "message0": "ADXL345 Y 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Y 轴加速度；先执行「更新 ADXL345 三轴加速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0032_z"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0032_z",
  "message0": "ADXL345 Z 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Z 轴加速度；先执行「更新 ADXL345 三轴加速度」积木。"
}); } };
})();

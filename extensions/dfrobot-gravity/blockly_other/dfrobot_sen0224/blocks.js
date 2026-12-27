(function () {
  Blockly.Blocks["dfr_sen0224_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0224_update",
  "message0": "更新 LIS2DH 三轴加速度（SCL %1 / SDA %2）",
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
  "tooltip": "Gravity I2C LIS2DH 三轴加速度传感器（SEN0224）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。LIS2DH12；地址 0x18/0x19 自动探测；CTRL_REG1=0x57（100Hz，XYZ 使能）、CTRL_REG4=0x80（BDU，±2g）；换算 1mg/LSB = 0.001 g/LSB。"
}); } };
  Blockly.Blocks["dfr_sen0224_x"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0224_x",
  "message0": "LIS2DH X 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "X 轴加速度；先执行「更新 LIS2DH 三轴加速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0224_y"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0224_y",
  "message0": "LIS2DH Y 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Y 轴加速度；先执行「更新 LIS2DH 三轴加速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0224_z"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0224_z",
  "message0": "LIS2DH Z 轴加速度（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Z 轴加速度；先执行「更新 LIS2DH 三轴加速度」积木。"
}); } };
})();

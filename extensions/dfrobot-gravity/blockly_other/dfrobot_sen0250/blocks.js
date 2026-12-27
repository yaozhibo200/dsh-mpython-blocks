(function () {
  Blockly.Blocks["dfr_sen0250_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_update",
  "message0": "更新 BMI160 加速度与角速度（SCL %1 / SDA %2）",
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
  "tooltip": "Gravity BMI160 6 轴惯性运动传感器（SEN0250）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.2–6V；I2C 地址 0x69（SDO 接 VCC，wiki 默认）/0x68（SDO 接地）自动探测；±2g（16384 LSB/g）与 ±125°/s（262.4 LSB/°/s），100Hz 正常模式；芯片 ID 0xD1。"
}); } };
  Blockly.Blocks["dfr_sen0250_ax"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_ax",
  "message0": "BMI160 加速度 X（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "加速度 X；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0250_ay"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_ay",
  "message0": "BMI160 加速度 Y（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "加速度 Y；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0250_az"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_az",
  "message0": "BMI160 加速度 Z（g）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "加速度 Z；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0250_gx"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_gx",
  "message0": "BMI160 角速度 X（°/s）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "角速度 X；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0250_gy"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_gy",
  "message0": "BMI160 角速度 Y（°/s）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "角速度 Y；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0250_gz"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0250_gz",
  "message0": "BMI160 角速度 Z（°/s）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "角速度 Z；先执行「更新 BMI160 加速度与角速度」积木。"
}); } };
})();

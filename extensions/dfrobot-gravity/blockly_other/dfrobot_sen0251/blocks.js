(function () {
  Blockly.Blocks["dfr_sen0251_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0251_update",
  "message0": "更新 BMP388 温度与气压（SCL %1 / SDA %2）",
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
  "tooltip": "Gravity BMP388 气压温度传感器（SEN0251）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5.5V；地址 0x76/0x77（SDO）自动探测；芯片 ID 0x50；采用 Bosch BMP3 整数补偿公式（PX4 实现），forced 单次测量（OSR=×1），300–1250 hPa。"
}); } };
  Blockly.Blocks["dfr_sen0251_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0251_temperature",
  "message0": "BMP388 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BMP388 温度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_sen0251_pressure"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0251_pressure",
  "message0": "BMP388 气压（hPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "气压；先执行「更新 BMP388 温度与气压」积木。"
}); } };
})();

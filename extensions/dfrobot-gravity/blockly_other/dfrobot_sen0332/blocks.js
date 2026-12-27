(function () {
  Blockly.Blocks["dfr_sen0332_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0332_update",
  "message0": "更新 SHT31-DIS-F 温湿度（SCL %1 / SDA %2）",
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
  "tooltip": "SHT31-DIS-F 温湿度传感器（SEN0332）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。Breakout 6Pin，2.15–5.5V；地址 0x44/0x45 自动探测；DIS-F 为带防护膜的版本。"
}); } };
  Blockly.Blocks["dfr_sen0332_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0332_temperature",
  "message0": "SHT31-DIS-F 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 SHT31-DIS-F 温湿度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0332_humidity"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0332_humidity",
  "message0": "SHT31-DIS-F 湿度（%RH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "湿度；先执行「更新 SHT31-DIS-F 温湿度」积木。"
}); } };
})();

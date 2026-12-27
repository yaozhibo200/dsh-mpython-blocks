(function () {
  Blockly.Blocks["dfr_sen0227_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0227_update",
  "message0": "更新 SHT20 温湿度（SCL %1 / SDA %2）",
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
  "tooltip": "SHT20 I2C 防水型温湿传感器（SEN0227）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。地址 0x40；无保持命令 0xF3/0xF5，温度/湿度各读 3 字节（第 3 字节 CRC 不校验）。防水探头，I2C 默认 SCL=P19、SDA=P20。"
}); } };
  Blockly.Blocks["dfr_sen0227_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0227_temperature",
  "message0": "SHT20 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 SHT20 温湿度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0227_humidity"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0227_humidity",
  "message0": "SHT20 湿度（%RH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "湿度；先执行「更新 SHT20 温湿度」积木。"
}); } };
})();

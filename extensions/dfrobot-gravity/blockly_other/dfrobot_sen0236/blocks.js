(function () {
  Blockly.Blocks["dfr_sen0236_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0236_update",
  "message0": "更新 BME280 温度、湿度与气压（SCL %1 / SDA %2）",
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
  "tooltip": "BME280 环境传感器（温度/湿度/气压）（SEN0236）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5V；地址 0x76/0x77 自动探测；芯片 ID 0x60；BME280 标准补偿公式（温度/气压同 BMP280，湿度按 H1–H6）。默认 SCL=P19、SDA=P20。"
}); } };
  Blockly.Blocks["dfr_sen0236_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0236_temperature",
  "message0": "BME280 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BME280 温度、湿度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_sen0236_humidity"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0236_humidity",
  "message0": "BME280 湿度（%RH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "湿度；先执行「更新 BME280 温度、湿度与气压」积木。"
}); } };
  Blockly.Blocks["dfr_sen0236_pressure"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0236_pressure",
  "message0": "BME280 气压（hPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "气压；先执行「更新 BME280 温度、湿度与气压」积木。"
}); } };
})();

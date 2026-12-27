(function () {
  Blockly.Blocks["dfr_sen0318_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0318_update",
  "message0": "更新 CCS811 eCO2 与 TVOC（SCL %1 / SDA %2）",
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
  "tooltip": "Gravity CCS811 数字空气质量传感器（SEN0318）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5.5V；I2C 0x5A（默认）/0x5B 自动探测；芯片需预热约 15s；驱动首次更新会启动应用模式并等待 1.1s（1s 采样周期），之后读 0x02 起 8 字节。eCO2 400–8000ppm、TVOC 0–1100ppb；芯片有 I2C 时钟延展，wiki 提醒部分主控不兼容。"
}); } };
  Blockly.Blocks["dfr_sen0318_eco2"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0318_eco2",
  "message0": "CCS811 eCO2（ppm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "eCO2；先执行「更新 CCS811 eCO2 与 TVOC」积木。"
}); } };
  Blockly.Blocks["dfr_sen0318_tvoc"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0318_tvoc",
  "message0": "CCS811 TVOC（ppb）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "TVOC；先执行「更新 CCS811 eCO2 与 TVOC」积木。"
}); } };
})();

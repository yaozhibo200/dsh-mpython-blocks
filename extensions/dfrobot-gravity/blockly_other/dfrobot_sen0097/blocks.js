(function () {
  Blockly.Blocks["dfr_sen0097_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0097_update",
  "message0": "更新 BH1750 光照度（SCL %1 / SDA %2）",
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
  "tooltip": "BH1750 数字环境光传感器（SEN0097）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。I2C 地址 0x23（ADDR 接高可到 0x5C；本扩展只用默认 0x23）；连续高分辨率模式，等待 180ms 读取；照度 = raw / 1.2，范围 1–65535 lx，精度约 ±20%。"
}); } };
  Blockly.Blocks["dfr_sen0097_lux"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0097_lux",
  "message0": "BH1750 光照度（lx）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "光照度；先执行「更新 BH1750 光照度」积木。"
}); } };
})();

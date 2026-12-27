(function () {
  Blockly.Blocks["dfr_sen0220_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0220_update",
  "message0": "更新 CO₂ 红外 CO₂ 浓度（TX %1 / RX %2）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "TX",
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
      "name": "RX",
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
  "tooltip": "红外二氧化碳传感器（0–50000ppm）（SEN0220）：UART 9600 bps；接口为 TX/RX 引脚。9600bps；发送 9 字节命令 FF 01 86 00 00 00 00 00 79，等 450ms 读 9 字节应答，浓度 = 应答[2]<<8 | 应答[3]，单位 ppm，量程 0–50000ppm；预热约 3 分钟。4.5–5.5V / 平均 <85mA，请 5V 独立供电并共地。"
}); } };
  Blockly.Blocks["dfr_sen0220_co2"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0220_co2",
  "message0": "CO₂ 红外 CO₂ 浓度（ppm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "CO₂ 浓度；先执行「更新 CO₂ 红外 CO₂ 浓度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0220_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0220_valid",
  "message0": "CO₂ 红外 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 CO₂ 红外 CO₂ 浓度」积木。"
}); } };
})();

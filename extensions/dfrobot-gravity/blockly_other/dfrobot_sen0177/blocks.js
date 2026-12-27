(function () {
  Blockly.Blocks["dfr_sen0177_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0177_update",
  "message0": "更新 PM2.5 PM1.0、PM2.5 与 PM10（TX %1 / RX %2）",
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
  "tooltip": "PM2.5 激光粉尘传感器（SEN0177）：UART 9600 bps；接口为 TX/RX 引脚。PMS 系列 32 字节帧：0x42 0x4D + 帧长 + 数据 + 校验和（前 30 字节累加）；PM1.0/PM2.5/PM10（CF=1）在 data[4..9]，单位 μg/m³；9600bps 8N1。wiki 要求 4.95–5.05V 供电且电流较大，请独立 5V 供电并共地；TTL 电平以模块版本为准。"
}); } };
  Blockly.Blocks["dfr_sen0177_pm1"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0177_pm1",
  "message0": "PM2.5 PM1.0（μg/m³）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "PM1.0；先执行「更新 PM2.5 PM1.0、PM2.5 与 PM10」积木。"
}); } };
  Blockly.Blocks["dfr_sen0177_pm25"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0177_pm25",
  "message0": "PM2.5 PM2.5（μg/m³）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "PM2.5；先执行「更新 PM2.5 PM1.0、PM2.5 与 PM10」积木。"
}); } };
  Blockly.Blocks["dfr_sen0177_pm10"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0177_pm10",
  "message0": "PM2.5 PM10（μg/m³）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "PM10；先执行「更新 PM2.5 PM1.0、PM2.5 与 PM10」积木。"
}); } };
  Blockly.Blocks["dfr_sen0177_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0177_valid",
  "message0": "PM2.5 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 PM2.5 PM1.0、PM2.5 与 PM10」积木。"
}); } };
})();

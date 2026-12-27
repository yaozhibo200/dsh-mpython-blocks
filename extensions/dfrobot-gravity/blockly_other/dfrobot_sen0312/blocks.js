(function () {
  Blockly.Blocks["dfr_sen0312_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0312_update",
  "message0": "更新 ME007YS 距离（TX %1 / RX %2）",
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
  "tooltip": "ME007YS 防水超声波传感器（SEN0312）：UART 9600 bps；接口为 TX/RX 引脚。9600bps 8N1；0xFF + DATA_H + DATA_L + SUM，距离=(H<<8|L) mm；量程 28–450cm（280–4500mm），盲区 0–28cm；3.3–5V 供电，平均电流 <8mA。"
}); } };
  Blockly.Blocks["dfr_sen0312_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0312_distance",
  "message0": "ME007YS 距离（mm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 ME007YS 距离」积木。"
}); } };
  Blockly.Blocks["dfr_sen0312_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0312_valid",
  "message0": "ME007YS 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 ME007YS 距离」积木。"
}); } };
})();

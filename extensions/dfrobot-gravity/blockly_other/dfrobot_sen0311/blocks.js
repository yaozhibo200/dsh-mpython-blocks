(function () {
  Blockly.Blocks["dfr_sen0311_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0311_update",
  "message0": "更新 A02YYUW 距离（TX %1 / RX %2）",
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
  "tooltip": "A02YYUW 防水超声波传感器（SEN0311）：UART 9600 bps；接口为 TX/RX 引脚。9600bps 8N1；每 100/500ms 主动输出 4 字节帧：0xFF + DATA_H + DATA_L + SUM，距离=(H<<8|L) mm；3–450cm（30–4500mm）。RX 悬空/高电平为处理值（500ms），上电前拉低为实时值（100ms）。3.3–5V 供电。"
}); } };
  Blockly.Blocks["dfr_sen0311_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0311_distance",
  "message0": "A02YYUW 距离（mm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 A02YYUW 距离」积木。"
}); } };
  Blockly.Blocks["dfr_sen0311_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0311_valid",
  "message0": "A02YYUW 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 A02YYUW 距离」积木。"
}); } };
})();

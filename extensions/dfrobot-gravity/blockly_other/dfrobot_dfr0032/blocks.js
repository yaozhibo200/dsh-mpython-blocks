(function () {
  Blockly.Blocks["dfr_dfr0032_set"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0032_set",
  "message0": "DFR0032 蜂鸣器（接口 %1）%2",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "PIN",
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
      "name": "STATE",
      "options": [
        [
          "发声（高电平）",
          "1"
        ],
        [
          "停止（低电平）",
          "0"
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "DFR0032 数字蜂鸣器：高电平发声，低电平停止。wiki 标供电 +5V，请确认电平安全。"
}); } };
})();

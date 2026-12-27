(function () {
  Blockly.Blocks["dfr_dfr0017_set"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0017_set",
  "message0": "DFR0017 数字继电器（接口 %1）%2",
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
          "吸合（高电平）",
          "1"
        ],
        [
          "断开（低电平）",
          "0"
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "DFR0017：控制信号标称 5V TTL；掌控板 3.3V 高电平可能吸合不牢，建议改用 DFR0473 或电平转换。"
}); } };
})();

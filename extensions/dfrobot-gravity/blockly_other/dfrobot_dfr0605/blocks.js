(function () {
  Blockly.Blocks["dfr_dfr0605_init"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0605_init",
  "message0": "初始化 DFR0605 RGB 灯（接口 %1，灯珠数 %2）",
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
        ]
      ]
    },
    {
      "type": "field_input",
      "name": "COUNT",
      "text": "1"
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "DFR0605：WS2812 单总线 RGB 灯，可级联 1–100 个灯珠；接口默认 P13。"
}); } };
  Blockly.Blocks["dfr_dfr0605_set_color"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0605_set_color",
  "message0": "DFR0605 RGB 灯（接口 %1）显示 R %2 G %3 B %4",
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
        ]
      ]
    },
    {
      "type": "field_input",
      "name": "RED",
      "text": "255"
    },
    {
      "type": "field_input",
      "name": "GREEN",
      "text": "0"
    },
    {
      "type": "field_input",
      "name": "BLUE",
      "text": "0"
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "把所有灯珠设为该 RGB 颜色（每路 0–255）并立即刷新。未初始化时按 1 个灯珠自动初始化。"
}); } };
  Blockly.Blocks["dfr_dfr0605_off"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0605_off",
  "message0": "熄灭 DFR0605 RGB 灯（接口 %1）",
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
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "把所有灯珠设为黑色并刷新。"
}); } };
})();

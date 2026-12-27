(function () {
  Blockly.Blocks["dfr_dfr0061_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0061_update",
  "message0": "更新 JoyStick 摇杆 X 轴（%1）Y 轴（%2）Z 按键（%3）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "X",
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
        ]
      ]
    },
    {
      "type": "field_dropdown",
      "name": "Y",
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
        ]
      ]
    },
    {
      "type": "field_dropdown",
      "name": "Z",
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
  "tooltip": "DFR0061 摇杆：X/Y 为模拟 ADC（0–4095），Z 为数字按键（0/1）。"
}); } };
  Blockly.Blocks["dfr_dfr0061_x"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0061_x",
  "message0": "JoyStick X 轴（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "X 轴 ADC 原始值。"
}); } };
  Blockly.Blocks["dfr_dfr0061_y"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0061_y",
  "message0": "JoyStick Y 轴（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Y 轴 ADC 原始值。"
}); } };
  Blockly.Blocks["dfr_dfr0061_z"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0061_z",
  "message0": "JoyStick Z 按键（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Z 按键状态，按下为高电平。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_dfr0027_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0027_update",
  "message0": "更新 震动传感器 状态（接口 %1）",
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
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字震动传感器（DFR0027）：数字量传感器。平时输出高电平，震动时输出低电平脉冲（低电平有效）；脉冲很短时轮询可能漏检。"
}); } };
  Blockly.Blocks["dfr_dfr0027_state"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0027_state",
  "message0": "震动传感器 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

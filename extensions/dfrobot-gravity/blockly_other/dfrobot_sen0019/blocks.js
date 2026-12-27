(function () {
  Blockly.Blocks["dfr_sen0019_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0019_update",
  "message0": "更新 红外避障 状态（接口 %1）",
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
  "tooltip": "红外数字避障传感器（SEN0019）：数字量传感器。NPN 常开：平时输出高电平，检测到目标时输出低电平（低电平有效）。wiki 建议 5V±2% 供电；若用 5V，请确认输出高电平不超过 3.3V 或加分压/电平转换。"
}); } };
  Blockly.Blocks["dfr_sen0019_state"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0019_state",
  "message0": "红外避障 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

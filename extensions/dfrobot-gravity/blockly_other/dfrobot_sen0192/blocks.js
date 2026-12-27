(function () {
  Blockly.Blocks["dfr_sen0192_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0192_update",
  "message0": "更新 微波运动 状态（接口 %1）",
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
  "tooltip": "微波运动传感器（SEN0192）：数字量传感器。5V±0.25V 供电；检测到移动物体时输出由高变低约 0.5s。5V 高电平可能超过掌控板 IO 耐压，请先确认并做分压/电平转换。"
}); } };
  Blockly.Blocks["dfr_sen0192_state"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0192_state",
  "message0": "微波运动 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

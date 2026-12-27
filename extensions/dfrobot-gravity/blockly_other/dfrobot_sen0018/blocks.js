(function () {
  Blockly.Blocks["dfr_sen0018_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0018_update",
  "message0": "更新 人体红外 状态（接口 %1）",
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
  "tooltip": "数字人体红外热释电运动传感器（SEN0018）：数字量传感器。探测到活动（人/动物在范围内）输出高电平，无信号为低电平；输出高电平 wiki 标称约 4V，建议用 3.3V 供电并确认 IO 电平安全。"
}); } };
  Blockly.Blocks["dfr_sen0018_state"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0018_state",
  "message0": "人体红外 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

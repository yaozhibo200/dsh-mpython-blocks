(function () {
  Blockly.Blocks["dfr_dfr0423_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0423_update",
  "message0": "更新 自锁按钮 状态（接口 %1）",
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
  "tooltip": "自锁按钮模块（DFR0423）：数字量传感器。按一下锁存、再按一下释放；数字输出脚反映锁存状态（具体高低以实测为准）。"
}); } };
  Blockly.Blocks["dfr_dfr0423_state"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0423_state",
  "message0": "自锁按钮 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

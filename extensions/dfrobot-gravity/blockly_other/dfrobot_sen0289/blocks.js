(function () {
  Blockly.Blocks["dfr_sen0289_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0289_update",
  "message0": "更新 数字晃动 状态（接口 %1）",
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
  "tooltip": "数字晃动传感器（SEN0289）：数字量传感器。3.3–5.0V；静止输出高电平（1），沿模块箭头方向（+Y→Y-）甩动时输出低电平脉冲（0），单方向敏感；状态 1=静止、0=检测到晃动。"
}); } };
  Blockly.Blocks["dfr_sen0289_state"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0289_state",
  "message0": "数字晃动 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

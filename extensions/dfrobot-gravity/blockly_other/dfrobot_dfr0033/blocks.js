(function () {
  Blockly.Blocks["dfr_dfr0033_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0033_update",
  "message0": "更新 磁感应 状态（接口 %1）",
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
  "tooltip": "数字贴片磁感应传感器（DFR0033）：数字量传感器。wiki 页面对触发电平的前后表述不一致（一处写“平时高、检测到磁性低”，另一处写“磁性靠近输出高”）。本扩展只如实返回接口电平（0/1），请以板载指示灯/实测为准。"
}); } };
  Blockly.Blocks["dfr_dfr0033_state"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0033_state",
  "message0": "磁感应 状态（0/1）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数字接口电平：0 = 低电平，1 = 高电平；有效电平请参考扩展说明。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0309_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0309_update",
  "message0": "更新 TFmini Plus 距离与信号强度（TX %1 / RX %2）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "TX",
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
      "name": "RX",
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
  "tooltip": "TFmini Plus 激光测距传感器（12m）（SEN0309）：UART 115200 bps；接口为 TX/RX 引脚。TFmini Plus：wiki 页与 TFmini 共用协议（0x59 0x59 帧、距离 cm、0.1–12m）；使用 UART 115200bps（若模块被配置成其它波特率需改回）；4.5–6V 供电与共地。"
}); } };
  Blockly.Blocks["dfr_sen0309_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0309_distance",
  "message0": "TFmini Plus 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 TFmini Plus 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0309_strength"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0309_strength",
  "message0": "TFmini Plus 信号强度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "信号强度；先执行「更新 TFmini Plus 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0309_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0309_valid",
  "message0": "TFmini Plus 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 TFmini Plus 距离与信号强度」积木。"
}); } };
})();

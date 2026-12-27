(function () {
  Blockly.Blocks["dfr_sen0238_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0238_update",
  "message0": "更新 TF02 距离与信号强度（TX %1 / RX %2）",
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
  "tooltip": "DE-LIDAR TF02 ToF 激光测距（22m）（SEN0238）：UART 115200 bps；接口为 TX/RX 引脚。wiki 现标题为 TF02（22m）：默认 115200bps（TF 系列常规默认值，wiki 未单列），9 字节帧 0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH SUM，距离 cm、强度为相对值；量程 0.4–22m（40–2200cm），4.5–6V 供电、TTL 0–3.3V；若测量超出 40–2200cm 读数会异常。"
}); } };
  Blockly.Blocks["dfr_sen0238_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0238_distance",
  "message0": "TF02 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 TF02 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0238_strength"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0238_strength",
  "message0": "TF02 信号强度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "信号强度；先执行「更新 TF02 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0238_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0238_valid",
  "message0": "TF02 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 TF02 距离与信号强度」积木。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0259_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0259_update",
  "message0": "更新 TF Mini 距离与信号强度（TX %1 / RX %2）",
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
  "tooltip": "TF Mini LiDAR ToF 激光测距（12m）（SEN0259）：UART 115200 bps；接口为 TX/RX 引脚。TFmini：115200bps（出厂默认；如被上位机改过波特率需自行改回）；9 字节帧 0x59 0x59 DistL DistH StrengthL StrengthH TempL TempH SUM，距离单位 cm，0.3–12m；4.5–6V 供电（5V 外接），UART TTL 与掌控板共地。"
}); } };
  Blockly.Blocks["dfr_sen0259_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0259_distance",
  "message0": "TF Mini 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 TF Mini 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0259_strength"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0259_strength",
  "message0": "TF Mini 信号强度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "信号强度；先执行「更新 TF Mini 距离与信号强度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0259_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0259_valid",
  "message0": "TF Mini 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 TF Mini 距离与信号强度」积木。"
}); } };
})();

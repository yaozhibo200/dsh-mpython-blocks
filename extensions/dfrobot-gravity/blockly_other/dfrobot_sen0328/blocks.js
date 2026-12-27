(function () {
  Blockly.Blocks["dfr_sen0328_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0328_update",
  "message0": "更新 TF03 100m 距离（TX %1 / RX %2）",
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
  "tooltip": "TF03 ToF 激光测距（100m）（SEN0328）：UART 115200 bps；接口为 TX/RX 引脚。TF03 100m：115200bps 8N1，LVTTL（0–3.3V）；9 字节帧 0x59 0x59 DIST_L DIST_H 4 保留字节 SUM（前 8 字节和低 8 位），距离 cm；量程 0.1–100m（90% 反射率）；5–24V 供电（LVTTL 通信电平）；默认主动输出。"
}); } };
  Blockly.Blocks["dfr_sen0328_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0328_distance",
  "message0": "TF03 100m 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 TF03 100m 距离」积木。"
}); } };
  Blockly.Blocks["dfr_sen0328_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0328_valid",
  "message0": "TF03 100m 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 TF03 100m 距离」积木。"
}); } };
})();

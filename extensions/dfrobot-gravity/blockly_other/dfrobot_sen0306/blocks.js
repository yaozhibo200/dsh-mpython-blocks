(function () {
  Blockly.Blocks["dfr_sen0306_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0306_update",
  "message0": "更新 微波雷达 距离（TX %1 / RX %2）",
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
  "tooltip": "24GHz 微波测距雷达（SEN0306）：UART 57600 bps；接口为 TX/RX 引脚。24GHz FMCW 微波测距：57600bps、3.3V TTL；4–8V 供电（>100mA）；默认距离帧 0xFF 0xFF 0xFF + 距离高/低（cm）+ 0x00 0x00 0x00，量程 0.5–20m，刷新 10Hz。wiki 的「距离+频谱」模式（模式选择端口 6 接地）帧长不同，本驱动只解析默认距离帧。"
}); } };
  Blockly.Blocks["dfr_sen0306_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0306_distance",
  "message0": "微波雷达 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 微波雷达 距离」积木。"
}); } };
  Blockly.Blocks["dfr_sen0306_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0306_valid",
  "message0": "微波雷达 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 微波雷达 距离」积木。"
}); } };
})();

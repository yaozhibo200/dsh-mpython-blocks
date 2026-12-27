(function () {
  Blockly.Blocks["dfr_sen0150_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0150_update",
  "message0": "更新 URM06 距离（TX %1 / RX %2）",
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
  "tooltip": "URM06-UART 大功率超声波测距模块（SEN0150）：UART 19200 bps；接口为 TX/RX 引脚。19200bps 8N1，固定地址 0x11；命令 55 AA 11 00 02 12，应答 8 字节，距离为 mm（wiki：0x1234 = 4660mm）；3.3V TTL 串口，但模块需 6–12V / 2A 独立供电，请与掌控板共地并确认电平。"
}); } };
  Blockly.Blocks["dfr_sen0150_distance"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0150_distance",
  "message0": "URM06 距离（mm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离；先执行「更新 URM06 距离」积木。"
}); } };
  Blockly.Blocks["dfr_sen0150_valid"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0150_valid",
  "message0": "URM06 数据有效（1=有效）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "数据有效；先执行「更新 URM06 距离」积木。"
}); } };
})();

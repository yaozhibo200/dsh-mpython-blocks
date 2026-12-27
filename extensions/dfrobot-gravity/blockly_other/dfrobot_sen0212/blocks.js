(function () {
  Blockly.Blocks["dfr_sen0212_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0212_update",
  "message0": "更新 TCS34725 RGBC 颜色数据（SCL %1 / SDA %2）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "SCL",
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
      "name": "SDA",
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
  "tooltip": "TCS34725 颜色传感器（SEN0212）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。I2C 地址 0x29；ATIME=0xEB（约 50ms）、增益 4×；读 8 字节得到 Clear/Red/Green/Blue 16 位原始值。模块 LED 脚悬空/高电平亮、低电平灭，本扩展不控制 LED；检测距离约 3–10mm。"
}); } };
  Blockly.Blocks["dfr_sen0212_clear"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0212_clear",
  "message0": "TCS34725 Clear（C）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "Clear（C）；先执行「更新 TCS34725 RGBC 颜色数据」积木。"
}); } };
  Blockly.Blocks["dfr_sen0212_red"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0212_red",
  "message0": "TCS34725 红色（R）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "红色（R）；先执行「更新 TCS34725 RGBC 颜色数据」积木。"
}); } };
  Blockly.Blocks["dfr_sen0212_green"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0212_green",
  "message0": "TCS34725 绿色（G）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "绿色（G）；先执行「更新 TCS34725 RGBC 颜色数据」积木。"
}); } };
  Blockly.Blocks["dfr_sen0212_blue"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0212_blue",
  "message0": "TCS34725 蓝色（B）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "蓝色（B）；先执行「更新 TCS34725 RGBC 颜色数据」积木。"
}); } };
})();

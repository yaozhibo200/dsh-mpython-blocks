(function () {
  Blockly.Blocks["dfr_sen0303_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0303_update",
  "message0": "更新 VEML6075 UVA、UVB 与 UV 指数（SCL %1 / SDA %2）",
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
  "tooltip": "VEML6075 紫外线传感器（SEN0303）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5V；I2C 0x10，ID 寄存器 0x0C=0x26；CONF=0x0018（100ms、high dynamic、使能）；按 Adafruit/MicroPython 系数：UVA=raw-2.22·C1-1.33·C2，UVB=raw-2.95·C1-1.74·C2，UVI=(UVA·0.001461+UVB·0.002591)/2；系数为经验值，实际强度需按光源校准。"
}); } };
  Blockly.Blocks["dfr_sen0303_uva"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0303_uva",
  "message0": "VEML6075 UVA（计算值）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "UVA（计算值）；先执行「更新 VEML6075 UVA、UVB 与 UV 指数」积木。"
}); } };
  Blockly.Blocks["dfr_sen0303_uvb"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0303_uvb",
  "message0": "VEML6075 UVB（计算值）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "UVB（计算值）；先执行「更新 VEML6075 UVA、UVB 与 UV 指数」积木。"
}); } };
  Blockly.Blocks["dfr_sen0303_uvi"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0303_uvi",
  "message0": "VEML6075 UV 指数",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "UV 指数；先执行「更新 VEML6075 UVA、UVB 与 UV 指数」积木。"
}); } };
})();

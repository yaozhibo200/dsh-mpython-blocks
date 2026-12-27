(function () {
  Blockly.Blocks["dfr_sen0228_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0228_update",
  "message0": "更新 VEML7700 环境光（SCL %1 / SDA %2）",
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
  "tooltip": "Gravity 数字环境光传感器（VEML7700）（SEN0228）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。3.3–5V；I2C 0x10；配置 ALS_CONF_0=0x0000（100ms、×1 增益、使能），分辨率 0.0672 lx/ct（按 Adafruit VEML7700 库 resolution 0.0042 × (800/100) × (2/1)）；wiki 标量程 0–120klx、精度 0.0036 lx/ct（数据手册旧值）。"
}); } };
  Blockly.Blocks["dfr_sen0228_lux"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0228_lux",
  "message0": "VEML7700 光照度（lx）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "光照度；先执行「更新 VEML7700 环境光」积木。"
}); } };
  Blockly.Blocks["dfr_sen0228_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0228_raw",
  "message0": "VEML7700 原始计数（ct）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "原始计数；先执行「更新 VEML7700 环境光」积木。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0137_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0137_update",
  "message0": "更新 DHT22 温湿度（接口 %1）",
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
  "tooltip": "高精度 DHT22 温湿度传感器（SEN0137）：单总线温湿度传感器，使用固件内置 dht 模块。DHT22：3.3–5V，-40–80℃（±0.5℃）、0–100%RH（±2%RH），分辨率 0.1℃/0.1%RH。默认接 P8；数据线通常需 4.7–10kΩ 上拉（模块/底板自带时可不加）。依赖固件内置 dht 模块，读取间隔建议 ≥2s。"
}); } };
  Blockly.Blocks["dfr_sen0137_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0137_temperature",
  "message0": "DHT22 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0137_humidity"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0137_humidity",
  "message0": "DHT22 湿度（%RH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "相对湿度；先执行「更新」积木。"
}); } };
})();

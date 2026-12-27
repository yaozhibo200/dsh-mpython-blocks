(function () {
  Blockly.Blocks["dfr_dfr0067_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0067_update",
  "message0": "更新 DHT11 温湿度（接口 %1）",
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
  "tooltip": "DHT11 数字温湿度传感器 V2（DFR0067）：单总线温湿度传感器，使用固件内置 dht 模块。DHT11（V2）：0–50℃（±2℃）、20–90%RH（±5%RH），分辨率 1℃/1%RH。wiki 标 +5V 供电；建议 3.3V 供电（多数模块 3.3V 可工作），避免 5V 数据线超过掌控板 IO 电平；数据线通常需 4.7–10kΩ 上拉（模块多自带）。依赖固件内置 dht 模块，读取间隔建议 ≥1s。"
}); } };
  Blockly.Blocks["dfr_dfr0067_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0067_temperature",
  "message0": "DHT11 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0067_humidity"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0067_humidity",
  "message0": "DHT11 湿度（%RH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "相对湿度；先执行「更新」积木。"
}); } };
})();

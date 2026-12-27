(function () {
  Blockly.Blocks["dfr_sen0231_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0231_update",
  "message0": "更新 甲醛 浓度（接口 %1）",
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
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 200,
  "tooltip": "甲醛传感器（DAC 模式）（SEN0231）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。甲醛传感器（DAC 模式）：3.3–6V 供电，把板上 SW 拨到 DAC；0.4V=0ppm、2.0V=5ppm 线性，输出 0.4–2.0V 可直接接 ADC；预热 ≤3 分钟。wiki 推荐 UART 模式（9600）精度更高，本扩展采用其 DAC 模式。"
}); } };
  Blockly.Blocks["dfr_sen0231_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0231_value",
  "message0": "甲醛 浓度（ppm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "浓度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0231_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0231_raw",
  "message0": "甲醛 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

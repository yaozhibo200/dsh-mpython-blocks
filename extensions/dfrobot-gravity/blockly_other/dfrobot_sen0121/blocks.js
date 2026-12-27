(function () {
  Blockly.Blocks["dfr_sen0121_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0121_update",
  "message0": "更新 水分 湿度（接口 %1）",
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
  "tooltip": "水分传感器（SEN0121）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。输出电压随湿度变化；用 3.3V 供电时输出约 0–3.0V，请勿用 5V 供电后直接接 ADC。"
}); } };
  Blockly.Blocks["dfr_sen0121_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0121_value",
  "message0": "水分 湿度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "湿度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0121_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0121_raw",
  "message0": "水分 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

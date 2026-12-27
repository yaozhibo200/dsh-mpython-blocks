(function () {
  Blockly.Blocks["dfr_sen0308_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0308_update",
  "message0": "更新 防水土壤 输出电压（接口 %1）",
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
  "tooltip": "Gravity 模拟防水土壤湿度传感器（SEN0308）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。3.3–5.5V 供电、0–2.9V 输出，可直接接 ADC。wiki 的 UNO 示例 AirValue=570、WaterValue=0 是 10 位 ADC 值；掌控板为 12 位（0–4095），请在实际空气/水中各读一次自行定标，本扩展输出电压与原始值。"
}); } };
  Blockly.Blocks["dfr_sen0308_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0308_value",
  "message0": "防水土壤 输出电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "输出电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0308_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0308_raw",
  "message0": "防水土壤 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

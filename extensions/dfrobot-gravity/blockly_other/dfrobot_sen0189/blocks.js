(function () {
  Blockly.Blocks["dfr_sen0189_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0189_update",
  "message0": "更新 浊度 输出电压（接口 %1）",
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
  "tooltip": "浊度传感器（SEN0189）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。3.3–5V 供电；模块 A/D 开关拨到 A；模拟输出随浊度增大而减小。5V 供电时输出 0–4.5V（清水约 4.1V），掌控板 ADC 仅 3.3V，5V 使用需分压；wiki 注明 3.3V 供电时标定曲线不适用、只宜作相对比较，因此本扩展只给电压/原始值，不输出 NTU。"
}); } };
  Blockly.Blocks["dfr_sen0189_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0189_value",
  "message0": "浊度 输出电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "输出电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0189_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0189_raw",
  "message0": "浊度 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0244_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0244_update",
  "message0": "更新 TDS TDS（接口 %1）",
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
  "tooltip": "模拟 TDS 传感器（SEN0244）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。DFRobot 公式：TDS=(133.42V³−255.86V²+857.39V)×0.5，单位 ppm，量程 0–1000ppm；本扩展未做温度补偿（按 25℃ 近似）。信号板 3.3–5.5V 供电、模拟输出 0–2.3V；探头不能用于 >55℃ 的水。"
}); } };
  Blockly.Blocks["dfr_sen0244_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0244_value",
  "message0": "TDS TDS（ppm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "TDS的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0244_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0244_raw",
  "message0": "TDS 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0249_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0249_update",
  "message0": "更新 锥形 pH pH 值（接口 %1）",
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
  "tooltip": "模拟锥形 pH 计（SEN0249）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。锥形 pH 计：信号板 +5.0V 供电、输出 0–4.0V（0–10pH）；掌控板 ADC 仅 3.3V，直接接会超量程，需先分压并按分压比重算，再按 4.0/7.0 标准液校准（wiki 有 OFFSET 调零）；公式 3.5×V 是未分压、OFFSET=0 的参考换算。"
}); } };
  Blockly.Blocks["dfr_sen0249_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0249_value",
  "message0": "锥形 pH pH 值（pH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "pH 值的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0249_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0249_raw",
  "message0": "锥形 pH 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

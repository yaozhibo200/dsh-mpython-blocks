(function () {
  Blockly.Blocks["dfr_sen0175_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0175_update",
  "message0": "更新 ML8511 UV 紫外线强度（接口 %1）",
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
  "tooltip": "ML8511 紫外线传感器（SEN0175）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。输出 1.0–2.8V 对应 UV 强度；wiki 的线性映射为 0.99–2.8V ⇒ 0–15mW/cm²（另有 2.9V 的版本参数），超出范围会钳位到 0–15。"
}); } };
  Blockly.Blocks["dfr_sen0175_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0175_value",
  "message0": "ML8511 UV 紫外线强度（mW/cm²）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "紫外线强度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0175_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0175_raw",
  "message0": "ML8511 UV 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

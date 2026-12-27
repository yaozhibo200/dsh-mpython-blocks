(function () {
  Blockly.Blocks["dfr_dfr0052_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0052_update",
  "message0": "更新 压电震动 震动（接口 %1）",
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
  "tooltip": "模拟压电陶瓷震动传感器（DFR0052）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。压电片受敲击时产生电压，静止时约 0；敲击瞬间电压可能超过 3.3V，建议先做限幅/分压保护再接入。"
}); } };
  Blockly.Blocks["dfr_dfr0052_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0052_value",
  "message0": "压电震动 震动",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "震动的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0052_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0052_raw",
  "message0": "压电震动 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

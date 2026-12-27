(function () {
  Blockly.Blocks["dfr_sen0232_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0232_update",
  "message0": "更新 声级计 声级（接口 %1）",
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
  "tooltip": "模拟声级计（分贝计）（SEN0232）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 公式：分贝值（dBA）= 输出电压（V）× 50；标称 30–130dBA（输出 0.6–2.6V）。读数有波动属正常。"
}); } };
  Blockly.Blocks["dfr_sen0232_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0232_value",
  "message0": "声级计 声级（dBA）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "声级的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0232_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0232_raw",
  "message0": "声级计 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

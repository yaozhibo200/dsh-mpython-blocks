(function () {
  Blockly.Blocks["dfr_dfr0075_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0075_update",
  "message0": "更新 ADKeyboard 按键（接口 %1）",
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
  "tooltip": "ADKeyboard 模拟五按键模块（DFR0075）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。返回值 0–4 对应 S1–S5，-1 表示没有按键（或阈值不匹配）。阈值由 wiki 的 10 位示例值（600/650/700/800/900）换算到 12 位 ADC，模块个体差异较大，建议先实测校准。"
}); } };
  Blockly.Blocks["dfr_dfr0075_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0075_value",
  "message0": "ADKeyboard 按键",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "按键的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0075_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0075_raw",
  "message0": "ADKeyboard 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

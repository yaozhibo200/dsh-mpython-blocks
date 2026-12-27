(function () {
  Blockly.Blocks["dfr_dfr0022_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0022_update",
  "message0": "更新 模拟灰度 灰度（接口 %1）",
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
  "tooltip": "模拟灰度传感器（DFR0022）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。模拟输出，不同颜色/距离的读数不同；wiki 提示明亮环境和反光材质上效果不佳。"
}); } };
  Blockly.Blocks["dfr_dfr0022_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0022_value",
  "message0": "模拟灰度 灰度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "灰度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0022_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0022_raw",
  "message0": "模拟灰度 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

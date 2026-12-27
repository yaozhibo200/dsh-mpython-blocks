(function () {
  Blockly.Blocks["dfr_dfr0053_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0053_update",
  "message0": "更新 直滑传感器 电压（接口 %1）",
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
  "tooltip": "60 行程模拟直滑传感器（DFR0053）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。滑动位置与输出电压近似线性；滑到两端时读数接近 0V / 供电电压。"
}); } };
  Blockly.Blocks["dfr_dfr0053_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0053_value",
  "message0": "直滑传感器 电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0053_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0053_raw",
  "message0": "直滑传感器 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

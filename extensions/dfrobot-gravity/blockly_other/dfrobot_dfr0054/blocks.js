(function () {
  Blockly.Blocks["dfr_dfr0054_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0054_update",
  "message0": "更新 旋转角度V1 电压（接口 %1）",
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
  "tooltip": "300° 模拟旋转角度传感器 V1（DFR0054）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。转动范围 300°；输出电压随角度近似线性变化，可用作角度/位置输入。"
}); } };
  Blockly.Blocks["dfr_dfr0054_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0054_value",
  "message0": "旋转角度V1 电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0054_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0054_raw",
  "message0": "旋转角度V1 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

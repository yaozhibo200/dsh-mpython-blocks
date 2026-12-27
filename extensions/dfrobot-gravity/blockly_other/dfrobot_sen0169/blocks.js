(function () {
  Blockly.Blocks["dfr_sen0169_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0169_update",
  "message0": "更新 pH Pro pH（接口 %1）",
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
  "tooltip": "Analog pH Meter Pro 模拟 pH 计专业版（SEN0169）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 示例公式：pH=3.5×V+Offset（Offset=0）；本扩展按 3.3V ADC 的电压换算并钳位 0–14。专业版需要先用 pH 7.00 / 4.00 / 9.18 标准液调板上电位器校准，未校准时读数只作参考；wiki 的 5V 公式在 3.3V ADC 下需对应调整，使用前请自行验证。"
}); } };
  Blockly.Blocks["dfr_sen0169_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0169_value",
  "message0": "pH Pro pH",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "pH的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0169_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0169_raw",
  "message0": "pH Pro 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0013_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0013_update",
  "message0": "更新 GP2Y0A02YK 距离（接口 %1）",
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
  "tooltip": "Sharp GP2Y0A02YK 红外测距传感器（20–150cm）（SEN0013）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 公式：距离(cm)=65×V^-1.10（由曲线拟合）；4.5–5.5V 供电、模拟输出。信号可能超过 3.3V，接掌控板前请分压/限幅；结果按标称 20–150cm 钳位，仅作趋势/参考。"
}); } };
  Blockly.Blocks["dfr_sen0013_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0013_value",
  "message0": "GP2Y0A02YK 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0013_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0013_raw",
  "message0": "GP2Y0A02YK 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

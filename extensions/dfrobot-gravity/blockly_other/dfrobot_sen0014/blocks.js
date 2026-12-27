(function () {
  Blockly.Blocks["dfr_sen0014_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0014_update",
  "message0": "更新 GP2Y0A21 距离（接口 %1）",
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
  "tooltip": "Sharp GP2Y0A21 红外测距传感器（10–80cm）（SEN0014）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 公式（10 位 ADC）：距离(mm)=67870/(value−3)−40，本扩展换算成 cm 并把 12 位 raw 折算为 10 位；10–80cm。4.5–5.5V 供电，输出可能超 3.3V，请先分压；结果按标称范围钳位。"
}); } };
  Blockly.Blocks["dfr_sen0014_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0014_value",
  "message0": "GP2Y0A21 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0014_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0014_raw",
  "message0": "GP2Y0A21 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

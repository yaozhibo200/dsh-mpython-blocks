(function () {
  Blockly.Blocks["dfr_sen0307_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0307_update",
  "message0": "更新 URM09 模拟 距离（接口 %1）",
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
  "tooltip": "URM09 模拟超声波传感器（SEN0307）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。模拟输出与距离成正比；wiki 公式以 10 位 ADC 为例，这里按 12 位满量程 4095 换算。有效量程 2–500cm，分辨率 1cm；请用 3.3V 供电并避免信号超过 3.3V。"
}); } };
  Blockly.Blocks["dfr_sen0307_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0307_value",
  "message0": "URM09 模拟 距离（cm）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "距离的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0307_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0307_raw",
  "message0": "URM09 模拟 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

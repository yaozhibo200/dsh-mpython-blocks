(function () {
  Blockly.Blocks["dfr_dfr0058_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0058_update",
  "message0": "更新 多圈角度V2 电压（接口 %1）",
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
  "tooltip": "模拟多圈旋转角度传感器 V2（DFR0058）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 样例只做了原始 ADC 读取；此处同时给出 0–3.3V 电压换算。多圈旋转时电压会在两端回绕。"
}); } };
  Blockly.Blocks["dfr_dfr0058_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0058_value",
  "message0": "多圈角度V2 电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0058_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0058_raw",
  "message0": "多圈角度V2 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

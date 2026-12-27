(function () {
  Blockly.Blocks["dfr_dfr0051_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0051_update",
  "message0": "更新 电压检测 电压（接口 %1）",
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
  "tooltip": "模拟电压检测模块 V2（DFR0051）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。模块把被测电压缩小 5 倍；掌控板 ADC 量程 3.3V，因此本扩展最多测约 16.5V（wiki 的 25V 是 5V ADC 下的上限）。信号脚不要超过 3.3V，被测电压请勿超过模块额定值。"
}); } };
  Blockly.Blocks["dfr_dfr0051_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0051_value",
  "message0": "电压检测 电压（V）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电压的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0051_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0051_raw",
  "message0": "电压检测 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

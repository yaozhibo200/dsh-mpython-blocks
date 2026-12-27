(function () {
  Blockly.Blocks["dfr_lm35_update"] = { init: function () { this.jsonInit({
  "type": "dfr_lm35_update",
  "message0": "更新 LM35 温度（接口 %1）",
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
  "tooltip": "LM35 线性模拟温度传感器（DFR0023）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。灵敏度 10mV/℃。wiki 明确提示：掌控板（ESP32）模拟输入不准，读数只能反映相对温度变化，不能当准确温度计；需要准确测温请用 SHT31 或 DS18B20。"
}); } };
  Blockly.Blocks["dfr_lm35_value"] = { init: function () { this.jsonInit({
  "type": "dfr_lm35_value",
  "message0": "LM35 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_lm35_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_lm35_raw",
  "message0": "LM35 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

(function () {
  Blockly.Blocks["dfr_sen0114_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0114_update",
  "message0": "更新 土壤湿度 湿度（接口 %1）",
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
  "tooltip": "Moisture Sensor 土壤湿度传感器（SEN0114）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。土壤越湿读数越大（wiki 的 10 位参考：0–300 干燥、300–700 湿润、700–950 浸水）；输出电压 0–2.3V，可用 3.3V 供电。"
}); } };
  Blockly.Blocks["dfr_sen0114_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0114_value",
  "message0": "土壤湿度 湿度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "湿度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0114_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0114_raw",
  "message0": "土壤湿度 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

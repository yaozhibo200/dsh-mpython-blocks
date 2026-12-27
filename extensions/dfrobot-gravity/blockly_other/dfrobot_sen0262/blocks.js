(function () {
  Blockly.Blocks["dfr_sen0262_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0262_update",
  "message0": "更新 电流转电压 电流读数（接口 %1）",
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
  "tooltip": "电流转电压传感器（SEN0262）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。3.3–5.5V 供电，0–25mA 线性转 0–3V，可直接接掌控板 ADC（4–20mA 对应 0.48–2.4V）。精度 ±0.5%FS@16bit、±2%FS@10bit；wiki 建议先用万用表实测 ADC 参考电压校准。"
}); } };
  Blockly.Blocks["dfr_sen0262_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0262_value",
  "message0": "电流转电压 电流读数（mA）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电流读数的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0262_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0262_raw",
  "message0": "电流转电压 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

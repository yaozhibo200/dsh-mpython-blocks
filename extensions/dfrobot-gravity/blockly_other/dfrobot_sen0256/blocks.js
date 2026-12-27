(function () {
  Blockly.Blocks["dfr_sen0256_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0256_update",
  "message0": "更新 TS01 温度（接口 %1）",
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
  "tooltip": "TS01 红外线温度传感器（0–3V）（SEN0256）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。TS01 红外测温：5–24V 直流供电（需外接供电并与掌控板共地），输出 0–3V；wiki 公式 T=U/3×340−70，若读数明显不对可把 340 改成 450；精度 ±0.5~±4℃。"
}); } };
  Blockly.Blocks["dfr_sen0256_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0256_value",
  "message0": "TS01 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0256_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0256_raw",
  "message0": "TS01 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

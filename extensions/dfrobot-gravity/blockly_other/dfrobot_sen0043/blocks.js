(function () {
  Blockly.Blocks["dfr_sen0043_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0043_update",
  "message0": "更新 TEMT6000 光线 光照（接口 %1）",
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
  "tooltip": "TEMT6000 模拟环境光传感器（SEN0043）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 标 5V 时输出 0–5V；请用 3.3V 供电（或分压）确保 ADC 输入不超过 3.3V。"
}); } };
  Blockly.Blocks["dfr_sen0043_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0043_value",
  "message0": "TEMT6000 光线 光照",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "光照的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0043_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0043_raw",
  "message0": "TEMT6000 光线 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

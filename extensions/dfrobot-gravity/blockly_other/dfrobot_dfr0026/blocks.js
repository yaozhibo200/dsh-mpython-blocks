(function () {
  Blockly.Blocks["dfr_dfr0026_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0026_update",
  "message0": "更新 模拟光线 光照（接口 %1）",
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
  "tooltip": "模拟环境光线传感器（DFR0026）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。光照越强读数越大；wiki 标模拟输出 0–5V，请用 3.3V 供电并确认信号不超过 3.3V。"
}); } };
  Blockly.Blocks["dfr_dfr0026_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0026_value",
  "message0": "模拟光线 光照",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "光照的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0026_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0026_raw",
  "message0": "模拟光线 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

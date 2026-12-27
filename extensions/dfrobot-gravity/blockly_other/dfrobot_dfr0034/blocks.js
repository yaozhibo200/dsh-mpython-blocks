(function () {
  Blockly.Blocks["dfr_dfr0034_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0034_update",
  "message0": "更新 模拟声音 声音（接口 %1）",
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
  "tooltip": "模拟声音传感器（DFR0034）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。声音越大读数越大，板上电位器可调增益；wiki 标 5V 供电，若用 5V 请确认输出不超过 3.3V（建议用 3.3V 供电/先分压）。"
}); } };
  Blockly.Blocks["dfr_dfr0034_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0034_value",
  "message0": "模拟声音 声音",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "声音的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0034_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0034_raw",
  "message0": "模拟声音 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

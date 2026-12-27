(function () {
  Blockly.Blocks["dfr_sen0293_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0293_update",
  "message0": "更新 薄膜压力 293 电阻（接口 %1）",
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
  "tooltip": "薄膜压力传感器 SEN0293（<20g 触发，20g–10kg+）（SEN0293）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。薄膜压力传感器（SEN0293–SEN0299 系列）：压敏电阻，wiki 示例用 10kΩ 下拉构成分压（Vcc=5V）；压力越大电阻越小，只适合定性测量。本公式按 3.3V 供电 + 10kΩ 下推：R=(3.3−V)×10/V（kΩ）；用 5V 供电需按 5V 重算并注意 ADC 量程。各型号量程/触发力见 wiki。 SEN0293：厚 0.35mm，<20g 触发，量程 20g~10kg 或更大。"
}); } };
  Blockly.Blocks["dfr_sen0293_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0293_value",
  "message0": "薄膜压力 293 电阻（kΩ）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电阻的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0293_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0293_raw",
  "message0": "薄膜压力 293 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

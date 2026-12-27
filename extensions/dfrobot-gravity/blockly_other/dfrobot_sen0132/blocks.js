(function () {
  Blockly.Blocks["dfr_sen0132_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0132_update",
  "message0": "更新 MQ-7 一氧化碳 一氧化碳（接口 %1）",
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
  "tooltip": "Gravity 模拟一氧化碳传感器（MQ-7）（SEN0132）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。原始模拟读数（越大表示浓度越高）；MQ-7 需要预热，准确 ppm 标定需要专门校准电路/算法。wiki 标 5V 供电，用 5V 时请确认输出不超过 3.3V。"
}); } };
  Blockly.Blocks["dfr_sen0132_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0132_value",
  "message0": "MQ-7 一氧化碳 一氧化碳",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "一氧化碳的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0132_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0132_raw",
  "message0": "MQ-7 一氧化碳 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

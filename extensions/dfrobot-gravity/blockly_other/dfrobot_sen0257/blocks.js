(function () {
  Blockly.Blocks["dfr_sen0257_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0257_update",
  "message0": "更新 水压 压力（接口 %1）",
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
  "tooltip": "水压传感器（SEN0257）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。Gravity 水压传感器：+5V 供电，0.5–4.5V 对应 0–1.6MPa；掌控板 ADC 仅 3.3V，5V 供电需分压并重新换算，零点 0.5V 也可能需校准。介质限无腐蚀性液体/气体，IP68 探头，精度 0.5%~1%FS。"
}); } };
  Blockly.Blocks["dfr_sen0257_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0257_value",
  "message0": "水压 压力（MPa）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "压力的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0257_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0257_raw",
  "message0": "水压 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

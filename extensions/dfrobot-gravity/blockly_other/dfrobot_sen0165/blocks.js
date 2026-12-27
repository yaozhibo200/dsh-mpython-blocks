(function () {
  Blockly.Blocks["dfr_sen0165_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0165_update",
  "message0": "更新 ORP 计 氧化还原电位（接口 %1）",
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
  "tooltip": "Analog ORP Meter 模拟 ORP 计（SEN0165）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。wiki 公式（OFFSET=0、V=5V）：ORP=2000−(10 位 ADC 值)×5000/1024，单位 mV；本扩展把 12 位 raw 折算为 10 位。需用标准液/偏移量校准；wiki 特别提醒：接上 ORP 电极时严禁按 calibration 键，否则会损坏电极。"
}); } };
  Blockly.Blocks["dfr_sen0165_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0165_value",
  "message0": "ORP 计 氧化还原电位（mV）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "氧化还原电位的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0165_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0165_raw",
  "message0": "ORP 计 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

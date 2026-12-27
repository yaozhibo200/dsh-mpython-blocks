(function () {
  Blockly.Blocks["dfr_dfr0076_update"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0076_update",
  "message0": "更新 火焰 火焰强度（接口 %1）",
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
  "tooltip": "火焰传感器（模拟）（DFR0076）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。火焰越近/红外越强，输出电压越高（探测波长 760–1100nm）；请用 3.3V 供电并避免信号超过 3.3V。"
}); } };
  Blockly.Blocks["dfr_dfr0076_value"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0076_value",
  "message0": "火焰 火焰强度",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "火焰强度的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_dfr0076_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0076_raw",
  "message0": "火焰 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

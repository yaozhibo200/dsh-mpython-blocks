(function () {
  Blockly.Blocks["dfr_sen0161_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0161_update",
  "message0": "更新 pH V2 pH 值（接口 %1）",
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
  "tooltip": "Gravity 模拟 pH 计 V2（SEN0161-V2）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。3.3–5.5V 供电、0–3.0V 输出，可直接接掌控板 P0–P3。默认曲线取自 DFRobot_PH 库（1.500V≈pH7.0、2.032V≈pH4.0，未做电极校准）；实测前需用 4.0/7.0 标准液校准，本驱动不写 EEPROM。精度 ±0.1@25℃。"
}); } };
  Blockly.Blocks["dfr_sen0161_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0161_value",
  "message0": "pH V2 pH 值（pH）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "pH 值的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0161_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0161_raw",
  "message0": "pH V2 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

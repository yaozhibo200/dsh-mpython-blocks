(function () {
  Blockly.Blocks["dfr_sen0214_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0214_update",
  "message0": "更新 20A 电流 电流读数（接口 %1）",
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
  "tooltip": "20A 电流传感器（ACS712）（SEN0214）：模拟传感器，仅支持 P0/P1/P2/P3（ADC）。ACS712-20A：+5V 供电，输出 2.5V 零点、100mV/A（±20A DC / 17A RMS AC），0.5–4.5V。掌控板 ADC 上限 3.3V，5V 供电输出会超量程，必须先分压再按分压比重新换算；本公式是未分压的 2.5V 零点参考，仅说明换算关系。"
}); } };
  Blockly.Blocks["dfr_sen0214_value"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0214_value",
  "message0": "20A 电流 电流读数（A）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "电流读数的换算结果；先执行「更新」积木。"
}); } };
  Blockly.Blocks["dfr_sen0214_raw"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0214_raw",
  "message0": "20A 电流 原始值（0–4095）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "ADC 的 12 位原始值，范围 0–4095。"
}); } };
})();

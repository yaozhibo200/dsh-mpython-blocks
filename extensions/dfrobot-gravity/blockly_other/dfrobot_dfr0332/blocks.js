(function () {
  Blockly.Blocks["dfr_dfr0332_set"] = { init: function () { this.jsonInit({
  "type": "dfr_dfr0332_set",
  "message0": "DFR0332 风扇（接口 %1）占空比 %2",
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
        ],
        [
          "P4",
          "4"
        ],
        [
          "P5",
          "5"
        ],
        [
          "P6",
          "6"
        ],
        [
          "P7",
          "7"
        ],
        [
          "P8",
          "8"
        ],
        [
          "P9",
          "9"
        ],
        [
          "P10",
          "10"
        ],
        [
          "P11",
          "11"
        ],
        [
          "P12",
          "12"
        ],
        [
          "P13",
          "13"
        ],
        [
          "P14",
          "14"
        ],
        [
          "P15",
          "15"
        ],
        [
          "P16",
          "16"
        ]
      ]
    },
    {
      "type": "field_input",
      "name": "DUTY",
      "text": "512"
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "DFR0332 风扇模块：PWM 占空比 0–1023（mPython write_analog），3–6V 供电。"
}); } };
})();

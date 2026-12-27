(function () {
  Blockly.Blocks["dfr_df9gms_angle"] = { init: function () { this.jsonInit({
  "type": "dfr_df9gms_angle",
  "message0": "DF9GMS 舵机（接口 %1）转到 %2 度",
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
      "type": "input_value",
      "name": "ANGLE",
      "check": "Number"
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 35,
  "tooltip": "DF9GMS 180° 舵机（SER0006）：接口为 PWM 引脚（默认 P9）。请用 4.8V 外部供电并与掌控板共地。"
}); } };
})();

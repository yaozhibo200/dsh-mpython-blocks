(function () {
  Blockly.Blocks["dfr_sen0374_update"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0374_update",
  "message0": "更新 BNO055 欧拉角与温度（SCL %1 / SDA %2）",
  "args0": [
    {
      "type": "field_dropdown",
      "name": "SCL",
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
        ],
        [
          "P19",
          "19"
        ],
        [
          "P20",
          "20"
        ]
      ]
    },
    {
      "type": "field_dropdown",
      "name": "SDA",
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
        ],
        [
          "P19",
          "19"
        ],
        [
          "P20",
          "20"
        ]
      ]
    }
  ],
  "previousStatement": null,
  "nextStatement": null,
  "inputsInline": true,
  "colour": 200,
  "tooltip": "BNO055 智能 9 轴姿态传感器（SEN0374）：I2C 接口，SCL/SDA 可选任意数字引脚（默认 P19/P20）。I2C 地址 0x28/0x29 自动探测；切到 NDOF 融合模式（OPR_MODE 0x3D=0x0C）；读 0x1A 起 6 字节为 heading/roll/pitch（1/16°），温度 0x34（1℃）。需上电后等待并做磁校准，姿态精度以实测为准。"
}); } };
  Blockly.Blocks["dfr_sen0374_heading"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0374_heading",
  "message0": "BNO055 航向角 Heading（°）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "航向角 Heading；先执行「更新 BNO055 欧拉角与温度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0374_roll"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0374_roll",
  "message0": "BNO055 横滚角 Roll（°）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "横滚角 Roll；先执行「更新 BNO055 欧拉角与温度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0374_pitch"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0374_pitch",
  "message0": "BNO055 俯仰角 Pitch（°）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "俯仰角 Pitch；先执行「更新 BNO055 欧拉角与温度」积木。"
}); } };
  Blockly.Blocks["dfr_sen0374_temperature"] = { init: function () { this.jsonInit({
  "type": "dfr_sen0374_temperature",
  "message0": "BNO055 温度（℃）",
  "output": "Number",
  "inputsInline": true,
  "colour": 200,
  "tooltip": "温度；先执行「更新 BNO055 欧拉角与温度」积木。"
}); } };
})();

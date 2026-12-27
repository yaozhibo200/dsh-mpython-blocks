(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_sen0251_driver": "_dfr_sen0251_t = 0.0\n_dfr_sen0251_p = 0.0\n_dfr_sen0251_cal = None\n\ndef _dfr_sen0251_s8(v):\n    return v - 256 if v > 127 else v\n\ndef _dfr_sen0251_s16(v):\n    return v - 65536 if v > 32767 else v\n\ndef _dfr_sen0251_update(scl, sda):\n    global _dfr_sen0251_t, _dfr_sen0251_p, _dfr_sen0251_cal\n    bus = _dfr_i2c(scl, sda)\n    if _dfr_sen0251_cal is None:\n        addr = 0x76\n        if bus.readfrom_mem(0x76, 0x00, 1)[0] != 0x50:\n            addr = 0x77\n            if bus.readfrom_mem(0x77, 0x00, 1)[0] != 0x50:\n                raise OSError('BMP388 not found')\n        c = bus.readfrom_mem(addr, 0x31, 21)\n        s8 = _dfr_sen0251_s8\n        s16 = _dfr_sen0251_s16\n        _dfr_sen0251_cal = (addr, c[0] | (c[1] << 8), c[2] | (c[3] << 8), s8(c[4]),\n            s16(c[5] | (c[6] << 8)), s16(c[7] | (c[8] << 8)), s8(c[9]), s8(c[10]),\n            c[11] | (c[12] << 8), c[13] | (c[14] << 8), s8(c[15]), s8(c[16]),\n            s16(c[17] | (c[18] << 8)), s8(c[19]), s8(c[20]))\n        bus.writeto_mem(addr, 0x1B, b'\\x13')\n        sleep_ms(10)\n    addr, t1, t2, t3, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11 = _dfr_sen0251_cal\n    bus.writeto_mem(addr, 0x1B, b'\\x13')\n    sleep_ms(10)\n    d = bus.readfrom_mem(addr, 0x04, 6)\n    up = d[0] | (d[1] << 8) | (d[2] << 16)\n    ut = d[3] | (d[4] << 8) | (d[5] << 16)\n    q1 = ut - (256 * t1)\n    q2 = t2 * q1\n    q3 = q1 * q1\n    q4 = q3 * t3\n    q5 = q2 * 262144 + q4\n    t_lin = q5 // 4294967296\n    _dfr_sen0251_t = round(((t_lin * 25) // 16384) / 100.0, 2)\n    q1 = t_lin * t_lin\n    q2 = q1 // 64\n    q3 = (q2 * t_lin) // 256\n    q4 = (p8 * q3) // 32\n    q5 = (p7 * q1) * 16\n    q6 = (p6 * t_lin) * 4194304\n    offset = (p5 * 140737488355328) + q4 + q5 + q6\n    q2 = (p4 * q3) // 32\n    q4 = (p3 * q1) * 4\n    q5 = (p2 - 16384) * t_lin * 2097152\n    sens = ((p1 - 16384) * 70368744177664) + q2 + q4 + q5\n    q1 = (sens // 16777216) * up\n    q2 = p10 * t_lin\n    q3 = q2 + (65536 * p9)\n    q4 = (q3 * up) // 8192\n    q5 = (up * (q4 // 10)) // 512\n    q5 = q5 * 10\n    q6 = up * up\n    q2 = (p11 * q6) // 65536\n    q3 = (q2 * up) // 128\n    q4 = (offset // 4) + q1 + q5 + q3\n    comp_press = (q4 * 25) // 1099511627776\n    _dfr_sen0251_p = round(comp_press / 10000.0, 2)"
};
  function ensure(keys) { for (var i = 0; i < keys.length; i += 1) { if (!P.definitions_[keys[i]]) P.definitions_[keys[i]] = DEFS[keys[i]]; } }
function dfrRenderBlock(spec, getField, getInput) {
  var values = {}
  var fields = spec.fields || []
  var i
  for (i = 0; i < fields.length; i += 1) {
    var f = fields[i]
    var raw = String(getField(f.name) == null ? '' : getField(f.name)).trim()
    var out = raw
    if (f.kind === 'pin' || f.kind === 'select') {
      var allowed = false
      var opts = f.options || []
      var j
      for (j = 0; j < opts.length; j += 1) {
        if (String(opts[j].value) === raw) { allowed = true; break }
      }
      out = allowed ? raw : String(f.default)
    } else if (f.kind === 'number') {
      var n = parseInt(raw, 10)
      if (!isFinite(n)) n = Number(f.default)
      if (f.min != null && n < f.min) n = f.min
      if (f.max != null && n > f.max) n = f.max
      out = String(n)
    }
    values[f.name] = out
  }
  var inputs = spec.inputs || []
  for (i = 0; i < inputs.length; i += 1) {
    var inp = inputs[i]
    var given = String(getInput(inp.name) == null ? '' : getInput(inp.name)).trim()
    values[inp.name] = given || String(inp.default)
  }
  return String(spec.code).replace(/\{\{([A-Za-z0-9_]+)\}\}/g, function (match, name) {
    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : match
  })
}
  P["dfr_sen0251_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0251_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_sen0251_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0251_temperature"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0251_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0251_t"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0251_pressure"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0251_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0251_p"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

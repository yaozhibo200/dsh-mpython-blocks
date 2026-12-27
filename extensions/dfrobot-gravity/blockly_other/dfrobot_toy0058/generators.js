(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_toy0058_driver": "_dfr_toy0058_t = 0.0\n_dfr_toy0058_p = 0.0\n_dfr_toy0058_cal = None\n\ndef _dfr_toy0058_s16(v):\n    return v - 65536 if v > 32767 else v\n\ndef _dfr_toy0058_update(scl, sda):\n    global _dfr_toy0058_t, _dfr_toy0058_p, _dfr_toy0058_cal\n    bus = _dfr_i2c(scl, sda)\n    addr = 0x77\n    if _dfr_toy0058_cal is None:\n        c = bus.readfrom_mem(addr, 0xAA, 22)\n        s16 = _dfr_toy0058_s16\n        _dfr_toy0058_cal = (s16((c[0] << 8) | c[1]), s16((c[2] << 8) | c[3]), s16((c[4] << 8) | c[5]),\n            (c[6] << 8) | c[7], (c[8] << 8) | c[9], (c[10] << 8) | c[11],\n            s16((c[12] << 8) | c[13]), s16((c[14] << 8) | c[15]),\n            s16((c[16] << 8) | c[17]), s16((c[18] << 8) | c[19]), s16((c[20] << 8) | c[21]))\n    AC1, AC2, AC3, AC4, AC5, AC6, B1, B2, MB, MC, MD = _dfr_toy0058_cal\n    bus.writeto_mem(addr, 0xF4, b'\\x2E')\n    sleep_ms(5)\n    d = bus.readfrom_mem(addr, 0xF6, 2)\n    ut = (d[0] << 8) | d[1]\n    bus.writeto_mem(addr, 0xF4, b'\\x34')\n    sleep_ms(5)\n    d = bus.readfrom_mem(addr, 0xF6, 3)\n    up = ((d[0] << 16) | (d[1] << 8) | d[2]) >> 8\n    x1 = (ut - AC6) * AC5 / 32768.0\n    x2 = MC * 2048.0 / (x1 + MD) if (x1 + MD) != 0 else 0.0\n    b5 = x1 + x2\n    _dfr_toy0058_t = round((b5 + 8.0) / 160.0, 2)\n    b6 = b5 - 4000.0\n    x1 = (B2 * (b6 * b6 / 4096.0)) / 2048.0\n    x2 = (AC2 * b6) / 2048.0\n    x3 = x1 + x2\n    b3 = ((AC1 * 4 + x3) + 2.0) / 4.0\n    x1 = (AC3 * b6) / 8192.0\n    x2 = (B1 * (b6 * b6 / 4096.0)) / 65536.0\n    x3 = (x1 + x2 + 2.0) / 4.0\n    b4 = (AC4 * (x3 + 32768.0)) / 32768.0\n    b7 = (up - b3) * 50000.0\n    p = (b7 * 2.0) / b4 if b4 != 0 else 0.0\n    x1 = (p / 256.0) ** 2 * 3038.0 / 65536.0\n    x2 = (-7357.0 * p) / 65536.0\n    p = p + (x1 + x2 + 3791.0) / 16.0\n    _dfr_toy0058_p = round(p / 100.0, 2)"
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
  P["dfr_toy0058_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_toy0058_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_toy0058_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_toy0058_temperature"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_toy0058_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_toy0058_t"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_toy0058_pressure"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_toy0058_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_toy0058_p"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

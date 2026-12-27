(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_sen0236_driver": "_dfr_sen0236_t = 0.0\n_dfr_sen0236_rh = 0.0\n_dfr_sen0236_p = 0.0\n_dfr_sen0236_addr = None\n\ndef _dfr_sen0236_s16(v):\n    return v - 65536 if v > 32767 else v\n\ndef _dfr_sen0236_update(scl, sda):\n    global _dfr_sen0236_t, _dfr_sen0236_rh, _dfr_sen0236_p, _dfr_sen0236_addr\n    bus = _dfr_i2c(scl, sda)\n    if _dfr_sen0236_addr is None:\n        addr = None\n        for a in (0x76, 0x77):\n            try:\n                if bus.readfrom_mem(a, 0xD0, 1)[0] == 0x60:\n                    addr = a\n                    break\n            except OSError:\n                pass\n        if addr is None:\n            raise OSError('BME280 not found')\n        _dfr_sen0236_addr = addr\n        bus.writeto_mem(addr, 0xF2, b'\\x01')\n        bus.writeto_mem(addr, 0xF5, b'\\xA0')\n        bus.writeto_mem(addr, 0xF4, b'\\x27')\n        sleep_ms(10)\n    c = bus.readfrom_mem(_dfr_sen0236_addr, 0x88, 26)\n    e = bus.readfrom_mem(_dfr_sen0236_addr, 0xE1, 7)\n    T1 = c[0] | (c[1] << 8)\n    s16 = _dfr_sen0236_s16\n    T2 = s16(c[2] | (c[3] << 8))\n    T3 = s16(c[4] | (c[5] << 8))\n    P1 = c[6] | (c[7] << 8)\n    P2 = s16(c[8] | (c[9] << 8))\n    P3 = s16(c[10] | (c[11] << 8))\n    P4 = s16(c[12] | (c[13] << 8))\n    P5 = s16(c[14] | (c[15] << 8))\n    P6 = s16(c[16] | (c[17] << 8))\n    P7 = s16(c[18] | (c[19] << 8))\n    P8 = s16(c[20] | (c[21] << 8))\n    P9 = s16(c[22] | (c[23] << 8))\n    H1 = c[25]\n    H2 = e[0] | (e[1] << 8)\n    H3 = e[2]\n    H4 = (e[3] << 4) | (e[4] & 0x0F)\n    H5 = (e[5] << 4) | ((e[4] >> 4) & 0x0F)\n    H6 = e[6]\n    d = bus.readfrom_mem(_dfr_sen0236_addr, 0xF7, 8)\n    adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)\n    adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)\n    adc_h = (d[6] << 8) | d[7]\n    v1 = (adc_t / 16384.0 - T1 / 1024.0) * T2\n    v2 = ((adc_t / 131072.0 - T1 / 8192.0) ** 2) * T3\n    t_fine = v1 + v2\n    _dfr_sen0236_t = round(t_fine / 5120.0, 2)\n    v1 = t_fine / 2.0 - 64000.0\n    v2 = v1 * v1 * P6 / 32768.0\n    v2 = v2 + v1 * P5 * 2.0\n    v2 = v2 / 4.0 + P4 * 65536.0\n    v1 = (P3 * v1 * v1 / 524288.0 + P2 * v1) / 524288.0\n    v1 = (1.0 + v1 / 32768.0) * P1\n    p = 1048576.0 - adc_p\n    p = (p - v2 / 4096.0) * 6250.0 / v1 if v1 != 0 else 0.0\n    if p != 0.0:\n        v1 = P9 * p * p / 2147483648.0\n        v2 = p * P8 / 32768.0\n        p = (p + (v1 + v2 + P7) / 16.0) / 100.0\n    _dfr_sen0236_p = round(p, 2)\n    h = t_fine - 76800.0\n    h = (adc_h - (H4 * 64.0 + H5 / 16384.0 * h)) * (H2 / 65536.0 * (1.0 + H6 / 67108864.0 * h * (1.0 + H3 / 67108864.0 * h)))\n    h = h * (1.0 - H1 * h / 524288.0)\n    if h > 100.0:\n        h = 100.0\n    elif h < 0.0:\n        h = 0.0\n    _dfr_sen0236_rh = round(h, 2)"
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
  P["dfr_sen0236_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0236_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_sen0236_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0236_temperature"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0236_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0236_t"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0236_humidity"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0236_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0236_rh"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0236_pressure"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0236_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0236_p"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

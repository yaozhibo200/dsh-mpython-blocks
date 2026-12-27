(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_sen0212_driver": "_dfr_sen0212_c = 0\n_dfr_sen0212_r = 0\n_dfr_sen0212_g = 0\n_dfr_sen0212_b = 0\n\ndef _dfr_sen0212_update(scl, sda):\n    global _dfr_sen0212_c, _dfr_sen0212_r, _dfr_sen0212_g, _dfr_sen0212_b\n    bus = _dfr_i2c(scl, sda)\n    bus.writeto_mem(0x29, 0x01, b'\\xEB')\n    bus.writeto_mem(0x29, 0x0F, b'\\x01')\n    bus.writeto_mem(0x29, 0x00, b'\\x01')\n    sleep_ms(3)\n    bus.writeto_mem(0x29, 0x00, b'\\x03')\n    sleep_ms(60)\n    d = bus.readfrom_mem(0x29, 0x14, 8)\n    _dfr_sen0212_c = d[0] | (d[1] << 8)\n    _dfr_sen0212_r = d[2] | (d[3] << 8)\n    _dfr_sen0212_g = d[4] | (d[5] << 8)\n    _dfr_sen0212_b = d[6] | (d[7] << 8)"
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
  P["dfr_sen0212_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0212_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_sen0212_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0212_clear"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0212_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0212_c"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0212_red"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0212_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0212_r"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0212_green"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0212_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0212_g"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0212_blue"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0212_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0212_b"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

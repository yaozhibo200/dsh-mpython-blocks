(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_sen0224_driver": "_dfr_sen0224_x = 0.0\n_dfr_sen0224_y = 0.0\n_dfr_sen0224_z = 0.0\n_dfr_sen0224_addr = 0x18\n_dfr_sen0224_key = None\n\ndef _dfr_sen0224_update(scl, sda):\n    global _dfr_sen0224_x, _dfr_sen0224_y, _dfr_sen0224_z, _dfr_sen0224_addr, _dfr_sen0224_key\n    bus = _dfr_i2c(scl, sda)\n    key = (scl, sda)\n    if _dfr_sen0224_key != key:\n        found = None\n        for a in (0x18, 0x19):\n            try:\n                bus.writeto_mem(a, 0x20, b'\\x57')\n                found = a\n                break\n            except OSError:\n                pass\n        if found is None:\n            raise OSError('LIS2DH not found')\n        bus.writeto_mem(found, 0x23, b'\\x80')\n        _dfr_sen0224_addr = found\n        _dfr_sen0224_key = key\n        sleep_ms(20)\n    d = bus.readfrom_mem(_dfr_sen0224_addr, 0x28 | 0x80, 6)\n    vals = []\n    for i in (0, 2, 4):\n        v = d[i] | (d[i + 1] << 8)\n        if v > 32767:\n            v -= 65536\n        vals.append(v)\n    _dfr_sen0224_x = round(vals[0] * 0.001, 3)\n    _dfr_sen0224_y = round(vals[1] * 0.001, 3)\n    _dfr_sen0224_z = round(vals[2] * 0.001, 3)"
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
  P["dfr_sen0224_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0224_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_sen0224_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0224_x"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0224_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0224_x"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0224_y"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0224_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0224_y"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0224_z"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0224_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0224_z"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

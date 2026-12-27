(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_shared_i2c": "_dfr_i2c_buses = {}\n\ndef _dfr_i2c(scl, sda, freq=100000):\n    key = (scl, sda, freq)\n    if key not in _dfr_i2c_buses:\n        _dfr_i2c_buses[key] = I2C(scl=Pin(scl), sda=Pin(sda), freq=freq)\n    return _dfr_i2c_buses[key]",
  "dfr_sen0318_driver": "_dfr_sen0318_eco2 = 0\n_dfr_sen0318_tvoc = 0\n_dfr_sen0318_addr = None\n\ndef _dfr_sen0318_update(scl, sda):\n    global _dfr_sen0318_eco2, _dfr_sen0318_tvoc, _dfr_sen0318_addr\n    bus = _dfr_i2c(scl, sda)\n    addr = None\n    for a in (0x5A, 0x5B):\n        try:\n            if bus.readfrom_mem(a, 0x20, 1)[0] == 0x81:\n                addr = a\n                break\n        except OSError:\n            pass\n    if addr is None:\n        raise OSError('CCS811 not found')\n    if _dfr_sen0318_addr != addr:\n        st = bus.readfrom_mem(addr, 0x00, 1)[0]\n        if (st & 0x10) and not (st & 0x08):\n            bus.writeto(addr, b'\\xF4')\n        bus.writeto_mem(addr, 0x01, b'\\x10')\n        _dfr_sen0318_addr = addr\n        sleep_ms(1100)\n    d = bus.readfrom_mem(addr, 0x02, 8)\n    _dfr_sen0318_eco2 = (d[0] << 8) | d[1]\n    _dfr_sen0318_tvoc = (d[2] << 8) | d[3]"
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
  P["dfr_sen0318_update"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0318_driver"]);
    return dfrRenderBlock({"fields":[{"name":"SCL","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"19"},{"name":"SDA","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"20"}],"inputs":[],"code":"_dfr_sen0318_update({{SCL}}, {{SDA}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0318_eco2"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0318_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0318_eco2"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0318_tvoc"] = function (block) {
    ensure(["import_mpython","dfr_shared_i2c","dfr_sen0318_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0318_tvoc"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

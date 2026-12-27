(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_sen0244_driver": "_dfr_sen0244_raw = 0\n_dfr_sen0244_v = 0.0\n_dfr_sen0244_value = 0\n\ndef _dfr_sen0244_update(pin):\n    global _dfr_sen0244_raw, _dfr_sen0244_v, _dfr_sen0244_value\n    _dfr_sen0244_raw = MPythonPin(pin, PinMode.ANALOG).read_analog()\n    _dfr_sen0244_v = _dfr_sen0244_raw * 3.3 / 4096.0\n    _dfr_sen0244_value = round(max(0.0, (133.42 * (_dfr_sen0244_v ** 3) - 255.86 * (_dfr_sen0244_v ** 2) + 857.39 * _dfr_sen0244_v) * 0.5), 1)"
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
  P["dfr_sen0244_update"] = function (block) {
    ensure(["import_mpython","dfr_sen0244_driver"]);
    return dfrRenderBlock({"fields":[{"name":"PIN","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"}],"default":"0"}],"inputs":[],"code":"_dfr_sen0244_update({{PIN}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0244_value"] = function (block) {
    ensure(["import_mpython","dfr_sen0244_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0244_value"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0244_raw"] = function (block) {
    ensure(["import_mpython","dfr_sen0244_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0244_raw"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

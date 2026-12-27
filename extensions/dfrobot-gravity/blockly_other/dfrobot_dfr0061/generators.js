(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "dfr_dfr0061_driver": "_dfr_dfr0061_x = 0\n_dfr_dfr0061_y = 0\n_dfr_dfr0061_z = 0\n\ndef _dfr_dfr0061_update(px, py, pz):\n    global _dfr_dfr0061_x, _dfr_dfr0061_y, _dfr_dfr0061_z\n    _dfr_dfr0061_x = MPythonPin(px, PinMode.ANALOG).read_analog()\n    _dfr_dfr0061_y = MPythonPin(py, PinMode.ANALOG).read_analog()\n    _dfr_dfr0061_z = MPythonPin(pz, PinMode.IN).read_digital()"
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
  P["dfr_dfr0061_update"] = function (block) {
    ensure(["import_mpython","dfr_dfr0061_driver"]);
    return dfrRenderBlock({"fields":[{"name":"X","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"}],"default":"0"},{"name":"Y","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"}],"default":"1"},{"name":"Z","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"8"}],"inputs":[],"code":"_dfr_dfr0061_update({{X}}, {{Y}}, {{Z}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_dfr0061_x"] = function (block) {
    ensure(["import_mpython","dfr_dfr0061_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_dfr0061_x"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_dfr0061_y"] = function (block) {
    ensure(["import_mpython","dfr_dfr0061_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_dfr0061_y"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_dfr0061_z"] = function (block) {
    ensure(["import_mpython","dfr_dfr0061_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_dfr0061_z"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

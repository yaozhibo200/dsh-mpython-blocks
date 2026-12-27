(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "from_machine_import_UART": "from machine import UART",
  "dfr_shared_uart": "_dfr_uart_ports = {}\n\ndef _dfr_uart(tx, rx, baud):\n    key = (tx, rx, baud)\n    if key not in _dfr_uart_ports:\n        _dfr_uart_ports[key] = UART(1, baudrate=baud, tx=Pin(tx), rx=Pin(rx), timeout=200)\n    return _dfr_uart_ports[key]",
  "dfr_sen0177_driver": "_dfr_sen0177_pm1 = 0\n_dfr_sen0177_pm25 = 0\n_dfr_sen0177_pm10 = 0\n_dfr_sen0177_valid = 0\n\ndef _dfr_sen0177_update(tx, rx):\n    global _dfr_sen0177_pm1, _dfr_sen0177_pm25, _dfr_sen0177_pm10, _dfr_sen0177_valid\n    u = _dfr_uart(tx, rx, 9600)\n    d = u.read(32)\n    _dfr_sen0177_valid = 0\n    if d is None or len(d) < 32:\n        return\n    for i in range(len(d) - 31):\n        if d[i] == 0x42 and d[i + 1] == 0x4D:\n            f = d[i:i + 32]\n            if (sum(f[:30]) & 0xFFFF) == ((f[30] << 8) | f[31]):\n                _dfr_sen0177_pm1 = (f[4] << 8) | f[5]\n                _dfr_sen0177_pm25 = (f[6] << 8) | f[7]\n                _dfr_sen0177_pm10 = (f[8] << 8) | f[9]\n                _dfr_sen0177_valid = 1\n                break"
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
  P["dfr_sen0177_update"] = function (block) {
    ensure(["import_mpython","from_machine_import_UART","dfr_shared_uart","dfr_sen0177_driver"]);
    return dfrRenderBlock({"fields":[{"name":"TX","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"16"},{"name":"RX","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"},{"value":"19","label":"P19"},{"value":"20","label":"P20"}],"default":"15"}],"inputs":[],"code":"_dfr_sen0177_update({{TX}}, {{RX}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_sen0177_pm1"] = function (block) {
    ensure(["import_mpython","from_machine_import_UART","dfr_shared_uart","dfr_sen0177_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0177_pm1"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0177_pm25"] = function (block) {
    ensure(["import_mpython","from_machine_import_UART","dfr_shared_uart","dfr_sen0177_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0177_pm25"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0177_pm10"] = function (block) {
    ensure(["import_mpython","from_machine_import_UART","dfr_shared_uart","dfr_sen0177_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0177_pm10"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
  P["dfr_sen0177_valid"] = function (block) {
    ensure(["import_mpython","from_machine_import_UART","dfr_shared_uart","dfr_sen0177_driver"]);
    return [dfrRenderBlock({"fields":[],"inputs":[],"code":"_dfr_sen0177_valid"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); }), P.ORDER_ATOMIC];
  };
})();

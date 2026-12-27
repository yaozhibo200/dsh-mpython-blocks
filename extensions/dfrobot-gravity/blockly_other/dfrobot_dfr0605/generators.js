(function () {
  var P = Blockly.Python;
  var DEFS = {
  "import_mpython": "from mpython import *",
  "import_neopixel": "import neopixel",
  "dfr_dfr0605_driver": "_dfr_dfr0605_leds = {}\n\ndef _dfr_dfr0605_init(pin, count):\n    _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=count, bpp=3, timing=1)\n\ndef _dfr_dfr0605_led(pin):\n    if pin not in _dfr_dfr0605_leds:\n        _dfr_dfr0605_leds[pin] = neopixel.NeoPixel(Pin(pin), n=1, bpp=3, timing=1)\n    return _dfr_dfr0605_leds[pin]\n\ndef _dfr_dfr0605_set_color(pin, red, green, blue):\n    led = _dfr_dfr0605_led(pin)\n    led.fill((red, green, blue))\n    led.write()\n\ndef _dfr_dfr0605_off(pin):\n    led = _dfr_dfr0605_led(pin)\n    led.fill((0, 0, 0))\n    led.write()"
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
  P["dfr_dfr0605_init"] = function (block) {
    ensure(["import_mpython","import_neopixel","dfr_dfr0605_driver"]);
    return dfrRenderBlock({"fields":[{"name":"PIN","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"}],"default":"13"},{"name":"COUNT","kind":"number","default":"1","min":1,"max":100}],"inputs":[],"code":"_dfr_dfr0605_init({{PIN}}, {{COUNT}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_dfr0605_set_color"] = function (block) {
    ensure(["import_mpython","import_neopixel","dfr_dfr0605_driver"]);
    return dfrRenderBlock({"fields":[{"name":"PIN","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"}],"default":"13"},{"name":"RED","kind":"number","default":"255","min":0,"max":255},{"name":"GREEN","kind":"number","default":"0","min":0,"max":255},{"name":"BLUE","kind":"number","default":"0","min":0,"max":255}],"inputs":[],"code":"_dfr_dfr0605_set_color({{PIN}}, {{RED}}, {{GREEN}}, {{BLUE}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
  P["dfr_dfr0605_off"] = function (block) {
    ensure(["import_mpython","import_neopixel","dfr_dfr0605_driver"]);
    return dfrRenderBlock({"fields":[{"name":"PIN","kind":"pin","options":[{"value":"0","label":"P0"},{"value":"1","label":"P1"},{"value":"2","label":"P2"},{"value":"3","label":"P3"},{"value":"4","label":"P4"},{"value":"5","label":"P5"},{"value":"6","label":"P6"},{"value":"7","label":"P7"},{"value":"8","label":"P8"},{"value":"9","label":"P9"},{"value":"10","label":"P10"},{"value":"11","label":"P11"},{"value":"12","label":"P12"},{"value":"13","label":"P13"},{"value":"14","label":"P14"},{"value":"15","label":"P15"},{"value":"16","label":"P16"}],"default":"13"}],"inputs":[],"code":"_dfr_dfr0605_off({{PIN}})\n"},
      function (name) { return block.getFieldValue(name); },
      function (name) { return P.valueToCode(block, name, P.ORDER_NONE); });
  };
})();

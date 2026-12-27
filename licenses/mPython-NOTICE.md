# mPython Web engine notice

`assets/mpython-web/` is a bundled copy of the Web build that ships inside the
locally installed **mPython 0.8.8-alpha.2.20261230001** desktop application
(`resources/app/build`). It is embedded so the mPython 创作台 can render **all
mPython block types** and generate **mPython's own MicroPython code** even when
the desktop application is not running, and without reimplementing thousands
of blocks.

- Application: mPython (掌控板编程软件)
- Author: labplus / 深圳市盛思科技有限公司
- Version: 0.8.8-alpha.2.20261230001
- License declared by the application's own `package.json`: **CC0-1.0**
  (a copy of that package metadata is in `mPython-package.json` next to this
  notice).
- Source: the user's locally installed mPython application, verified against
  the official online edition at https://online.mpython.cn/ (same 0.8.8-alpha.2
  Web bundle family).

## What was copied

The Web build was copied into `assets/mpython-web/` with one change: three
large decorative GIFs for the IoT template gallery
(`img/siot-template-pic*.gif`, about 80 MB total) were omitted. Everything
else — JavaScript bundles, CSS, examples, images and fonts — is included so the
official engine can boot and generate code offline.

## mPython's third-party dependencies

mPython's Web build bundles its own third-party libraries (for example Vue,
Blockly, Ace, xterm.js, Phaser, Highcharts and others). They remain under
their respective licenses and notices as distributed by mPython. This plugin
does not relicense them. See also `Blockly-LICENSE.txt` for Blockly 13.5.1,
which is additionally bundled directly into `client.js` for the fallback
Blockly view.

### Changes made by this plugin at runtime

- The HTML entry is served through an owner-only local route.
- A small boot script strips Electron tokens from `navigator.userAgent` /
  `navigator.appVersion` inside the iframe so mPython takes its normal Web
  startup path instead of waiting for an Electron preload bridge.
- Embedded chrome (header, right-hand code/console panel, toolbox, assistant,
  extension entry, collapse handle) is hidden with CSS; the Blockly graph is
  marked read-only and refit to the panel.
- Snapshots are loaded through mPython's own Vuex mutation `loadXMLCode`;
  the official generated code is read from `teachPyCode`.

No mPython desktop executable or installer is included — only the Web engine
files needed to render and generate code, plus the small set of Blockly media
files already listed in `Blockly-LICENSE.txt`.

/**
 * Real mPython-style Blockly workspace configuration for the "积木" tab.
 *
 * Colours, renderer, workspace background and labels were measured from a
 * live mPython 0.8.8 workspace (geras renderer, Blockly's builtin theme with
 * mPython's colour overrides).  The custom blocks mirror the field names,
 * input names and option values used by real .mxml files; standard blocks
 * come from Blockly's own block library so if/else-if/else, variables,
 * shadows and value inputs behave like the desktop editor.
 */

import * as Blockly from 'blockly/core'
import 'blockly/blocks'
import * as ZhHans from 'blockly/msg/zh-hans'
import {
  TIMEZONES, DISPLAY_FILL_OPTIONS, TEXTMODE_OPTIONS, AUTORETURN_OPTIONS,
  SLEEP_UNIT_OPTIONS, NTP_SERVER_OPTIONS,
} from './blockdefs.js'
import { DFR_BLOCK_DEFS } from './dfrobot-extension.js'

export const MPYTHON_THEME_NAME = 'mpython-studio'
export const MPYTHON_BLOCKLY_MEDIA = '/mpython-blocks/blockly-media/'

const C = {
  main: '#1cb3ff',
  wifi: '#13b013',
  display: '#ffc003',
  logic: '#d435d4',
  loop: '#5454bf',
  text: '#257db1',
  math: '#039a9a',
  variable: '#6969ff',
  dfrobotSensor: '#0087bd',
  dfrobotActuator: '#e67e22',
}

const shortLabel = (label, marker) => String(label).split(marker)[0]

const timezoneOptions = TIMEZONES.map(item => [shortLabel(item.label, ' ('), item.value])
const displayFillOptions = DISPLAY_FILL_OPTIONS.map(item => [shortLabel(item.label, '（'), item.value])
const textModeOptions = TEXTMODE_OPTIONS.map(item => [shortLabel(item.label, '（'), item.value])
const autoReturnOptions = AUTORETURN_OPTIONS.map(item => [item.label, item.value])
const sleepUnitOptions = SLEEP_UNIT_OPTIONS.map(item => [shortLabel(item.label, ' ('), item.value])
const lineOptions = ['1', '2', '3', '4'].map(value => [value, value])
const ntpServerOptions = NTP_SERVER_OPTIONS.map(item => [item.label, item.value])

const CUSTOM_BLOCKS = [
  {
    type: 'mpython_main',
    message0: '主程序',
    nextStatement: null,
    colour: C.main,
    tooltip: '当掌控板开机时，从这里开始执行',
  },
  {
    type: 'mpython_init_wifi',
    message0: '连接 Wi-Fi 名称 %1 密码 %2',
    args0: [
      { type: 'input_value', name: 'ssid' },
      { type: 'input_value', name: 'password' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: C.wifi,
    tooltip: '连接 Wi-Fi 名称和密码',
  },
  {
    type: 'mpython_wifi_isconnected',
    message0: '已连接到 Wi-Fi',
    output: 'Boolean',
    colour: C.wifi,
    tooltip: 'Wi-Fi 是否已经连接',
  },
  {
    type: 'mpython_ntptime_settime',
    message0: '同步网络时间 时区 %1 授时服务器 %2',
    args0: [
      { type: 'field_dropdown', name: 'timezone', options: timezoneOptions },
      { type: 'field_input', name: 'server', text: 'time.windows.com' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: C.wifi,
    tooltip: '从 NTP 服务器同步网络时间（旧版积木）',
  },
  {
    type: 'mpython3_ntptime_settime',
    message0: '同步网络时间 时区 %1 授时服务器 %2',
    args0: [
      { type: 'field_dropdown', name: 'timezone', options: timezoneOptions },
      { type: 'input_value', name: 'server' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: C.wifi,
    tooltip: '从可替换的 NTP 服务器同步网络时间（3.x 写法）',
  },
  {
    type: 'mpython_ntp_server',
    message0: '%1',
    args0: [{ type: 'field_dropdown', name: 'SERVER', options: ntpServerOptions }],
    output: 'String',
    colour: C.wifi,
    tooltip: '选择一个 NTP 授时服务器',
  },
  {
    type: 'mpython_wifi_get_date',
    message0: '获取当前日期',
    output: 'String',
    colour: C.wifi,
    tooltip: '返回当前日期字符串',
  },
  {
    type: 'mpython_wifi_get_time',
    message0: '获取当前时间',
    output: 'String',
    colour: C.wifi,
    tooltip: '返回当前时间字符串',
  },
  {
    type: 'mpython_display_fill',
    message0: 'OLED 显示 %1',
    args0: [{ type: 'field_dropdown', name: 'display_fill', options: displayFillOptions }],
    previousStatement: null,
    nextStatement: null,
    colour: C.display,
    tooltip: '清屏、全亮或切换黑白底',
  },
  {
    type: 'mpython_display_DispChar_5lines',
    message0: 'OLED 第 %1 行显示 %2 模式 %3 %4',
    args0: [
      { type: 'input_value', name: 'DispChar_5lines' },
      { type: 'input_value', name: 'message' },
      { type: 'field_dropdown', name: 'TEXTMODE', options: textModeOptions },
      { type: 'field_dropdown', name: 'AUTORETURN', options: autoReturnOptions },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: C.display,
    tooltip: '在 OLED 的一行上显示内容',
  },
  {
    type: 'mpython_display_Show',
    message0: 'OLED 显示生效',
    previousStatement: null,
    nextStatement: null,
    colour: C.display,
    tooltip: '把显存内容刷新到 OLED',
  },
  {
    type: 'mpython_4_lines',
    message0: '%1',
    args0: [{ type: 'field_dropdown', name: 'mpython_4_lines', options: lineOptions }],
    output: 'Number',
    colour: C.display,
    tooltip: 'OLED 的行号，1 到 4',
  },
  {
    type: 'controls_repeat_forever',
    message0: '一直重复',
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null,
    nextStatement: null,
    colour: C.loop,
    tooltip: '无限循环执行里面的积木',
  },
  {
    type: 'mpython_sleep_ms',
    message0: '等待 %1 %2',
    args0: [
      { type: 'input_value', name: 'duration' },
      { type: 'field_dropdown', name: 'ms_us', options: sleepUnitOptions },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: C.loop,
    tooltip: '延时一段时间再继续',
  },
  /* ── DFRobot devices: one extension per device (generated) ──────────── */
  ...Object.entries(DFR_BLOCK_DEFS).map(([type, raw]) => ({
    type,
    message0: raw.message,
    args0: [
      ...Object.values(raw.fields || {}).map(field => (
        field.kind === 'select'
          ? { type: 'field_dropdown', name: field.name, options: field.options.map(opt => [opt.label, opt.value]) }
          : { type: 'field_input', name: field.name, text: field.default }
      )),
      ...Object.keys(raw.inputs || {}).map(name => ({ type: 'input_value', name, check: 'Number' })),
    ],
    ...(raw.role === 'statement' ? { previousStatement: null, nextStatement: null } : { output: 'Number' }),
    inputsInline: true,
    colour: raw.colour,
    tooltip: raw.tooltip,
  })),
]

let ready = false

/** Idempotently register the mPython palette, locale and theme. */
export function setupMpythonBlockly() {
  if (ready) return Blockly

  Blockly.setLocale(ZhHans)
  // mPython's if block shows "如果 <条件>" and then goes straight into its
  // body; Blockly's stock Chinese locale adds an "执行" label on a second
  // header row.  Remove that extra word so the silhouette matches mPython.
  Blockly.Msg.CONTROLS_IF_MSG_THEN = ''

  const blockStyle = colourPrimary => ({ colourPrimary })
  Blockly.Theme.defineTheme(MPYTHON_THEME_NAME, {
    base: Blockly.Themes.Classic,
    blockStyles: {
      logic_blocks: blockStyle(C.logic),
      loop_blocks: blockStyle(C.loop),
      math_blocks: blockStyle(C.math),
      text_blocks: blockStyle(C.text),
      variable_blocks: blockStyle(C.variable),
      variable_dynamic_blocks: blockStyle(C.variable),
      list_blocks: blockStyle('#035703'),
      procedure_blocks: blockStyle('#ef5d5d'),
    },
    fontStyle: { family: 'sans-serif', weight: 'normal', size: 11 },
    componentStyles: {
      workspaceBackgroundColour: '#f6f9ff',
      scrollbarColour: '#b8c7da',
      scrollbarOpacity: 1,
      insertionMarkerColour: '#7c3aed',
      insertionMarkerOpacity: 0.5,
      selectedGlowColour: 'transparent',
    },
  })

  const missing = CUSTOM_BLOCKS.filter(def => !Blockly.Blocks[def.type])
  if (missing.length) Blockly.common.defineBlocksWithJsonArray(missing)
  ready = true
  return Blockly
}

export const MPYTHON_COLOURS = C

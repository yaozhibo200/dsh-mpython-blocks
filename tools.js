/**
 * Agent-facing tools for authoring mPython .mxml graphical programs.
 *
 * These are plain ToolDefinition objects (no dependency on DSH packages), so a
 * profile-installed plugin needs no node_modules.  Each tool is a thin wrapper
 * around Studio; the same Studio operations back the Web panel and the files.
 */

const OPEN_DESCRIPTION = [
  '打开或新建一个真实的 mPython 图形化工程（.mxml），放进本机的 mPython 创作台；用户可以在「mPython 创作台」面板实时看到你打开的工程和之后的每一步。开始代写 mPython 工程前先调用本工具。',
  '不传 path 时只读取当前活动工程（不产生新步骤、不修改文件），可随时用它刷新带 ref 的积木目录。',
  'create:true 时新建工程：template 可选 blank（空白）或 sync_time（官方「从网络同步时间」示例），并写入 path（相对路径基于 projectDir）。打开已有 .mxml 会原样读取，不会修改它；编辑由 mpython_edit 完成。',
  '返回：带 ref 的积木目录、可编辑字段、变量和 MicroPython 参考预览。后续 ops 用 ref 定位积木。',
].join('\n')

const EDIT_DESCRIPTION = [
  '对当前 mPython 工程做结构化修改，原子写回 .mxml，并把这一步记录到用户的「mPython 创作台」过程里（含修改前后快照）。',
  '请务必用中文 note 写一句给用户看的进度说明（例如“把 Wi-Fi 名称和密码换成你家的网络”）；不要写内部思考。',
  '参数二选一：ops 是结构化操作数组；xml 是完整替换整个工程的 .mxml 文本。能用 ops 就用 ops，这样每一步的变化更清楚。',
  '每次成功调用是一步；把工作拆成几小步，用户可以逐步观看。',
  '',
  'ops 每项需要一个 kind。目标积木用 ref（来自 mpython_open / mpython_edit 返回的积木目录）；也兼容 block_type + nth（同类型从 0 数）。常用 kind：',
  '• set_field：{kind:"set_field", ref, field, value} — 修改字段。字段名用目录里的原始名（如 ssid、password、timezone、server、TEXT、NUM、ms_us）。',
  '• set_input：{kind:"set_input", ref, input, type, value?, fields?} — 更换某个输入槽的表达式。type 可为 text、math_number，或 mpython_wifi_get_time、mpython_wifi_get_date、mpython_wifi_isconnected、logic_compare、math_arithmetic、variables_get 等。type 为 text/math_number 时用 value 填字面量；其它类型可用 fields 设初始字段（或下一步再 set_field）。对 if 的条件用 input "IF0"、"IF1"…。',
  '• add_block：{kind:"add_block", type, parent_ref?, slot?, fields?} — 添加语句积木。不传 parent_ref 时追加到主程序末尾；传 parent_ref + slot 放进容器，例如 slot:"DO"（一直重复/重复 N 次）、slot:"DO0"（if 的那么分支）、slot:"ELSE"（if 的否则分支，需先用 toggle_if_else 打开）。fields 可同时设初始字段。',
  '• delete_block：{ref} — 删除语句积木（连同内部）；输入槽里的表达式会回退到默认 shadow；不能删主程序。',
  '• duplicate_block：{ref}、move_block：{ref, delta}（-1 上移 / 1 下移）。',
  '• add_if_branch / remove_if_branch：{ref[, branch]} — 给 if 加一个否则如果分支；remove_if_branch 默认删最后一个分支（branch 为 0 起始索引）。',
  '• toggle_if_else：{ref} — 添加或移除否则分支。',
  '• add_variable：{value:"name"}；rename_variable：{variable:"old", value:"new"}。',
  '',
  '可用积木类型：mpython_init_wifi、mpython_ntptime_settime、mpython3_ntptime_settime、mpython_display_fill、mpython_display_DispChar_5lines、mpython_display_Show、controls_if、controls_repeat_forever、controls_repeat_ext、mpython_sleep_ms、text_print、variables_set、math_change 等（表达式通过 set_input 使用）。一条 ops 最多 20 项。',
  '未知积木不会被丢弃；本项目原有但本工具不认识的积木会原样保留在 .mxml 中。',
].join('\n')

const FINISH_DESCRIPTION = [
  '把当前 mPython 工程标记为编写完成，写入最后一步“编写完成”和给用户的总结；确认文件已落盘。',
  'summary 用自然中文告诉用户最终做了什么（1–3 句）；note 可选，作为步骤短标题。',
  'open_in_mpython:true 时，完成并保存后立即通过 mPython.lnk 指向的 mPython 打开保存的 .mxml。该操作在 Windows 上可能需要用户响应 UAC（管理员权限）提示；如果用户没有要求打开，请保持省略或 false。',
  '完成前请确认修改已经全部做完；之后继续修改可再次调用 mpython_edit。',
].join('\n')

const SHORTCUT_DESCRIPTION = [
  '管理本机 mPython 快捷方式。action:"inspect"（默认）读取 mPython.lnk 指向的 mPython 可执行文件和配置；不修改任何文件。',
  'action:"create" 为当前工程创建 Windows .lnk 快捷方式（默认放在桌面、以工程名命名；可用 shortcut_path 指定，必须绝对路径或文件名；也接受 name? 暂不）。双击快捷方式会用 mPython 打开这个 .mxml。已存在同名文件时需 overwrite:true 才会替换。不会覆盖 mPython 应用本身的 mPython.lnk。',
  'note 可选：写给用户的这一小步说明。',
].join('\n')

const GUIDANCE = [
  '代写 mPython 图形化工程（.mxml）时使用 mpython_open / mpython_edit / mpython_finish / mpython_shortcut。用户是在看你的操作，不需要自己搭积木。',
  '流程：mpython_open（打开已有工程，或 create:true + template 新建；从返回的积木目录里取 ref）→ mpython_edit（用 ops 做语义修改；每次写一句中文 note 说明这一步；不要暴露内部思考）→ 全部完成后 mpython_finish（summary 写给用户看；用户明确要打开 mPython 时再 open_in_mpython:true）。',
  '能语义修改时不要用通用文件工具直接覆盖 .mxml，也尽量别整份 xml 替换，否则用户看不到逐步过程。用户要看当前进度或你要刷新积木目录时，调用不带参数的 mpython_open（只读，不产生步骤）。',
  '每一步只写用户值得看的说明：比如“把 Wi-Fi 名称改为家里网络”“把 NTP 服务器改成 ntp.aliyun.com”“新增一行显示当前时间”。',
  '在 Agent Teams / 子代理里调用这些工具时，记录会归到所在对话（根会话）的创作台；主代理和子代理共用同一套工程与步骤，请先 mpython_open 确认当前工程再改动。',
].join('\n')

/* ── parameter schemas ───────────────────────────────────────────────── */

const selectorProperties = {
  ref: { type: 'string', description: '积木目录中的 ref，例如 "b5"；首选。' },
  block_id: { type: 'string', description: '原始 Blockly block id；通常不用，优先用 ref。' },
  block_type: { type: 'string', description: '块类型，例如 mpython_init_wifi；配合 nth 使用。' },
  nth: { type: 'integer', description: '同类型第几个（从 0 开始），默认 0；仅在用 block_type 时有效。' },
}

const OPEN_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    path: { type: 'string', description: '工程 .mxml 的绝对路径；相对路径会基于 projectDir。create:true 时必填；不传 path 表示查看当前工程。' },
    create: { type: 'boolean', description: 'true 表示新建工程；默认打开已有文件。' },
    template: { type: 'string', enum: ['blank', 'sync_time'], description: '新建模板：blank 空白 / sync_time 官方「从网络同步时间」示例。仅 create:true 时有效。' },
    overwrite: { type: 'boolean', description: 'create:true 且目标已存在时是否覆盖（旧文件会先备份）。默认 false。' },
    note: { type: 'string', description: '给用户看的一句中文进度说明，例如“先打开官方示例，准备改成你的 Wi-Fi”。' },
  },
}

const EDIT_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    note: { type: 'string', description: '给用户看的中文进度说明（一句话），显示在过程面板的这一步卡片上。' },
    ops: {
      type: 'array',
      description: '结构化操作数组，建议 1–5 项；每项必须有 kind。详见工具说明。',
      items: {
        type: 'object',
        required: ['kind'],
        additionalProperties: true,
        properties: {
          kind: { type: 'string', enum: ['set_field', 'set_input', 'add_block', 'delete_block', 'duplicate_block', 'move_block', 'add_if_branch', 'remove_if_branch', 'toggle_if_else', 'add_variable', 'rename_variable'] },
          ...selectorProperties,
          field: { type: 'string', description: 'set_field 的字段名。' },
          value: { description: '要设置的值；字符串/数字/布尔。set_field 必填；set_input 对 text/math_number 用它；add_variable/rename_variable 用它。' },
          input: { type: 'string', description: 'set_input 的输入槽名，例如 ssid、password、message、duration、IF0。' },
          type: { type: 'string', description: 'add_block：要添加的语句块类型；set_input：要切换成的表达式类型。' },
          parent_ref: { type: 'string', description: 'add_block 的目标容器 ref；不传则追加到主程序末尾。' },
          slot: { type: 'string', description: 'add_block 的 statement 槽名（如 DO、DO0、ELSE），配合 parent_ref。' },
          fields: { type: 'object', description: 'add_block / set_input 可选的初始字段对象 {字段名: 值}。', additionalProperties: true },
          delta: { type: 'integer', enum: [-1, 1], description: 'move_block：-1 上移，1 下移。' },
          branch: { type: 'integer', description: 'remove_if_branch 的 0 起始分支索引；默认最后一条。' },
          variable: { type: 'string', description: 'rename_variable 的旧变量名或 id。' },
        },
      },
    },
    xml: { type: 'string', description: '完整替换工程 .mxml 文本（与 ops 互斥；用于需要一次性重写的少数情况）。' },
  },
}

const FINISH_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary: { type: 'string', description: '给用户的完成总结（1–3 句自然中文）：做了什么、文件在哪、还缺什么。' },
    note: { type: 'string', description: '这一步的短标题，默认“编写完成”。' },
    open_in_mpython: { type: 'boolean', description: '完成后是否立即用 mPython 打开成品 .mxml；默认 false。' },
  },
}

const SHORTCUT_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    action: { type: 'string', enum: ['inspect', 'create'], description: 'inspect 查看 mPython.lnk 指向（默认）；create 为当前工程创建 .lnk。' },
    shortcut_path: { type: 'string', description: 'create 时的快捷方式路径。相对路径按桌面目录解析；默认桌面\\工程名.lnk。' },
    overwrite: { type: 'boolean', description: '快捷方式已存在时是否覆盖；默认 false。' },
    note: { type: 'string', description: '给用户看的短说明。' },
  },
}

/* ── helpers ─────────────────────────────────────────────────────────── */

function objectArgs(args, toolName) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error(`${toolName} 需要对象参数。`)
  return args
}

function ensureString(value, name, { optional = true, max = 4000 } = {}) {
  if (value === undefined || value === null) {
    if (optional) return
    throw new Error(`缺少参数 ${name}。`)
  }
  if (typeof value !== 'string') throw new Error(`参数 ${name} 应该是字符串。`)
  if (value.length > max) throw new Error(`参数 ${name} 过长（最多 ${max} 个字符）。`)
}

function ensureBoolean(value, name) {
  if (value !== undefined && typeof value !== 'boolean') throw new Error(`参数 ${name} 应该是布尔值。`)
}

function openText(value) {
  const { project, summary, outline, fieldHints: hints, codePreview } = value
  const unsupported = summary?.unsupported?.length ? summary.unsupported.join(', ') : '无'
  const lines = [
    `已进入创作台：《${project.title}》`,
    `文件：${project.path}`,
    `状态：${project.status === 'done' ? '已完成' : '编写中'} · 有效积木 ${summary?.activeBlockCount ?? '?'} 个（语句 ${summary?.statementCount ?? '?'}）· 已记录 ${project.stepCount} 步`,
  ]
  if (hints) lines.push(`字段选项：${hints}`)
  if (summary?.variables?.length) lines.push(`变量：${summary.variables.join(', ')}`)
  if (unsupported !== '无') lines.push(`保留的未适配积木：${unsupported}`)
  if (codePreview && codePreview.ok === false) lines.push('MicroPython 参考预览不完整（含未适配积木）。')
  lines.push('', '积木目录（ref 用于后续 set_field / set_input / add_block 等；已有 ref 在后续步骤保持稳定）：', ...outline)
  return lines.join('\n')
}

function editText(value) {
  const { project, changes, refsReset, outline, eventSeq, backupPath } = value
  const lines = [
    `第 ${eventSeq + 1} 步已保存并写入创作过程：《${project.title}》`,
    `文件：${project.path}`,
    '',
    '本步改动：',
    ...(changes?.length ? changes.map(item => `- ${item}`) : ['- （无）']),
  ]
  if (backupPath) lines.push('', `旧文件备份：${backupPath}`)
  if (refsReset) {
    lines.push('', '整份 XML 已替换，ref 已重新编号。最新积木目录：', ...outline)
  } else {
    lines.push('', '已有引用的 ref 保持稳定；上面“新 ref”是这一步新出现的积木。需要完整积木目录可调用不带参数的 mpython_open（只读，不会增加步骤）。')
  }
  return lines.join('\n')
}

function finishText(value) {
  const { project, summaryText, launch, diskDiffers } = value
  const lines = [
    `《${project.title}》编写完成。`,
    summaryText || `工程已保存：${project.path}`,
    `文件：${project.path}`,
    `状态：已完成 · 共记录 ${project.stepCount} 步`,
  ]
  if (diskDiffers) {
    lines.push('', '注意：磁盘上的文件与创作台当前快照不一致（可能在外部被修改过）。本鱼没有覆盖外部修改；请确认以哪一份为准，必要时重新用 mpython_open 读取磁盘版本。')
  }
  if (launch) {
    lines.push('', launch.ok
      ? `已交给 mPython 打开：${launch.note || '已启动 mPython'}`
      : `未能打开 mPython：${launch.message || '未知原因'}。文件已安全保存，可以稍后从创作台重试。`)
  }
  return lines.join('\n')
}

function shortcutText(value) {
  if (value.action === 'inspect') {
    const m = value.mpython ?? {}
    return [
      'mPython 启动信息：',
      `mPython.lnk：${m.shortcutPath || '（未配置）'}${m.shortcutExists ? '' : '（不存在）'}`,
      `解析目标：${m.shortcutTarget || '（未解析到）'}`,
      `实际可执行文件：${m.exe || '（未找到）'}${m.exeExists ? '' : '（不存在）'}`,
      `来源：${m.via === 'shortcut' ? 'mPython.lnk' : m.via === 'config' ? '配置的 mpythonExe' : m.via === 'auto' ? '自动发现' : '无'}`,
    ].join('\n')
  }
  return `快捷方式已创建：${value.shortcutPath}\n目标程序：${value.targetExe}\n将打开：${value.projectPath}`
}

/* ── registration ────────────────────────────────────────────────────── */

/**
 * The studio belongs to the conversation the user is looking at.  In Agent
 * Teams / subagent runs the tool executes under a child Session, while the
 * panel (and the Lead) live in the root conversation.  Walk the durable
 * parentSession lineage while the Session is a subagent or side conversation
 * so every teammate writes into the same studio bucket the panel displays.
 * Ordinary forks and rewind children keep their own bucket.
 */
function rootSessionId(session, ctx) {
  let current = session
  const seen = new Set()
  while (current && !seen.has(current.id)) {
    seen.add(current.id)
    const header = current.header ?? {}
    if (header.origin !== 'subagent' && header.origin !== 'side') break
    const parentId = header.parentSession
    if (!parentId) break
    let parent
    try {
      parent = ctx?.sessions?.get?.(parentId)
        ?? ctx?.sessions?.list?.().find(candidate => candidate.id === parentId)
    } catch {
      parent = undefined
    }
    if (!parent) break
    current = parent
  }
  return current?.id
}

/** Session id carried by the owning agent's ToolRunContext (undefined outside an agent). */
export function sessionIdOf(exec, ctx) {
  try {
    const session = exec?.agent?.session
    if (session) return rootSessionId(session, ctx) ?? session.id
    return exec?.agent?.sessionId ?? exec?.sessionId ?? undefined
  } catch {
    return undefined
  }
}

export function registerAuthoringTools(ctx, studio) {
  const disposers = []

  disposers.push(ctx.tools.register({
    name: 'mpython_open',
    description: OPEN_DESCRIPTION,
    parameters: OPEN_PARAMETERS,
    host: 'independent',
    guidance: { section: 'mpython-authoring', order: 'TOOL_WRITE', text: GUIDANCE },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: openText(value) }],
    },
    async execute(rawArgs, exec) {
      const args = objectArgs(rawArgs, 'mpython_open')
      ensureString(args.path, 'path')
      ensureString(args.note, 'note', { max: 600 })
      ensureBoolean(args.create, 'create')
      ensureBoolean(args.overwrite, 'overwrite')
      if (args.template !== undefined && !['blank', 'sync_time'].includes(args.template)) throw new Error('template 只能是 "blank" 或 "sync_time"。')
      return studio.open(args, { sessionId: sessionIdOf(exec, ctx) })
    },
  }))

  disposers.push(ctx.tools.register({
    name: 'mpython_edit',
    description: EDIT_DESCRIPTION,
    parameters: EDIT_PARAMETERS,
    host: 'independent',
    timeoutMs: 30_000,
    isConcurrencySafe: () => false,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: editText(value) }],
    },
    async execute(rawArgs, exec) {
      const args = objectArgs(rawArgs, 'mpython_edit')
      ensureString(args.note, 'note', { max: 600 })
      if (args.ops !== undefined && !Array.isArray(args.ops)) throw new Error('ops 应该是操作数组。')
      if (args.xml !== undefined) ensureString(args.xml, 'xml', { max: 2 * 1024 * 1024 })
      if (args.ops === undefined && args.xml === undefined) throw new Error('需要提供 ops 或 xml。')
      return studio.edit(args, { sessionId: sessionIdOf(exec, ctx) })
    },
  }))

  disposers.push(ctx.tools.register({
    name: 'mpython_finish',
    description: FINISH_DESCRIPTION,
    parameters: FINISH_PARAMETERS,
    host: 'independent',
    timeoutMs: 180_000,
    isConcurrencySafe: () => false,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: finishText(value) }],
    },
    async execute(rawArgs, exec) {
      const args = objectArgs(rawArgs, 'mpython_finish')
      ensureString(args.summary, 'summary', { max: 2500 })
      ensureString(args.note, 'note', { max: 600 })
      ensureBoolean(args.open_in_mpython, 'open_in_mpython')
      return studio.finish(args, { sessionId: sessionIdOf(exec, ctx) })
    },
  }))

  disposers.push(ctx.tools.register({
    name: 'mpython_shortcut',
    description: SHORTCUT_DESCRIPTION,
    parameters: SHORTCUT_PARAMETERS,
    host: 'independent',
    timeoutMs: 45_000,
    isConcurrencySafe: () => false,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: shortcutText(value) }],
    },
    async execute(rawArgs, exec) {
      const args = objectArgs(rawArgs, 'mpython_shortcut')
      const action = args.action ?? 'inspect'
      if (!['inspect', 'create'].includes(action)) throw new Error('action 只能是 "inspect" 或 "create"。')
      ensureString(args.shortcut_path, 'shortcut_path', { max: 500 })
      ensureString(args.note, 'note', { max: 600 })
      ensureBoolean(args.overwrite, 'overwrite')
      return studio.shortcut({ ...args, action }, { sessionId: sessionIdOf(exec, ctx) })
    },
  }))

  return () => {
    for (const dispose of disposers.splice(0)) {
      try { dispose() } catch { /* already gone */ }
    }
  }
}

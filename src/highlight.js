/**
 * Tiny Python highlighter for the generated preview. It never rewrites text:
 * joining every token's `text` reproduces the original line exactly.
 */

const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for',
  'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not',
  'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
])

/**
 * @param {string} line - one source line (no trailing newline)
 * @returns {Array<{type: 'plain'|'kw'|'str'|'num'|'com'|'fn', text: string}>}
 */
export function tokenizePythonLine(line) {
  const tokens = []
  let plain = ''
  const flush = () => {
    if (plain !== '') {
      tokens.push({ type: 'plain', text: plain })
      plain = ''
    }
  }
  const push = (type, text) => {
    flush()
    tokens.push({ type, text })
  }

  let i = 0
  while (i < line.length) {
    const ch = line[i]

    if (ch === '#') {
      push('com', line.slice(i))
      break
    }

    if (ch === '"' || ch === "'") {
      const quote = ch
      let j = i + 1
      while (j < line.length) {
        if (line[j] === '\\') { j += 2; continue }
        if (line[j] === quote) { j += 1; break }
        j += 1
      }
      push('str', line.slice(i, Math.min(j, line.length)))
      i = j
      continue
    }

    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(line[i + 1] ?? ''))) {
      let j = i + 1
      while (j < line.length && /[0-9._a-fA-FxXoObB]/.test(line[j])) j += 1
      push('num', line.slice(i, j))
      i = j
      continue
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1
      const word = line.slice(i, j)
      let k = j
      while (k < line.length && line[k] === ' ') k += 1
      if (KEYWORDS.has(word)) push('kw', word)
      else if (line[k] === '(') push('fn', word)
      else plain += word
      i = j
      continue
    }

    plain += ch
    i += 1
  }
  flush()
  return tokens
}

/** Tokenize every displayed line; a trailing newline does not create an extra empty row. */
export function highlightCode(code) {
  const trimmed = code.endsWith('\n') ? code.slice(0, -1) : code
  return trimmed.split('\n').map(tokenizePythonLine)
}

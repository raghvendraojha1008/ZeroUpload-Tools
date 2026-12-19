/**
 * Pure TypeScript bidirectional JSON <-> TOON (Token-Oriented Object Notation)
 * converter. Designed to reduce LLM prompt token usage by 30-60% using
 * indentation for objects and tabular CSV-like blocks for uniform object arrays.
 */

export interface ToonStats {
  jsonBytes: number
  toonBytes: number
  jsonTokens: number
  toonTokens: number
  byteSavingsPct: number
  tokenSavingsPct: number
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPrimitive(value: unknown): value is string | number | boolean | null {
  return value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
}

function needsQuotes(str: string): boolean {
  if (str.length === 0) return true
  if (str !== str.trim()) return true
  if (/^(true|false|null)$/i.test(str)) return true
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(str)) return true
  return /[,:\n\r"[\]{}]/.test(str)
}

function formatPrimitive(value: string | number | boolean | null): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean' || typeof value === 'number') return String(value)
  return needsQuotes(value) ? JSON.stringify(value) : value
}

function getUniformColumns(arr: unknown[]): string[] | null {
  if (arr.length === 0) return null
  if (!arr.every(isPlainObject)) return null
  const firstKeys = Object.keys(arr[0])
  if (firstKeys.length === 0) return null
  for (const item of arr) {
    const keys = Object.keys(item)
    if (keys.length !== firstKeys.length) return null
    for (let i = 0; i < firstKeys.length; i++) {
      if (keys[i] !== firstKeys[i]) return null
      if (!isPrimitive(item[firstKeys[i]])) return null
    }
  }
  return firstKeys
}

function serializeValue(value: unknown, key: string | null, depth: number, indentSize: number): string[] {
  const pad = ' '.repeat(depth * indentSize)
  const childPad = ' '.repeat((depth + 1) * indentSize)

  if (isPrimitive(value)) {
    const formatted = formatPrimitive(value)
    return [key !== null ? `${pad}${key}: ${formatted}` : `${pad}${formatted}`]
  }

  if (Array.isArray(value)) {
    const prefix = key !== null ? `${pad}${key}` : pad
    if (value.length === 0) {
      return [`${prefix}[0]:`]
    }

    const cols = getUniformColumns(value)
    if (cols) {
      const header = `${prefix}[${value.length}]{${cols.join(',')}}:`
      const rows = (value as Record<string, string | number | boolean | null>[]).map((row) => {
        const cells = cols.map((c) => formatPrimitive(row[c]))
        return `${childPad}${cells.join(',')}`
      })
      return [header, ...rows]
    }

    if (value.every(isPrimitive)) {
      const items = value.map((item) => formatPrimitive(item)).join(',')
      return [`${prefix}[${value.length}]: ${items}`]
    }

    const lines = [`${prefix}[${value.length}]:`]
    for (const item of value) {
      if (isPrimitive(item)) {
        lines.push(`${childPad}- ${formatPrimitive(item)}`)
      } else {
        const nested = serializeValue(item, null, depth + 1, indentSize)
        if (nested.length > 0) {
          lines.push(`${childPad}- ${nested[0].trimStart()}`)
          for (let i = 1; i < nested.length; i++) {
            lines.push(`  ${nested[i]}`)
          }
        }
      }
    }
    return lines
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value)
    const lines: string[] = []
    if (key !== null) {
      lines.push(`${pad}${key}:`)
    }
    const nextDepth = key !== null ? depth + 1 : depth
    for (const [k, v] of entries) {
      lines.push(...serializeValue(v, k, nextDepth, indentSize))
    }
    return lines
  }

  return []
}

export function jsonToToon(input: unknown, indentSize = 2): string {
  return serializeValue(input, null, 0, indentSize).join('\n')
}

function splitCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '\\' && i + 1 < line.length) {
        const next = line[i + 1]
        if (next === 'n') current += '\n'
        else if (next === 'r') current += '\r'
        else if (next === 't') current += '\t'
        else current += next
        i++
      } else if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseScalar(raw: string): string | number | boolean | null {
  const trimmed = raw.trim()
  if (trimmed === 'null') return null
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      return JSON.parse(trimmed)
    } catch {
      return trimmed.slice(1, -1)
    }
  }
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed)) {
    const num = Number(trimmed)
    if (Number.isFinite(num)) return num
  }
  return trimmed
}

interface ParsedLine {
  indent: number
  text: string
}

export function toonToJson(toon: string): unknown {
  const rawLines = toon
    .split(/\r?\n/)
    .map((line) => ({
      indent: line.search(/\S/),
      text: line.trim(),
    }))
    .filter((l) => l.indent !== -1 && !l.text.startsWith('#'))

  if (rawLines.length === 0) return {}

  function parseBlock(startIdx: number, baseIndent: number): { value: unknown; nextIdx: number } {
    const first = rawLines[startIdx]
    if (first.text.startsWith('- ')) {
      return parseDashList(startIdx, baseIndent)
    }

    // Check root array header like `[2]{a,b}:` or `[3]: a,b,c`
    const rootTabular = first.text.match(/^\[(\d+)\]\{([^}]+)\}:$/)
    if (rootTabular) {
      const cols = rootTabular[2].split(',').map((c) => c.trim())
      return parseTabularRows(startIdx + 1, first.indent, cols)
    }
    const rootInline = first.text.match(/^\[(\d+)\]:\s*(.*)$/)
    if (rootInline) {
      const rest = rootInline[2].trim()
      if (!rest) return parseDashList(startIdx + 1, first.indent)
      return { value: splitCsvLine(rest).map(parseScalar), nextIdx: startIdx + 1 }
    }

    const obj: Record<string, unknown> = {}
    let idx = startIdx
    while (idx < rawLines.length) {
      const line: ParsedLine = rawLines[idx]
      if (line.indent < baseIndent) break
      if (line.text.startsWith('- ')) break

      const tabularMatch = line.text.match(/^([^\[:]+)\[(\d+)\]\{([^}]+)\}:$/)
      if (tabularMatch) {
        const key = tabularMatch[1].trim()
        const cols = tabularMatch[3].split(',').map((c) => c.trim())
        const res = parseTabularRows(idx + 1, line.indent, cols)
        obj[key] = res.value
        idx = res.nextIdx
        continue
      }

      const arrayMatch = line.text.match(/^([^\[:]+)\[(\d+)\]:\s*(.*)$/)
      if (arrayMatch) {
        const key = arrayMatch[1].trim()
        const count = Number(arrayMatch[2])
        const rest = arrayMatch[3].trim()
        if (count === 0 && !rest) {
          obj[key] = []
          idx++
          continue
        }
        if (rest) {
          obj[key] = splitCsvLine(rest).map(parseScalar)
          idx++
          continue
        }
        const res = parseDashList(idx + 1, line.indent)
        obj[key] = res.value
        idx = res.nextIdx
        continue
      }

      const colonIdx = line.text.indexOf(':')
      if (colonIdx !== -1) {
        const key = line.text.slice(0, colonIdx).trim()
        const rest = line.text.slice(colonIdx + 1).trim()
        if (rest === '') {
          if (idx + 1 < rawLines.length && rawLines[idx + 1].indent > line.indent) {
            const child = parseBlock(idx + 1, rawLines[idx + 1].indent)
            obj[key] = child.value
            idx = child.nextIdx
          } else {
            obj[key] = {}
            idx++
          }
        } else {
          obj[key] = parseScalar(rest)
          idx++
        }
        continue
      }

      idx++
    }
    return { value: obj, nextIdx: idx }
  }

  function parseTabularRows(
    startIdx: number,
    headerIndent: number,
    cols: string[],
  ): { value: Record<string, unknown>[]; nextIdx: number } {
    const rows: Record<string, unknown>[] = []
    let idx = startIdx
    while (idx < rawLines.length && rawLines[idx].indent > headerIndent) {
      const cells = splitCsvLine(rawLines[idx].text)
      const row: Record<string, unknown> = {}
      for (let c = 0; c < cols.length; c++) {
        row[cols[c]] = c < cells.length ? parseScalar(cells[c]) : null
      }
      rows.push(row)
      idx++
    }
    return { value: rows, nextIdx: idx }
  }

  function parseDashList(startIdx: number, parentIndent: number): { value: unknown[]; nextIdx: number } {
    const items: unknown[] = []
    let idx = startIdx
    while (idx < rawLines.length) {
      const line = rawLines[idx]
      if (line.indent < parentIndent) break
      if (!line.text.startsWith('- ')) {
        if (line.indent === parentIndent) break
        idx++
        continue
      }
      const afterDash = line.text.slice(2).trim()
      if (afterDash.includes(':')) {
        // Inline object starting after '- '
        const firstColon = afterDash.indexOf(':')
        const k = afterDash.slice(0, firstColon).trim()
        const v = afterDash.slice(firstColon + 1).trim()
        const obj: Record<string, unknown> = { [k]: v === '' ? {} : parseScalar(v) }
        idx++
        if (idx < rawLines.length && rawLines[idx].indent > line.indent && !rawLines[idx].text.startsWith('- ')) {
          const restObj = parseBlock(idx, rawLines[idx].indent)
          if (isPlainObject(restObj.value)) {
            Object.assign(obj, restObj.value)
          }
          idx = restObj.nextIdx
        }
        items.push(obj)
      } else {
        items.push(parseScalar(afterDash))
        idx++
      }
    }
    return { value: items, nextIdx: idx }
  }

  return parseBlock(0, rawLines[0].indent).value
}

export function estimateRoughTokens(text: string): number {
  if (!text) return 0
  const chunks = text.match(/[\w]+|[^\s\w]|\s+/g)
  if (!chunks) return 0
  let count = 0
  for (const c of chunks) {
    if (/^\s+$/.test(c)) {
      if (c.includes('\n')) count += 1
      continue
    }
    count += Math.max(1, Math.ceil(c.length / 4))
  }
  return count
}

export function computeToonStats(jsonText: string, toonText: string): ToonStats {
  const encoder = new TextEncoder()
  const jsonBytes = encoder.encode(jsonText).length
  const toonBytes = encoder.encode(toonText).length
  const jsonTokens = estimateRoughTokens(jsonText)
  const toonTokens = estimateRoughTokens(toonText)
  const byteSavingsPct = jsonBytes > 0 ? Math.round(((jsonBytes - toonBytes) / jsonBytes) * 100) : 0
  const tokenSavingsPct = jsonTokens > 0 ? Math.round(((jsonTokens - toonTokens) / jsonTokens) * 100) : 0
  return { jsonBytes, toonBytes, jsonTokens, toonTokens, byteSavingsPct, tokenSavingsPct }
}

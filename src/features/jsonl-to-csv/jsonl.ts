export interface JsonlParseResult {
  rows: Record<string, unknown>[]
  columns: string[]
  totalLines: number
  errors: Array<{ line: number; message: string; raw: string }>
}

function flattenObject(
  obj: unknown,
  prefix = '',
  out: Record<string, unknown> = {},
): Record<string, unknown> {
  if (obj === null || obj === undefined) {
    if (prefix) out[prefix] = ''
    return out
  }
  if (Array.isArray(obj)) {
    out[prefix || 'value'] = JSON.stringify(obj)
    return out
  }
  if (typeof obj === 'object') {
    const entries = Object.entries(obj as Record<string, unknown>)
    if (entries.length === 0 && prefix) {
      out[prefix] = ''
      return out
    }
    for (const [k, v] of entries) {
      const nextKey = prefix ? `${prefix}.${k}` : k
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        flattenObject(v, nextKey, out)
      } else if (Array.isArray(v)) {
        out[nextKey] = JSON.stringify(v)
      } else {
        out[nextKey] = v
      }
    }
    return out
  }
  out[prefix || 'value'] = obj
  return out
}

export function parseJsonl(raw: string, flattenNested = true): JsonlParseResult {
  const lines = raw.split(/\r?\n/)
  const rows: Record<string, unknown>[] = []
  const columnSet = new Set<string>()
  const errors: Array<{ line: number; message: string; raw: string }> = []
  let totalLines = 0

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (!trimmed) continue
    totalLines++
    try {
      const parsed = JSON.parse(trimmed)
      const flat =
        parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
          ? flattenNested
            ? flattenObject(parsed)
            : (parsed as Record<string, unknown>)
          : { value: parsed }

      for (const key of Object.keys(flat)) {
        columnSet.add(key)
      }
      rows.push(flat)
    } catch (err: unknown) {
      errors.push({
        line: i + 1,
        message: err instanceof Error ? err.message : 'Invalid JSON',
        raw: trimmed.slice(0, 80),
      })
    }
  }

  return {
    rows,
    columns: [...columnSet],
    totalLines,
    errors,
  }
}

function escapeCsvCell(val: unknown, delimiter: string): string {
  if (val === null || val === undefined) return ''
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val)
  if (str.includes('"') || str.includes(delimiter) || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function jsonlToCsv(
  result: JsonlParseResult,
  options: { delimiter?: string; includeBom?: boolean } = {},
): string {
  const { rows, columns } = result
  if (rows.length === 0 || columns.length === 0) return ''
  const delimiter = options.delimiter ?? ','

  const header = columns.map((c) => escapeCsvCell(c, delimiter)).join(delimiter)
  const body = rows.map((row) =>
    columns.map((col) => escapeCsvCell(row[col], delimiter)).join(delimiter),
  )

  const csv = [header, ...body].join('\n')
  return options.includeBom ? `\uFEFF${csv}` : csv
}

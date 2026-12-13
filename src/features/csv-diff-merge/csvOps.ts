export interface ParsedCsv {
  headers: string[]
  rows: Record<string, string>[]
}

export interface CsvDiffRow {
  key: string
  status: 'added' | 'removed' | 'modified'
  changes: Array<{ column: string; before: string; after: string }>
  row: Record<string, string>
}

export interface CsvDiffSummary {
  added: number
  removed: number
  modified: number
  unchanged: number
  items: CsvDiffRow[]
}

export function parseCsvText(raw: string): ParsedCsv {
  const text = raw.replace(/^\uFEFF/, '').trim()
  if (!text) return { headers: [], rows: [] }

  const matrix: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(cell)
      matrix.push(row)
      row = []
      cell = ''
      i++
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell)
      matrix.push(row)
      row = []
      cell = ''
    } else {
      cell += ch
    }
  }
  row.push(cell)
  matrix.push(row)

  const headers = (matrix[0] ?? []).map((h, i) => h.trim() || `column_${i + 1}`)
  const rows = matrix.slice(1).map((r) => {
    const obj: Record<string, string> = {}
    headers.forEach((h, idx) => {
      obj[h] = r[idx] ?? ''
    })
    return obj
  })

  return { headers, rows }
}

export function diffCsvByKey(left: ParsedCsv, right: ParsedCsv, keyColumn: string): CsvDiffSummary {
  const leftMap = new Map<string, Record<string, string>>()
  const rightMap = new Map<string, Record<string, string>>()

  for (const r of left.rows) {
    const k = (r[keyColumn] ?? '').trim()
    if (k) leftMap.set(k, r)
  }
  for (const r of right.rows) {
    const k = (r[keyColumn] ?? '').trim()
    if (k) rightMap.set(k, r)
  }

  const allCols = [...new Set([...left.headers, ...right.headers])]
  const items: CsvDiffRow[] = []
  let added = 0
  let removed = 0
  let modified = 0
  let unchanged = 0

  for (const [key, rRow] of rightMap.entries()) {
    const lRow = leftMap.get(key)
    if (!lRow) {
      added++
      items.push({ key, status: 'added', changes: [], row: rRow })
    } else {
      const changes: Array<{ column: string; before: string; after: string }> = []
      for (const col of allCols) {
        const before = lRow[col] ?? ''
        const after = rRow[col] ?? ''
        if (before !== after) {
          changes.push({ column: col, before, after })
        }
      }
      if (changes.length > 0) {
        modified++
        items.push({ key, status: 'modified', changes, row: rRow })
      } else {
        unchanged++
      }
    }
  }

  for (const [key, lRow] of leftMap.entries()) {
    if (!rightMap.has(key)) {
      removed++
      items.push({ key, status: 'removed', changes: [], row: lRow })
    }
  }

  return { added, removed, modified, unchanged, items }
}

export function joinCsvByKey(
  left: ParsedCsv,
  right: ParsedCsv,
  keyColumn: string,
  mode: 'left' | 'inner',
): { headers: string[]; rows: Record<string, string>[] } {
  const rightMap = new Map<string, Record<string, string>>()
  for (const r of right.rows) {
    const k = (r[keyColumn] ?? '').trim()
    if (k) rightMap.set(k, r)
  }

  const rightOnlyCols = right.headers.filter((h) => h !== keyColumn)
  const headers = [...left.headers, ...rightOnlyCols.map((c) => (left.headers.includes(c) ? `${c}_right` : c))]
  const rows: Record<string, string>[] = []

  for (const lRow of left.rows) {
    const k = (lRow[keyColumn] ?? '').trim()
    const rRow = rightMap.get(k)
    if (mode === 'inner' && !rRow) continue

    const merged: Record<string, string> = { ...lRow }
    for (const c of rightOnlyCols) {
      const outCol = left.headers.includes(c) ? `${c}_right` : c
      merged[outCol] = rRow?.[c] ?? ''
    }
    rows.push(merged)
  }

  return { headers, rows }
}

export function serializeCsv(headers: string[], rows: Record<string, string>[]): string {
  const escape = (val: string) =>
    /[",\n\r]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val
  const headerLine = headers.map(escape).join(',')
  const lines = rows.map((r) => headers.map((h) => escape(r[h] ?? '')).join(','))
  return [headerLine, ...lines].join('\n')
}

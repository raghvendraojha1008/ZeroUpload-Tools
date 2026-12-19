import { parquetMetadata, parquetReadObjects, parquetSchema, toJson, type AsyncBuffer } from 'hyparquet'

export interface ParquetColumnInfo {
  name: string
  type: string
  repetition: string
}

export interface ParquetInspectResult {
  numRows: number
  rowGroups: number
  columns: ParquetColumnInfo[]
  rows: Record<string, unknown>[]
  truncatedPreview: boolean
}

function bufferToAsyncBuffer(buf: ArrayBuffer): AsyncBuffer {
  return {
    byteLength: buf.byteLength,
    slice(start: number, end?: number) {
      return buf.slice(start, end)
    },
  }
}

export async function parseParquetBuffer(
  buf: ArrayBuffer,
  maxPreviewRows = 500,
): Promise<ParquetInspectResult> {
  const file = bufferToAsyncBuffer(buf)
  const metadata = parquetMetadata(buf)
  const schema = parquetSchema(metadata)
  const columns: ParquetColumnInfo[] = (schema.children ?? []).map((c) => ({
    name: c.element.name,
    type: c.element.type ?? c.element.logical_type?.type ?? 'GROUP',
    repetition: c.element.repetition_type ?? 'OPTIONAL',
  }))

  const totalRows = Number(metadata.num_rows ?? 0)
  const readEnd = maxPreviewRows > 0 ? Math.min(totalRows, maxPreviewRows) : totalRows

  const rawRows = await parquetReadObjects({
    file,
    rowStart: 0,
    rowEnd: readEnd,
  })

  const rows = rawRows.map((row) => toJson(row) as Record<string, unknown>)

  return {
    numRows: totalRows,
    rowGroups: metadata.row_groups?.length ?? 0,
    columns,
    rows,
    truncatedPreview: totalRows > readEnd,
  }
}

export function parquetRowsToCsv(rows: Record<string, unknown>[], columns: string[]): string {
  if (rows.length === 0 || columns.length === 0) return ''
  const escapeCell = (val: unknown): string => {
    if (val === null || val === undefined) return ''
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val)
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const header = columns.map(escapeCell).join(',')
  const body = rows.map((r) => columns.map((c) => escapeCell(r[c])).join(',')).join('\n')
  return `${header}\n${body}`
}

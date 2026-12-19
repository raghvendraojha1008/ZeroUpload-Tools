/**
 * Pure TypeScript coordinate-based PDF table & bank-statement extractor.
 * Clusters positioned text items by Y-row and X-column anchors, then formats
 * clean Excel-ready CSV or JSON.
 */

import { PDFDocument, PDFName, PDFRawStream, PDFArray } from 'pdf-lib'

export interface PositionedTextItem {
  str: string
  x: number
  y: number
  width?: number
  page: number
}

export interface ExtractedTable {
  rows: string[][]
  columnCount: number
  pageCount: number
}

export function clusterRowsFromItems(
  items: PositionedTextItem[],
  yTolerance = 3.5,
  minColGap = 14,
): ExtractedTable {
  const cleaned = items
    .map((it) => ({ ...it, str: it.str.replace(/\s+/g, ' ').trim() }))
    .filter((it) => it.str.length > 0)

  if (cleaned.length === 0) {
    return { rows: [], columnCount: 0, pageCount: 0 }
  }

  const pageSet = new Set(cleaned.map((i) => i.page))
  const byPage = new Map<number, PositionedTextItem[]>()
  for (const item of cleaned) {
    const arr = byPage.get(item.page) ?? []
    arr.push(item)
    byPage.set(item.page, arr)
  }

  // Build row bands per page (top-to-bottom = descending PDF Y)
  const rawRowBands: Array<PositionedTextItem[]> = []
  const sortedPages = Array.from(byPage.keys()).sort((a, b) => a - b)

  for (const pageNum of sortedPages) {
    const pageItems = (byPage.get(pageNum) ?? []).sort((a, b) => b.y - a.y || a.x - b.x)
    let currentBand: PositionedTextItem[] = []
    let currentY = pageItems[0]?.y ?? 0

    for (const item of pageItems) {
      if (currentBand.length === 0 || Math.abs(item.y - currentY) <= yTolerance) {
        currentBand.push(item)
      } else {
        rawRowBands.push(currentBand.sort((a, b) => a.x - b.x))
        currentBand = [item]
        currentY = item.y
      }
    }
    if (currentBand.length > 0) {
      rawRowBands.push(currentBand.sort((a, b) => a.x - b.x))
    }
  }

  // Merge adjacent tokens on the same row that are closer than minColGap
  const mergedCellsPerRow: Array<Array<{ x: number; text: string }>> = rawRowBands.map((band) => {
    const cells: Array<{ x: number; endX: number; text: string }> = []
    for (const item of band) {
      const approxWidth = item.width ?? item.str.length * 4.5
      const prev = cells[cells.length - 1]
      if (prev && item.x - prev.endX < minColGap) {
        prev.text = `${prev.text} ${item.str}`.trim()
        prev.endX = Math.max(prev.endX, item.x + approxWidth)
      } else {
        cells.push({ x: item.x, endX: item.x + approxWidth, text: item.str })
      }
    }
    return cells.map((c) => ({ x: c.x, text: c.text }))
  })

  // Discover global column X anchors by clustering cell start X positions
  const allXs = mergedCellsPerRow.flatMap((r) => r.map((c) => c.x)).sort((a, b) => a - b)
  const anchors: number[] = []
  for (const x of allXs) {
    const existing = anchors.find((a) => Math.abs(a - x) <= 22)
    if (existing === undefined) anchors.push(x)
  }
  anchors.sort((a, b) => a - b)

  const colCount = Math.max(1, anchors.length)
  const tableRows: string[][] = mergedCellsPerRow.map((rowCells) => {
    const cols = Array<string>(colCount).fill('')
    for (const cell of rowCells) {
      let bestIdx = 0
      let bestDist = Infinity
      for (let i = 0; i < anchors.length; i++) {
        const d = Math.abs(cell.x - anchors[i])
        if (d < bestDist) {
          bestDist = d
          bestIdx = i
        }
      }
      cols[bestIdx] = cols[bestIdx] ? `${cols[bestIdx]} ${cell.text}` : cell.text
    }
    return cols
  })

  return {
    rows: tableRows,
    columnCount: colCount,
    pageCount: pageSet.size,
  }
}

export function tableRowsToCsv(rows: string[][], includeBom = true): string {
  const escape = (cell: string) => (/[",\n\r]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)
  const body = rows.map((r) => r.map(escape).join(',')).join('\n')
  return includeBom ? `\uFEFF${body}` : body
}

export function tableRowsToJson(rows: string[][]): string {
  if (rows.length === 0) return '[]'
  const [header, ...data] = rows
  const keys = header.map((h, i) => h.trim() || `column_${i + 1}`)
  const objs = data.map((r) => {
    const obj: Record<string, string> = {}
    keys.forEach((k, i) => {
      obj[k] = r[i] ?? ''
    })
    return obj
  })
  return JSON.stringify(objs, null, 2)
}

async function inflateFlate(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate')
  const writer = ds.writable.getWriter()
  writer.write(bytes as unknown as BufferSource)
  writer.close()
  const ab = await new Response(ds.readable).arrayBuffer()
  return new Uint8Array(ab)
}

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/\\([0-7]{1,3})/g, (_m, oct) => String.fromCharCode(parseInt(oct, 8)))
}

function decodePdfHexString(hexRaw: string): string {
  const clean = hexRaw.replace(/\s+/g, '')
  let out = ''
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const code = parseInt(clean.slice(i, i + 2), 16)
    if (code > 0) out += String.fromCharCode(code)
  }
  return out
}

function parseContentStreamText(streamText: string, pageNum: number): PositionedTextItem[] {
  const items: PositionedTextItem[] = []
  let curX = 0
  let curY = 0
  let leading = 14

  // Tokenize PDF text positioning and showing operators inside BT..ET blocks
  const btBlocks = streamText.match(/BT[\s\S]*?ET/g) ?? [streamText]
  for (const block of btBlocks) {
    curX = 0
    curY = 0
    const regex =
      /(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+Tm|(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(T[dD])|(-?\d*\.?\d+)\s+TL|T\*|(\((?:\\.|[^\\)])*\))\s*Tj|<([0-9a-fA-F\s]+)>\s*Tj|\[((?:\\.|[^\]])*)\]\s*TJ/g

    let match: RegExpExecArray | null
    while ((match = regex.exec(block)) !== null) {
      if (match[5] !== undefined && match[6] !== undefined) {
        curX = Number(match[5])
        curY = Number(match[6])
      } else if (match[7] !== undefined && match[8] !== undefined) {
        curX += Number(match[7])
        curY += Number(match[8])
      } else if (match[10] !== undefined) {
        leading = Math.abs(Number(match[10])) || 14
      } else if (match[0] === 'T*') {
        curY -= leading
      } else if (match[11] !== undefined) {
        const text = decodePdfLiteralString(match[11].slice(1, -1))
        if (text.trim()) items.push({ str: text, x: curX, y: curY, page: pageNum })
      } else if (match[12] !== undefined) {
        const text = decodePdfHexString(match[12])
        if (text.trim()) items.push({ str: text, x: curX, y: curY, page: pageNum })
      } else if (match[13] !== undefined) {
        const inner = match[13]
        const parts: string[] = []
        const strRegex = /(\((?:\\.|[^\\)])*\))|<([0-9a-fA-F\s]+)>/g
        let sm: RegExpExecArray | null
        while ((sm = strRegex.exec(inner)) !== null) {
          if (sm[1]) parts.push(decodePdfLiteralString(sm[1].slice(1, -1)))
          else if (sm[2]) parts.push(decodePdfHexString(sm[2]))
        }
        const joined = parts.join('')
        if (joined.trim()) items.push({ str: joined, x: curX, y: curY, page: pageNum })
      }
    }
  }
  return items
}

export async function extractTextItemsFromPdfBytes(pdfBytes: Uint8Array): Promise<PositionedTextItem[]> {
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  const pages = doc.getPages()
  const allItems: PositionedTextItem[] = []

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    const rawContents = page.node.Contents()
    if (!rawContents) continue
    const contents = doc.context.lookup(rawContents)

    const streams: PDFRawStream[] = []
    if (contents instanceof PDFRawStream) {
      streams.push(contents)
    } else if (contents instanceof PDFArray) {
      for (let j = 0; j < contents.size(); j++) {
        const obj = doc.context.lookup(contents.get(j))
        if (obj instanceof PDFRawStream) streams.push(obj)
      }
    }

    for (const stream of streams) {
      const filter = stream.dict.lookup(PDFName.of('Filter'))
      const filterName = filter?.toString() ?? ''
      let raw = stream.contents
      if (filterName.includes('FlateDecode')) {
        try {
          raw = await inflateFlate(raw)
        } catch {
          // fallback to raw bytes
        }
      }
      const text = new TextDecoder('latin1').decode(raw)
      allItems.push(...parseContentStreamText(text, i + 1))
    }
  }

  return allItems
}

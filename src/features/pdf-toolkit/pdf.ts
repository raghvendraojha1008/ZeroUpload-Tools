import { PDFDocument, degrees } from 'pdf-lib'

export interface PdfFileItem {
  id: string
  name: string
  size: number
  pageCount: number
  bytes: Uint8Array
}

export async function inspectPdfFile(file: File): Promise<PdfFileItem> {
  const buf = await file.arrayBuffer()
  const bytes = new Uint8Array(buf)
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true })
  return {
    id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    size: file.size,
    pageCount: doc.getPageCount(),
    bytes,
  }
}

/** Parse "1-3, 5, 7-9" into 0-based page indices. */
export function parsePageRange(expr: string, maxPages: number): number[] {
  const clean = expr.trim()
  if (!clean) return Array.from({ length: maxPages }, (_, i) => i)

  const indices: number[] = []
  const seen = new Set<number>()

  for (const part of clean.split(',')) {
    const token = part.trim()
    if (!token) continue
    if (token.includes('-')) {
      const [sStr, eStr] = token.split('-')
      const start = Math.max(1, parseInt(sStr, 10))
      const end = Math.min(maxPages, parseInt(eStr, 10))
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        for (let p = start; p <= end; p++) {
          if (!seen.has(p - 1)) {
            seen.add(p - 1)
            indices.push(p - 1)
          }
        }
      }
    } else {
      const p = parseInt(token, 10)
      if (!isNaN(p) && p >= 1 && p <= maxPages && !seen.has(p - 1)) {
        seen.add(p - 1)
        indices.push(p - 1)
      }
    }
  }
  return indices
}

export async function mergePdfs(
  files: PdfFileItem[],
  options: { stripMetadata?: boolean } = {},
): Promise<Uint8Array> {
  const merged = await PDFDocument.create()
  for (const file of files) {
    const src = await PDFDocument.load(file.bytes, { ignoreEncryption: true })
    const pages = await merged.copyPages(src, src.getPageIndices())
    pages.forEach((p) => merged.addPage(p))
  }
  if (options.stripMetadata) {
    merged.setTitle('')
    merged.setAuthor('')
    merged.setSubject('')
    merged.setKeywords([])
    merged.setProducer('')
    merged.setCreator('')
  }
  return merged.save()
}

export async function transformPdf(
  file: PdfFileItem,
  options: {
    pageRange: string
    excludeMode?: boolean
    rotateDeg?: 0 | 90 | 180 | 270
    stripMetadata?: boolean
  },
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(file.bytes, { ignoreEncryption: true })
  const total = src.getPageCount()
  const selected = parsePageRange(options.pageRange, total)

  const targetIndices = options.excludeMode
    ? Array.from({ length: total }, (_, i) => i).filter((i) => !selected.includes(i))
    : selected

  if (targetIndices.length === 0) {
    throw new Error('No pages selected after applying range filter.')
  }

  const out = await PDFDocument.create()
  const copied = await out.copyPages(src, targetIndices)
  copied.forEach((page) => {
    if (options.rotateDeg) {
      const current = page.getRotation().angle
      page.setRotation(degrees((current + options.rotateDeg) % 360))
    }
    out.addPage(page)
  })

  if (options.stripMetadata) {
    out.setTitle('')
    out.setAuthor('')
    out.setSubject('')
    out.setKeywords([])
    out.setProducer('')
    out.setCreator('')
  }

  const bytes = await out.save()
  return { bytes, pageCount: targetIndices.length }
}

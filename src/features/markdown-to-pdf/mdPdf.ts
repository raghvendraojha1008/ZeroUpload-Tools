import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { sanitizeWinAnsi } from '../../lib/pdfText.mjs'

export type MdTheme = 'technical' | 'minimal' | 'academic'
export type MdPageSize = 'a4' | 'letter'

export interface MdPdfOptions {
  title?: string
  theme: MdTheme
  pageSize: MdPageSize
  includeToc: boolean
  includePageNumbers: boolean
  fontSize: number
}

export const DEFAULT_MD_OPTIONS: MdPdfOptions = {
  title: '',
  theme: 'technical',
  pageSize: 'a4',
  includeToc: false,
  includePageNumbers: true,
  fontSize: 10.5,
}

export type MarkdownBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'blockquote'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'hr' }

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
}

function splitTableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((c) => stripInlineMarkdown(c.trim()))
}

function isTableSeparator(line: string): boolean {
  const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|')
  return cells.length >= 1 && cells.every((c) => /^:?-+:?$/.test(c.trim()))
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: MarkdownBlock[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      if (i < lines.length) i++
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') })
      continue
    }

    // Heading
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed)
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: stripInlineMarkdown(headingMatch[2]),
      })
      i++
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' })
      i++
      continue
    }

    // GFM Pipe Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableCells(trimmed)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitTableCells(lines[i]))
        i++
      }
      blocks.push({ type: 'table', headers, rows })
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const qLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(stripInlineMarkdown(lines[i].trim().replace(/^>\s?/, '')))
        i++
      }
      blocks.push({ type: 'blockquote', text: qLines.join(' ') })
      continue
    }

    // Lists (unordered or ordered)
    const isUl = /^[-*+]\s+/.test(trimmed)
    const isOl = /^\d+\.\s+/.test(trimmed)
    if (isUl || isOl) {
      const items: string[] = []
      while (i < lines.length) {
        const t = lines[i].trim()
        if (isUl && /^[-*+]\s+/.test(t)) {
          items.push(stripInlineMarkdown(t.replace(/^[-*+]\s+/, '')))
          i++
        } else if (isOl && /^\d+\.\s+/.test(t)) {
          items.push(stripInlineMarkdown(t.replace(/^\d+\.\s+/, '')))
          i++
        } else {
          break
        }
      }
      blocks.push({ type: 'list', ordered: isOl, items })
      continue
    }

    // Paragraph
    const pLines: string[] = []
    while (i < lines.length) {
      const t = lines[i].trim()
      if (
        !t ||
        t.startsWith('```') ||
        /^#{1,4}\s+/.test(t) ||
        /^[-*+]\s+/.test(t) ||
        /^\d+\.\s+/.test(t) ||
        t.startsWith('>') ||
        /^(-{3,}|\*{3,})$/.test(t)
      ) {
        break
      }
      pLines.push(stripInlineMarkdown(t))
      i++
    }
    if (pLines.length > 0) {
      blocks.push({ type: 'paragraph', text: pLines.join(' ') })
    }
  }

  return blocks
}

function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text)
  if (!safe.trim()) return ['']
  const words = safe.trim().split(/\s+/)
  const out: string[] = []
  let current = ''
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate
    } else {
      if (current) out.push(current)
      current = w
    }
  }
  if (current) out.push(current)
  return out
}

function wrapMonospaceLine(line: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(line.replace(/\t/g, '  '))
  if (!safe) return ['']
  const out: string[] = []
  let buf = ''
  for (const ch of safe) {
    if (font.widthOfTextAtSize(buf + ch, size) <= maxWidth) {
      buf += ch
    } else {
      out.push(buf)
      buf = ch
    }
  }
  if (buf) out.push(buf)
  return out
}

/** Converts Markdown into a clean multi-page vector PDF with zero watermarks. */
export async function buildMarkdownPdf(
  markdown: string,
  options: MdPdfOptions = DEFAULT_MD_OPTIONS,
): Promise<Uint8Array> {
  const blocks = parseMarkdownBlocks(markdown)
  const doc = await PDFDocument.create()
  const isAcademic = options.theme === 'academic'

  const bodyFont = await doc.embedFont(
    isAcademic ? StandardFonts.TimesRoman : StandardFonts.Helvetica,
  )
  const boldFont = await doc.embedFont(
    isAcademic ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold,
  )
  const monoFont = await doc.embedFont(StandardFonts.Courier)

  const pageDims: [number, number] = options.pageSize === 'letter' ? [612, 792] : [595.28, 841.89]
  const margin = 48
  const maxWidth = pageDims[0] - margin * 2
  const baseSize = Math.max(9, Math.min(12.5, options.fontSize))
  const lineH = baseSize * 1.45

  const accent =
    options.theme === 'technical'
      ? rgb(0.06, 0.37, 0.35)
      : options.theme === 'academic'
        ? rgb(0.12, 0.16, 0.25)
        : rgb(0.1, 0.12, 0.16)
  const ink = rgb(0.11, 0.14, 0.19)
  const muted = rgb(0.42, 0.47, 0.54)

  const pages: PDFPage[] = []
  const newPage = () => {
    const p = doc.addPage(pageDims)
    pages.push(p)
    return p
  }

  let page = newPage()
  let y = pageDims[1] - margin

  const ensureSpace = (needed: number) => {
    if (y - needed < margin + 18) {
      page = newPage()
      y = pageDims[1] - margin
    }
  }

  if (options.title?.trim()) {
    page.drawText(sanitizeWinAnsi(options.title.trim()), {
      x: margin,
      y,
      size: baseSize + 9,
      font: boldFont,
      color: accent,
    })
    y -= baseSize + 18
  }

  if (options.includeToc) {
    const headings = blocks.filter((b) => b.type === 'heading' && b.level <= 3) as Array<{
      type: 'heading'
      level: number
      text: string
    }>
    if (headings.length > 0) {
      ensureSpace(lineH * (headings.length + 2))
      page.drawText('Table of Contents', {
        x: margin,
        y,
        size: baseSize + 2,
        font: boldFont,
        color: accent,
      })
      y -= lineH * 1.2
      for (const h of headings) {
        ensureSpace(lineH)
        const indent = (h.level - 1) * 12
        page.drawText(sanitizeWinAnsi(`• ${h.text}`), {
          x: margin + indent,
          y,
          size: baseSize - 0.5,
          font: bodyFont,
          color: muted,
        })
        y -= lineH * 0.92
      }
      y -= 10
    }
  }

  for (const block of blocks) {
    if (block.type === 'heading') {
      const hSize =
        block.level === 1
          ? baseSize + 7
          : block.level === 2
            ? baseSize + 4
            : block.level === 3
              ? baseSize + 2
              : baseSize + 0.5
      const hLine = hSize * 1.35
      ensureSpace(hLine * 2)
      y -= block.level === 1 ? 10 : 6
      for (const line of wrapLines(block.text, boldFont, hSize, maxWidth)) {
        ensureSpace(hLine)
        page.drawText(line, { x: margin, y, size: hSize, font: boldFont, color: accent })
        y -= hLine
      }
      if (block.level <= 2) {
        page.drawLine({
          start: { x: margin, y: y + 4 },
          end: { x: pageDims[0] - margin, y: y + 4 },
          thickness: 0.6,
          color: rgb(0.84, 0.87, 0.9),
        })
        y -= 4
      }
    } else if (block.type === 'paragraph') {
      for (const line of wrapLines(block.text, bodyFont, baseSize, maxWidth)) {
        ensureSpace(lineH)
        page.drawText(line, { x: margin, y, size: baseSize, font: bodyFont, color: ink })
        y -= lineH
      }
      y -= 6
    } else if (block.type === 'blockquote') {
      const wrapped = wrapLines(block.text, bodyFont, baseSize, maxWidth - 18)
      ensureSpace(wrapped.length * lineH + 8)
      const topY = y + baseSize
      for (const line of wrapped) {
        ensureSpace(lineH)
        page.drawText(line, { x: margin + 14, y, size: baseSize, font: bodyFont, color: muted })
        y -= lineH
      }
      page.drawLine({
        start: { x: margin + 4, y: topY - 4 },
        end: { x: margin + 4, y: y + lineH - 2 },
        thickness: 2,
        color: accent,
      })
      y -= 6
    } else if (block.type === 'list') {
      block.items.forEach((item, idx) => {
        const prefix = block.ordered ? `${idx + 1}.` : '\u2022'
        const wrapped = wrapLines(item, bodyFont, baseSize, maxWidth - 18)
        wrapped.forEach((line, wIdx) => {
          ensureSpace(lineH)
          if (wIdx === 0) {
            page.drawText(prefix, { x: margin + 2, y, size: baseSize, font: boldFont, color: accent })
          }
          page.drawText(line, { x: margin + 18, y, size: baseSize, font: bodyFont, color: ink })
          y -= lineH
        })
      })
      y -= 6
    } else if (block.type === 'code') {
      const cSize = Math.max(8, baseSize - 1.2)
      const cLine = cSize * 1.4
      const codeLines = block.code
        .split('\n')
        .flatMap((raw) => wrapMonospaceLine(raw, monoFont, cSize, maxWidth - 18))
      const boxHeight = codeLines.length * cLine + 14
      if (boxHeight < pageDims[1] - margin * 2) {
        ensureSpace(boxHeight + 8)
      } else {
        ensureSpace(cLine * 3)
      }
      // Draw line by line with soft shaded band behind each row
      for (const line of codeLines) {
        ensureSpace(cLine + 4)
        page.drawRectangle({
          x: margin,
          y: y - 3,
          width: maxWidth,
          height: cLine,
          color: rgb(0.95, 0.96, 0.98),
        })
        page.drawText(line, {
          x: margin + 8,
          y,
          size: cSize,
          font: monoFont,
          color: rgb(0.15, 0.19, 0.27),
        })
        y -= cLine
      }
      y -= 8
    } else if (block.type === 'table') {
      const colCount = Math.max(1, block.headers.length)
      const colW = maxWidth / colCount
      const tSize = Math.max(8, baseSize - 1)
      const rowH = tSize * 1.8

      const drawTableRow = (cells: string[], isHeader: boolean) => {
        ensureSpace(rowH + 2)
        if (isHeader) {
          page.drawRectangle({
            x: margin,
            y: y - 4,
            width: maxWidth,
            height: rowH,
            color: rgb(0.93, 0.95, 0.97),
          })
        }
        for (let c = 0; c < colCount; c++) {
          const val = sanitizeWinAnsi(cells[c] ?? '')
          const truncated =
            boldFont.widthOfTextAtSize(val, tSize) > colW - 10
              ? val.slice(0, Math.max(6, Math.floor((colW - 16) / (tSize * 0.55)))) + '...'
              : val
          page.drawText(truncated, {
            x: margin + c * colW + 6,
            y: y + 2,
            size: tSize,
            font: isHeader ? boldFont : bodyFont,
            color: isHeader ? accent : ink,
          })
        }
        page.drawLine({
          start: { x: margin, y: y - 4 },
          end: { x: pageDims[0] - margin, y: y - 4 },
          thickness: 0.5,
          color: rgb(0.84, 0.87, 0.91),
        })
        y -= rowH
      }

      drawTableRow(block.headers, true)
      for (const row of block.rows) {
        drawTableRow(row, false)
      }
      y -= 8
    } else if (block.type === 'hr') {
      ensureSpace(14)
      page.drawLine({
        start: { x: margin, y: y + 2 },
        end: { x: pageDims[0] - margin, y: y + 2 },
        thickness: 0.8,
        color: rgb(0.82, 0.85, 0.9),
      })
      y -= 12
    }
  }

  if (options.includePageNumbers) {
    const total = pages.length
    pages.forEach((p, idx) => {
      const label = `Page ${idx + 1} of ${total}`
      const w = bodyFont.widthOfTextAtSize(label, 8.5)
      p.drawText(label, {
        x: pageDims[0] - margin - w,
        y: 22,
        size: 8.5,
        font: bodyFont,
        color: muted,
      })
    })
  }

  return doc.save()
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Exports clean self-contained HTML for sharing or browser printing. */
export function buildStandaloneHtml(markdown: string, options: MdPdfOptions = DEFAULT_MD_OPTIONS): string {
  const blocks = parseMarkdownBlocks(markdown)
  const parts: string[] = []
  for (const b of blocks) {
    if (b.type === 'heading') parts.push(`<h${b.level}>${escapeHtml(b.text)}</h${b.level}>`)
    else if (b.type === 'paragraph') parts.push(`<p>${escapeHtml(b.text)}</p>`)
    else if (b.type === 'blockquote') parts.push(`<blockquote>${escapeHtml(b.text)}</blockquote>`)
    else if (b.type === 'hr') parts.push('<hr />')
    else if (b.type === 'code') parts.push(`<pre><code>${escapeHtml(b.code)}</code></pre>`)
    else if (b.type === 'list') {
      const tag = b.ordered ? 'ol' : 'ul'
      parts.push(`<${tag}>${b.items.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</${tag}>`)
    } else if (b.type === 'table') {
      const thead = `<thead><tr>${b.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>`
      const tbody = `<tbody>${b.rows
        .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`
      parts.push(`<table>${thead}${tbody}</table>`)
    }
  }
  const title = escapeHtml(options.title?.trim() || 'Markdown Document')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:40px auto;padding:0 20px;line-height:1.65;color:#1e293b}pre{background:#f1f5f9;padding:14px;border-radius:8px;overflow:auto}table{border-collapse:collapse;width:100%;margin:16px 0}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}th{background:#f8fafc}blockquote{border-left:3px solid #0f766e;margin:16px 0;padding-left:14px;color:#475569}</style></head><body>${parts.join('\n')}</body></html>`
}

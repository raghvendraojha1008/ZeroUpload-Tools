import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export interface PdfPageInfo {
  pageIndex: number
  width: number
  height: number
}

export type StampKind = 'signature' | 'text' | 'date' | 'checkmark'

export interface PdfStamp {
  id: string
  kind: StampKind
  pageIndex: number
  /** Normalized 0..1 from left edge */
  xPct: number
  /** Normalized 0..1 from top edge */
  yPct: number
  /** Normalized 0..1 width relative to page width */
  widthPct: number
  /** PNG data URL (for drawn/typed/uploaded signature) */
  imageDataUrl?: string
  /** Text content (for text/date/checkmark) */
  text?: string
  fontSize?: number
  colorHex?: string
}

function hexToRgb(hex = '#0f172a') {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2) || '0f', 16) / 255
  const g = parseInt(clean.slice(2, 4) || '17', 16) / 255
  const b = parseInt(clean.slice(4, 6) || '2a', 16) / 255
  return rgb(Number.isFinite(r) ? r : 0, Number.isFinite(g) ? g : 0, Number.isFinite(b) ? b : 0)
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? ''
  const bin = atob(base64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function inspectPdfPages(pdfBytes: Uint8Array): Promise<PdfPageInfo[]> {
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  return doc.getPages().map((page, index) => {
    const { width, height } = page.getSize()
    return { pageIndex: index, width, height }
  })
}

export async function applyPdfStamps(pdfBytes: Uint8Array, stamps: PdfStamp[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  const pages = doc.getPages()
  const font = await doc.embedFont(StandardFonts.HelveticaBold)

  for (const stamp of stamps) {
    const page = pages[stamp.pageIndex]
    if (!page) continue
    const { width: pageW, height: pageH } = page.getSize()
    const x = stamp.xPct * pageW

    if (stamp.kind === 'signature' && stamp.imageDataUrl) {
      const pngBytes = dataUrlToUint8Array(stamp.imageDataUrl)
      const img = await doc.embedPng(pngBytes)
      const drawW = Math.max(40, stamp.widthPct * pageW)
      const drawH = (img.height / img.width) * drawW
      const y = pageH - stamp.yPct * pageH - drawH
      page.drawImage(img, {
        x: Math.max(0, Math.min(x, pageW - drawW)),
        y: Math.max(0, Math.min(y, pageH - drawH)),
        width: drawW,
        height: drawH,
      })
    } else if (stamp.kind === 'checkmark') {
      const size = stamp.fontSize ?? 18
      const baseX = Math.max(4, Math.min(x, pageW - size))
      const baseY = Math.max(4, Math.min(pageH - stamp.yPct * pageH - size, pageH - size))
      const color = hexToRgb(stamp.colorHex)
      page.drawLine({
        start: { x: baseX, y: baseY + size * 0.4 },
        end: { x: baseX + size * 0.35, y: baseY + size * 0.08 },
        thickness: 2.2,
        color,
      })
      page.drawLine({
        start: { x: baseX + size * 0.35, y: baseY + size * 0.08 },
        end: { x: baseX + size * 0.9, y: baseY + size * 0.85 },
        thickness: 2.2,
        color,
      })
    } else {
      const label = stamp.text ?? ''
      if (!label) continue
      const size = stamp.fontSize ?? 14
      const y = pageH - stamp.yPct * pageH - size
      page.drawText(label, {
        x: Math.max(4, Math.min(x, pageW - 20)),
        y: Math.max(4, Math.min(y, pageH - size)),
        size,
        font,
        color: hexToRgb(stamp.colorHex),
      })
    }
  }

  return doc.save()
}

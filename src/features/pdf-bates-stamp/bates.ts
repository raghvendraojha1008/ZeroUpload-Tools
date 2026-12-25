import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export type StampPosition =
  | 'bottom-right'
  | 'bottom-center'
  | 'bottom-left'
  | 'top-right'
  | 'top-center'
  | 'top-left'

export type NumberFormatMode = 'page-of-total' | 'page-only' | 'bates'

export interface BatesStampOptions {
  mode: NumberFormatMode
  prefix: string
  startNumber: number
  digits: number
  suffix: string
  position: StampPosition
  fontSize: number
  marginPt: number
  colorHex: string
  skipFirstPage: boolean
}

export const DEFAULT_BATES_OPTIONS: BatesStampOptions = {
  mode: 'page-of-total',
  prefix: 'Page ',
  startNumber: 1,
  digits: 4,
  suffix: '',
  position: 'bottom-right',
  fontSize: 10,
  marginPt: 28,
  colorHex: '#334155',
  skipFirstPage: false,
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2) || '33', 16) / 255
  const g = parseInt(clean.slice(2, 4) || '41', 16) / 255
  const b = parseInt(clean.slice(4, 6) || '55', 16) / 255
  return rgb(Number.isFinite(r) ? r : 0.2, Number.isFinite(g) ? g : 0.25, Number.isFinite(b) ? b : 0.33)
}

export function formatStampLabel(pageIdx: number, totalPages: number, opts: BatesStampOptions): string {
  const num = opts.startNumber + pageIdx
  if (opts.mode === 'bates') {
    const padded = String(num).padStart(Math.max(1, opts.digits), '0')
    return `${opts.prefix}${padded}${opts.suffix}`
  }
  if (opts.mode === 'page-only') {
    return `${opts.prefix}${num}${opts.suffix}`
  }
  const totalDisplayed = opts.startNumber + totalPages - 1
  return `${opts.prefix}${num} of ${totalDisplayed}${opts.suffix}`
}

export async function stampPdfNumbers(pdfBytes: Uint8Array, opts: BatesStampOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  const pages = doc.getPages()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const color = hexToRgb(opts.colorHex)
  const total = pages.length

  for (let i = 0; i < total; i++) {
    if (opts.skipFirstPage && i === 0) continue
    const page = pages[i]
    const { width, height } = page.getSize()
    const label = formatStampLabel(i, total, opts)
    const textWidth = font.widthOfTextAtSize(label, opts.fontSize)

    let x = opts.marginPt
    if (opts.position.endsWith('center')) x = Math.max(opts.marginPt, (width - textWidth) / 2)
    else if (opts.position.endsWith('right')) x = Math.max(opts.marginPt, width - textWidth - opts.marginPt)

    const y = opts.position.startsWith('top')
      ? Math.max(opts.marginPt, height - opts.marginPt - opts.fontSize)
      : opts.marginPt

    page.drawText(label, { x, y, size: opts.fontSize, font, color })
  }

  return doc.save()
}

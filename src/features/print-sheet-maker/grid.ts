/**
 * Pure TypeScript Passport / ID Photo & Print-Sheet Grid layout calculator.
 * Computes exact 300 DPI pixel dimensions, tile counts, and margins for 4x6, A4, and Letter sheets.
 */

export interface PhotoPreset {
  id: string
  label: string
  widthMm: number
  heightMm: number
}

export interface PaperPreset {
  id: string
  label: string
  widthMm: number
  heightMm: number
}

export const PHOTO_PRESETS: PhotoPreset[] = [
  { id: 'us-2x2', label: 'US Passport / Visa (2×2 in · 51×51 mm)', widthMm: 50.8, heightMm: 50.8 },
  { id: 'eu-35x45', label: 'UK / EU / India / Schengen (35×45 mm)', widthMm: 35, heightMm: 45 },
  { id: 'ca-50x70', label: 'Canada Passport (50×70 mm)', widthMm: 50, heightMm: 70 },
  { id: 'jp-35x45', label: 'Japan Visa / ID (35×45 mm)', widthMm: 35, heightMm: 45 },
  { id: 'cn-33x48', label: 'China Visa (33×48 mm)', widthMm: 33, heightMm: 48 },
]

export const PAPER_PRESETS: PaperPreset[] = [
  { id: '4x6', label: '4×6 in Photo Paper (101.6×152.4 mm)', widthMm: 101.6, heightMm: 152.4 },
  { id: 'a4', label: 'A4 Sheet (210×297 mm)', widthMm: 210, heightMm: 297 },
  { id: 'letter', label: 'US Letter (215.9×279.4 mm)', widthMm: 215.9, heightMm: 279.4 },
]

export interface GridLayout {
  paperPxW: number
  paperPxH: number
  tilePxW: number
  tilePxH: number
  gapPx: number
  cols: number
  rows: number
  totalTiles: number
  offsetX: number
  offsetY: number
}

export function mmToPx(mm: number, dpi = 300): number {
  return Math.round((mm / 25.4) * dpi)
}

export function computePrintGrid(params: {
  paperWidthMm: number
  paperHeightMm: number
  photoWidthMm: number
  photoHeightMm: number
  gapMm: number
  marginMm: number
  dpi?: number
}): GridLayout {
  const dpi = params.dpi ?? 300
  const paperPxW = mmToPx(params.paperWidthMm, dpi)
  const paperPxH = mmToPx(params.paperHeightMm, dpi)
  const tilePxW = Math.max(10, mmToPx(params.photoWidthMm, dpi))
  const tilePxH = Math.max(10, mmToPx(params.photoHeightMm, dpi))
  const gapPx = Math.max(0, mmToPx(params.gapMm, dpi))
  const marginPx = Math.max(0, mmToPx(params.marginMm, dpi))

  const usableW = Math.max(tilePxW, paperPxW - marginPx * 2)
  const usableH = Math.max(tilePxH, paperPxH - marginPx * 2)

  const cols = Math.max(1, Math.floor((usableW + gapPx) / (tilePxW + gapPx)))
  const rows = Math.max(1, Math.floor((usableH + gapPx) / (tilePxH + gapPx)))

  const gridW = cols * tilePxW + (cols - 1) * gapPx
  const gridH = rows * tilePxH + (rows - 1) * gapPx

  return {
    paperPxW,
    paperPxH,
    tilePxW,
    tilePxH,
    gapPx,
    cols,
    rows,
    totalTiles: cols * rows,
    offsetX: Math.max(0, Math.round((paperPxW - gridW) / 2)),
    offsetY: Math.max(0, Math.round((paperPxH - gridH) / 2)),
  }
}

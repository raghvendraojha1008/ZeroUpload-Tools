import { PDFDocument } from 'pdf-lib'

export type ScanPreset = 'original' | 'document-bw' | 'magic-color' | 'high-contrast'

export interface EnhanceOptions {
  preset: ScanPreset
  brightness: number // -60 to 60
  contrast: number // -60 to 60
  sharpen: boolean
  rotate90: 0 | 90 | 180 | 270
  straightenDeg: number // -15 to 15
}

export function applyScanEnhancement(
  source: HTMLImageElement,
  canvas: HTMLCanvasElement,
  options: EnhanceOptions,
  scale = 1,
) {
  const rad90 = (options.rotate90 * Math.PI) / 180
  const swap = options.rotate90 === 90 || options.rotate90 === 270
  const baseW = Math.max(1, Math.round((swap ? source.naturalHeight : source.naturalWidth) * scale))
  const baseH = Math.max(1, Math.round((swap ? source.naturalWidth : source.naturalHeight) * scale))

  canvas.width = baseW
  canvas.height = baseH
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, baseW, baseH)

  ctx.save()
  ctx.translate(baseW / 2, baseH / 2)
  ctx.rotate(rad90 + (options.straightenDeg * Math.PI) / 180)
  const drawW = Math.round(source.naturalWidth * scale)
  const drawH = Math.round(source.naturalHeight * scale)
  ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH)
  ctx.restore()

  const imgData = ctx.getImageData(0, 0, baseW, baseH)
  const data = imgData.data

  const presetContrast =
    options.preset === 'document-bw'
      ? 65
      : options.preset === 'magic-color'
        ? 35
        : options.preset === 'high-contrast'
          ? 50
          : 0
  const presetBright =
    options.preset === 'document-bw'
      ? 25
      : options.preset === 'magic-color'
        ? 15
        : 0

  const totalContrast = Math.max(-100, Math.min(100, options.contrast + presetContrast))
  const totalBright = Math.max(-100, Math.min(100, options.brightness + presetBright))
  const factor = (259 * (totalContrast + 255)) / (255 * (259 - totalContrast))

  for (let i = 0; i < data.length; i += 4) {
    let r = factor * (data[i] + totalBright - 128) + 128
    let g = factor * (data[i + 1] + totalBright - 128) + 128
    let b = factor * (data[i + 2] + totalBright - 128) + 128

    if (options.preset === 'document-bw') {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      const val = lum > 175 ? 255 : lum < 85 ? 12 : lum
      r = g = b = val
    }

    data[i] = Math.max(0, Math.min(255, r))
    data[i + 1] = Math.max(0, Math.min(255, g))
    data[i + 2] = Math.max(0, Math.min(255, b))
  }

  ctx.putImageData(imgData, 0, 0)

  if (options.sharpen) {
    ctx.globalCompositeOperation = 'overlay'
    ctx.globalAlpha = 0.15
    ctx.drawImage(canvas, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }
}

async function buildPdfAtQuality(
  images: HTMLImageElement[],
  options: EnhanceOptions,
  quality: number,
  scale: number,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()
  const offscreen = document.createElement('canvas')

  for (const img of images) {
    applyScanEnhancement(img, offscreen, options, scale)
    const dataUrl = offscreen.toDataURL('image/jpeg', quality)
    const res = await fetch(dataUrl)
    const jpgBytes = await res.arrayBuffer()
    const embedded = await pdfDoc.embedJpg(jpgBytes)
    const page = pdfDoc.addPage([embedded.width, embedded.height])
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height })
  }

  return pdfDoc.save()
}

/**
 * Exports all queued scan pages into a single clean PDF, optionally compressing
 * quality and resolution until total file size fits under `maxKb`.
 */
export async function exportMultiPageScanPdf(
  images: HTMLImageElement[],
  options: EnhanceOptions,
  maxKb?: number,
): Promise<Uint8Array> {
  if (!maxKb || maxKb <= 0) {
    return buildPdfAtQuality(images, options, 0.9, 1)
  }

  const maxBytes = maxKb * 1024
  const attempts: Array<{ scale: number; quality: number }> = [
    { scale: 1, quality: 0.85 },
    { scale: 1, quality: 0.65 },
    { scale: 0.8, quality: 0.55 },
    { scale: 0.65, quality: 0.45 },
    { scale: 0.5, quality: 0.35 },
    { scale: 0.35, quality: 0.3 },
  ]

  let latest = await buildPdfAtQuality(images, options, 0.85, 1)
  if (latest.byteLength <= maxBytes) return latest

  for (const attempt of attempts.slice(1)) {
    latest = await buildPdfAtQuality(images, options, attempt.quality, attempt.scale)
    if (latest.byteLength <= maxBytes) return latest
  }

  return latest
}

/**
 * Exports a single enhanced page as a JPEG blob compressed under `maxKb` if provided.
 */
export async function exportScanJpegUnderKb(
  img: HTMLImageElement,
  options: EnhanceOptions,
  maxKb?: number,
): Promise<{ blob: Blob; sizeKb: number }> {
  const offscreen = document.createElement('canvas')
  const attempts =
    maxKb && maxKb > 0
      ? [
          { scale: 1, quality: 0.9 },
          { scale: 1, quality: 0.7 },
          { scale: 0.85, quality: 0.55 },
          { scale: 0.65, quality: 0.45 },
          { scale: 0.5, quality: 0.35 },
          { scale: 0.35, quality: 0.3 },
        ]
      : [{ scale: 1, quality: 0.92 }]

  const maxBytes = (maxKb ?? 0) * 1024
  let latestBlob: Blob | null = null

  for (const attempt of attempts) {
    applyScanEnhancement(img, offscreen, options, attempt.scale)
    latestBlob = await new Promise<Blob>((resolve, reject) => {
      offscreen.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('JPEG encode failed'))),
        'image/jpeg',
        attempt.quality,
      )
    })
    if (!maxBytes || latestBlob.size <= maxBytes) break
  }

  const finalBlob = latestBlob!
  return { blob: finalBlob, sizeKb: Number((finalBlob.size / 1024).toFixed(1)) }
}

export type ScanPreset = 'original' | 'document-bw' | 'magic-color' | 'high-contrast'

export interface EnhanceOptions {
  preset: ScanPreset
  brightness: number // -100 to 100
  contrast: number // -100 to 100
  sharpen: boolean
}

export function applyScanEnhancement(
  source: HTMLImageElement,
  canvas: HTMLCanvasElement,
  options: EnhanceOptions,
) {
  const w = source.naturalWidth
  const h = source.naturalHeight
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.drawImage(source, 0, 0, w, h)
  const imgData = ctx.getImageData(0, 0, w, h)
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
      // Clean white paper background while keeping ink crisp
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

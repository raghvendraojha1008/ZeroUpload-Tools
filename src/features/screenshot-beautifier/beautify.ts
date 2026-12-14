export interface GradientPreset {
  id: string
  label: string
  from: string
  to: string
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'indigo', label: 'Indigo Dusk', from: '#4f46e5', to: '#06b6d4' },
  { id: 'sunset', label: 'Sunset Peach', from: '#f97316', to: '#ec4899' },
  { id: 'emerald', label: 'Emerald Mint', from: '#10b981', to: '#0ea5e9' },
  { id: 'slate', label: 'Carbon Dark', from: '#1e293b', to: '#0f172a' },
  { id: 'violet', label: 'Electric Violet', from: '#7c3aed', to: '#db2777' },
]

export interface BeautifyOptions {
  gradientId: string
  padding: number // 24..120
  radius: number // 0..24
  shadow: boolean
  windowChrome: boolean
}

export function renderBeautifiedScreenshot(
  source: HTMLImageElement,
  canvas: HTMLCanvasElement,
  options: BeautifyOptions,
) {
  const preset = GRADIENT_PRESETS.find((g) => g.id === options.gradientId) ?? GRADIENT_PRESETS[0]
  const imgW = source.naturalWidth
  const imgH = source.naturalHeight
  const chromeH = options.windowChrome ? 36 : 0
  const pad = options.padding

  const totalW = imgW + pad * 2
  const totalH = imgH + chromeH + pad * 2

  canvas.width = totalW
  canvas.height = totalH
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const grad = ctx.createLinearGradient(0, 0, totalW, totalH)
  grad.addColorStop(0, preset.from)
  grad.addColorStop(1, preset.to)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, totalW, totalH)

  const frameX = pad
  const frameY = pad
  const frameW = imgW
  const frameH = imgH + chromeH

  ctx.save()
  if (options.shadow) {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.35)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 18
  }

  ctx.beginPath()
  ctx.roundRect(frameX, frameY, frameW, frameH, options.radius)
  ctx.fillStyle = '#0f172a'
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(frameX, frameY, frameW, frameH, options.radius)
  ctx.clip()

  if (options.windowChrome) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(frameX, frameY, frameW, chromeH)
    const dots = ['#ef4444', '#f59e0b', '#10b981']
    dots.forEach((color, idx) => {
      ctx.beginPath()
      ctx.arc(frameX + 18 + idx * 18, frameY + chromeH / 2, 5.5, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    })
  }

  ctx.drawImage(source, frameX, frameY + chromeH, imgW, imgH)
  ctx.restore()
}

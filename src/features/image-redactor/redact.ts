export type RedactStyle = 'pixelate' | 'blur' | 'solid'

export interface RedactBox {
  id: string
  x: number // normalized 0..1
  y: number
  w: number
  h: number
  style: RedactStyle
}

export function renderRedactedCanvas(
  source: HTMLImageElement,
  canvas: HTMLCanvasElement,
  boxes: RedactBox[],
  draftBox?: RedactBox | null,
) {
  const w = source.naturalWidth
  const h = source.naturalHeight
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.drawImage(source, 0, 0, w, h)

  const all = draftBox ? [...boxes, draftBox] : boxes
  for (const box of all) {
    const px = Math.round(box.x * w)
    const py = Math.round(box.y * h)
    const pw = Math.max(4, Math.round(box.w * w))
    const ph = Math.max(4, Math.round(box.h * h))

    if (box.style === 'solid') {
      ctx.fillStyle = '#09090b'
      ctx.fillRect(px, py, pw, ph)
    } else if (box.style === 'blur') {
      ctx.save()
      ctx.beginPath()
      ctx.rect(px, py, pw, ph)
      ctx.clip()
      ctx.filter = 'blur(14px)'
      ctx.drawImage(source, 0, 0, w, h)
      ctx.restore()
    } else {
      // Pixelate
      const block = Math.max(8, Math.round(Math.min(pw, ph) / 6))
      const smallW = Math.max(1, Math.floor(pw / block))
      const smallH = Math.max(1, Math.floor(ph / block))
      const tmp = document.createElement('canvas')
      tmp.width = smallW
      tmp.height = smallH
      const tctx = tmp.getContext('2d')
      if (tctx) {
        tctx.drawImage(source, px, py, pw, ph, 0, 0, smallW, smallH)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(tmp, 0, 0, smallW, smallH, px, py, pw, ph)
        ctx.imageSmoothingEnabled = true
      }
    }
  }
}

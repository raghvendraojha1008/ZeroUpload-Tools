export type ImageTargetFormat = 'image/webp' | 'image/jpeg' | 'image/png'

export interface OptimizedImageResult {
  id: string
  originalName: string
  outputName: string
  originalSize: number
  optimizedSize: number
  width: number
  height: number
  blob: Blob
  previewUrl: string
}

function extensionFor(format: ImageTargetFormat): string {
  if (format === 'image/webp') return 'webp'
  if (format === 'image/jpeg') return 'jpg'
  return 'png'
}

export async function optimizeImageFile(
  file: File,
  options: {
    format: ImageTargetFormat
    quality: number // 0.1 to 1.0
    maxWidth?: number
  },
): Promise<OptimizedImageResult> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error(`Could not decode ${file.name}`))
      el.src = url
    })

    let targetW = img.naturalWidth
    let targetH = img.naturalHeight
    if (options.maxWidth && options.maxWidth > 0 && targetW > options.maxWidth) {
      const ratio = options.maxWidth / targetW
      targetW = Math.round(options.maxWidth)
      targetH = Math.round(targetH * ratio)
    }

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')

    // Redrawing on canvas strips all EXIF, GPS, and camera metadata.
    if (options.format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, targetW, targetH)
    }
    ctx.drawImage(img, 0, 0, targetW, targetH)

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Encoding failed'))),
        options.format,
        options.quality,
      )
    })

    const baseName = file.name.replace(/\.[^.]+$/, '')
    const outputName = `${baseName}.${extensionFor(options.format)}`

    return {
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
      originalName: file.name,
      outputName,
      originalSize: file.size,
      optimizedSize: blob.size,
      width: targetW,
      height: targetH,
      blob,
      previewUrl: URL.createObjectURL(blob),
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Pure TypeScript SVG Optimizer & ICO binary packer.
 * Works identically in Node tests and browser DOM without server uploads.
 */

export interface SvgOptimizeOptions {
  stripComments: boolean
  stripMetadata: boolean
  stripEditorAttrs: boolean
  roundDecimals: number
  collapseWhitespace: boolean
}

export interface SvgOptimizeResult {
  optimized: string
  originalBytes: number
  optimizedBytes: number
  savingsBytes: number
  savingsPct: number
  viewBox: string | null
}

export const DEFAULT_SVG_OPTIONS: SvgOptimizeOptions = {
  stripComments: true,
  stripMetadata: true,
  stripEditorAttrs: true,
  roundDecimals: 2,
  collapseWhitespace: true,
}

export function optimizeSvg(svgText: string, options: SvgOptimizeOptions = DEFAULT_SVG_OPTIONS): SvgOptimizeResult {
  const original = svgText.trim()
  if (!original) {
    return { optimized: '', originalBytes: 0, optimizedBytes: 0, savingsBytes: 0, savingsPct: 0, viewBox: null }
  }
  if (!/<svg[\s>]/i.test(original)) {
    throw new Error('Input does not appear to contain an <svg> root element')
  }

  let out = original
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')

  if (options.stripComments) {
    out = out.replace(/<!--[\s\S]*?-->/g, '')
  }

  if (options.stripMetadata) {
    out = out
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, '')
  }

  if (options.stripEditorAttrs) {
    out = out
      .replace(/\s+(?:xmlns:)?(?:inkscape|sodipodi|sketch|illustrator):[a-zA-Z0-9_-]+="[^"]*"/g, '')
      .replace(/\s+data-name="[^"]*"/g, '')
      .replace(/\s+id="Layer_\d+"/g, '')
  }

  // Round floating-point coordinates in d="", points="", x="", y="", width="", height=""
  if (options.roundDecimals >= 0 && options.roundDecimals <= 4) {
    const factor = 10 ** options.roundDecimals
    out = out.replace(/(\b(?:d|points|viewBox|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|width|height)=")([^"]+)(")/g, (_m, pre, val, post) => {
      const rounded = val.replace(/-?\d+\.\d+/g, (numStr: string) => {
        const n = Math.round(Number(numStr) * factor) / factor
        return String(n)
      })
      return `${pre}${rounded}${post}`
    })
  }

  // Strip empty <g></g> or <g .../>
  out = out.replace(/<g(?:\s+[^>]*)?>\s*<\/g>/gi, '').replace(/<g(?:\s+[^>]*)?\/>/gi, '')

  if (options.collapseWhitespace) {
    out = out
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim()
  }

  const viewBoxMatch = out.match(/viewBox="([^"]+)"/i)
  const encoder = new TextEncoder()
  const originalBytes = encoder.encode(original).length
  const optimizedBytes = encoder.encode(out).length
  const savingsBytes = Math.max(0, originalBytes - optimizedBytes)
  const savingsPct = originalBytes > 0 ? Math.round((savingsBytes / originalBytes) * 100) : 0

  return {
    optimized: out,
    originalBytes,
    optimizedBytes,
    savingsBytes,
    savingsPct,
    viewBox: viewBoxMatch ? viewBoxMatch[1] : null,
  }
}

/**
 * Packs PNG-encoded square icons (e.g. 16x16, 32x32, 48x48) into a standard
 * Windows/browser `.ico` container (ICONDIR + ICONDIRENTRY[] + PNG payloads).
 */
export function buildIcoFromPngs(entries: Array<{ size: number; pngBytes: Uint8Array }>): Uint8Array {
  if (entries.length === 0) throw new Error('At least one PNG entry is required')
  const headerSize = 6
  const dirEntrySize = 16
  const totalDataSize = entries.reduce((acc, e) => acc + e.pngBytes.length, 0)
  const buffer = new Uint8Array(headerSize + entries.length * dirEntrySize + totalDataSize)
  const view = new DataView(buffer.buffer)

  // ICONDIR header
  view.setUint16(0, 0, true) // Reserved
  view.setUint16(2, 1, true) // Type = 1 (ICO)
  view.setUint16(4, entries.length, true)

  let dataOffset = headerSize + entries.length * dirEntrySize
  entries.forEach((entry, index) => {
    const dirOffset = headerSize + index * dirEntrySize
    const dim = entry.size >= 256 ? 0 : entry.size
    buffer[dirOffset] = dim // bWidth
    buffer[dirOffset + 1] = dim // bHeight
    buffer[dirOffset + 2] = 0 // bColorCount
    buffer[dirOffset + 3] = 0 // bReserved
    view.setUint16(dirOffset + 4, 1, true) // wPlanes
    view.setUint16(dirOffset + 6, 32, true) // wBitCount
    view.setUint32(dirOffset + 8, entry.pngBytes.length, true) // dwBytesInRes
    view.setUint32(dirOffset + 12, dataOffset, true) // dwImageOffset

    buffer.set(entry.pngBytes, dataOffset)
    dataOffset += entry.pngBytes.length
  })

  return buffer
}

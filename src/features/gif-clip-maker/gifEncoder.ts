/**
 * Pure TypeScript GIF89a binary encoder using median-cut 256-color quantization
 * and variable-bit LZW compression. Runs 100% client-side with zero watermarks.
 */

export interface GifFrameInput {
  rgba: Uint8ClampedArray | Uint8Array
}

export interface GifEncodeOptions {
  delayCs?: number // centiseconds per frame (e.g. 10 = 10fps)
  maxColors?: number // power of 2 up to 256 (32, 64, 128, 256)
  loopCount?: number // 0 = infinite loop
}

class ByteBuffer {
  private buf: number[] = []

  writeByte(b: number) {
    this.buf.push(b & 0xff)
  }

  writeU16LE(v: number) {
    this.buf.push(v & 0xff, (v >>> 8) & 0xff)
  }

  writeAscii(str: string) {
    for (let i = 0; i < str.length; i++) {
      this.buf.push(str.charCodeAt(i) & 0xff)
    }
  }

  writeBytes(arr: ArrayLike<number>) {
    for (let i = 0; i < arr.length; i++) {
      this.buf.push(arr[i] & 0xff)
    }
  }

  toUint8Array(): Uint8Array {
    return new Uint8Array(this.buf)
  }
}

type RgbColor = [number, number, number]

function snapTableSize(requested: number): { tableSize: number; colorBits: number } {
  const clamped = Math.max(4, Math.min(256, requested))
  let size = 4
  let bits = 2 // 2^(colorBits) = size -> tableSizeBits minus 1 stored in packed field
  while (size * 2 <= clamped) {
    size *= 2
    bits++
  }
  return { tableSize: size, colorBits: bits }
}

function buildMedianCutPalette(samples: RgbColor[], targetSize: number): RgbColor[] {
  if (samples.length === 0) {
    const fallback: RgbColor[] = []
    for (let i = 0; i < targetSize; i++) fallback.push([0, 0, 0])
    return fallback
  }

  let boxes: RgbColor[][] = [samples]
  while (boxes.length < targetSize) {
    // Pick box with largest color channel range that has > 1 pixel
    let bestIdx = -1
    let bestRange = -1
    let bestChannel = 0

    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i]
      if (box.length <= 1) continue
      for (let ch = 0; ch < 3; ch++) {
        let min = 255
        let max = 0
        for (let k = 0; k < box.length; k++) {
          const v = box[k][ch]
          if (v < min) min = v
          if (v > max) max = v
        }
        const range = max - min
        if (range > bestRange) {
          bestRange = range
          bestIdx = i
          bestChannel = ch
        }
      }
    }

    if (bestIdx === -1 || bestRange === 0) break
    const target = boxes[bestIdx]
    target.sort((a, b) => a[bestChannel] - b[bestChannel])
    const mid = Math.floor(target.length / 2)
    boxes.splice(bestIdx, 1, target.slice(0, mid), target.slice(mid))
  }

  const palette: RgbColor[] = boxes.map((box) => {
    let rSum = 0
    let gSum = 0
    let bSum = 0
    for (const [r, g, b] of box) {
      rSum += r
      gSum += g
      bSum += b
    }
    const len = Math.max(1, box.length)
    return [Math.round(rSum / len), Math.round(gSum / len), Math.round(bSum / len)]
  })

  while (palette.length < targetSize) {
    palette.push([0, 0, 0])
  }
  return palette
}

function quantizeFrame(
  rgba: Uint8ClampedArray | Uint8Array,
  pixelCount: number,
  palette: RgbColor[],
): Uint8Array {
  const indices = new Uint8Array(pixelCount)
  const cache = new Map<number, number>()

  for (let i = 0; i < pixelCount; i++) {
    const off = i * 4
    const r = rgba[off] & 0xf8
    const g = rgba[off + 1] & 0xf8
    const b = rgba[off + 2] & 0xf8
    const key = (r << 16) | (g << 8) | b
    const cached = cache.get(key)
    if (cached !== undefined) {
      indices[i] = cached
      continue
    }

    let bestIdx = 0
    let bestDist = Infinity
    for (let p = 0; p < palette.length; p++) {
      const dr = rgba[off] - palette[p][0]
      const dg = rgba[off + 1] - palette[p][1]
      const db = rgba[off + 2] - palette[p][2]
      const dist = dr * dr + dg * dg + db * db
      if (dist < bestDist) {
        bestDist = dist
        bestIdx = p
        if (dist === 0) break
      }
    }
    cache.set(key, bestIdx)
    indices[i] = bestIdx
  }
  return indices
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const out = new ByteBuffer()
  const clearCode = 1 << minCodeSize
  const eoiCode = clearCode + 1

  let codeSize = minCodeSize + 1
  let nextCode = eoiCode + 1
  let table = new Map<string, number>()

  const resetTable = () => {
    table = new Map<string, number>()
    codeSize = minCodeSize + 1
    nextCode = eoiCode + 1
  }

  let bitAcc = 0
  let bitCount = 0
  const subBlock: number[] = []

  const flushSubBlock = () => {
    if (subBlock.length === 0) return
    out.writeByte(subBlock.length)
    out.writeBytes(subBlock)
    subBlock.length = 0
  }

  const writeCode = (code: number) => {
    bitAcc |= code << bitCount
    bitCount += codeSize
    while (bitCount >= 8) {
      subBlock.push(bitAcc & 0xff)
      bitAcc >>>= 8
      bitCount -= 8
      if (subBlock.length === 255) flushSubBlock()
    }
  }

  writeCode(clearCode)
  if (indices.length > 0) {
    let prefix = String(indices[0])
    let prefixCode = indices[0]
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i]
      const combined = `${prefix},${k}`
      const existing = table.get(combined)
      if (existing !== undefined) {
        prefix = combined
        prefixCode = existing
      } else {
        writeCode(prefixCode)
        if (nextCode < 4096) {
          table.set(combined, nextCode++)
          if (nextCode > 1 << codeSize && codeSize < 12) {
            codeSize++
          }
        } else {
          writeCode(clearCode)
          resetTable()
        }
        prefix = String(k)
        prefixCode = k
      }
    }
    writeCode(prefixCode)
  }

  writeCode(eoiCode)
  if (bitCount > 0) {
    subBlock.push(bitAcc & 0xff)
  }
  flushSubBlock()
  out.writeByte(0) // Block Terminator
  return out.toUint8Array()
}

/**
 * Encodes an array of RGBA frames into a valid animated GIF89a Uint8Array.
 */
export function encodeGifFromRgbaFrames(
  frames: GifFrameInput[],
  width: number,
  height: number,
  options: GifEncodeOptions = {},
): Uint8Array {
  if (frames.length === 0) throw new Error('Provide at least one frame to encode a GIF.')
  if (width <= 0 || height <= 0) throw new Error('Invalid frame dimensions.')

  const delayCs = Math.max(2, Math.round(options.delayCs ?? 10))
  const { tableSize, colorBits } = snapTableSize(options.maxColors ?? 128)
  const loopCount = Math.max(0, Math.round(options.loopCount ?? 0))
  const pixelCount = width * height

  // Build global palette by evenly sampling up to ~12,000 pixels across frames
  const samples: RgbColor[] = []
  const totalPixels = pixelCount * frames.length
  const stride = Math.max(1, Math.floor(totalPixels / 12000))
  let cursor = 0
  for (const frame of frames) {
    for (let i = 0; i < pixelCount; i++) {
      if (cursor % stride === 0) {
        const off = i * 4
        samples.push([frame.rgba[off], frame.rgba[off + 1], frame.rgba[off + 2]])
      }
      cursor++
    }
  }

  const palette = buildMedianCutPalette(samples, tableSize)
  const out = new ByteBuffer()

  // GIF89a Header
  out.writeAscii('GIF89a')

  // Logical Screen Descriptor
  out.writeU16LE(width)
  out.writeU16LE(height)
  const packedGct = 0x80 | ((colorBits - 1) << 4) | (colorBits - 1)
  out.writeByte(packedGct)
  out.writeByte(0) // Background color index
  out.writeByte(0) // Pixel aspect ratio

  // Global Color Table
  for (const [r, g, b] of palette) {
    out.writeByte(r)
    out.writeByte(g)
    out.writeByte(b)
  }

  // Netscape 2.0 Application Extension for looping
  if (frames.length > 1) {
    out.writeByte(0x21)
    out.writeByte(0xff)
    out.writeByte(11)
    out.writeAscii('NETSCAPE2.0')
    out.writeByte(3)
    out.writeByte(1)
    out.writeU16LE(loopCount)
    out.writeByte(0)
  }

  const lzwMinCodeSize = Math.max(2, colorBits)
  for (const frame of frames) {
    // Graphic Control Extension
    out.writeByte(0x21)
    out.writeByte(0xf9)
    out.writeByte(4)
    out.writeByte(0x04) // Disposal method 1
    out.writeU16LE(delayCs)
    out.writeByte(0) // Transparent index unused
    out.writeByte(0)

    // Image Descriptor
    out.writeByte(0x2c)
    out.writeU16LE(0)
    out.writeU16LE(0)
    out.writeU16LE(width)
    out.writeU16LE(height)
    out.writeByte(0) // Use Global Color Table

    // LZW Image Data
    out.writeByte(lzwMinCodeSize)
    const indices = quantizeFrame(frame.rgba, pixelCount, palette)
    const lzwBytes = lzwEncode(indices, lzwMinCodeSize)
    out.writeBytes(lzwBytes)
  }

  // GIF Trailer
  out.writeByte(0x3b)
  return out.toUint8Array()
}

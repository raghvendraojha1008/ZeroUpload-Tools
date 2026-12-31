/**
 * Pure TypeScript ISO/IEC 18004 QR code encoder (Byte mode, Versions 1–14, ECC L/M/Q/H),
 * payload formatters (URL, UPI, WiFi, vCard), WCAG scan-contrast audit, and SVG exporter.
 */

export type QrEccLevel = 'L' | 'M' | 'Q' | 'H'
export type QrModuleStyle = 'square' | 'rounded' | 'dots'

export interface QrMatrix {
  version: number
  size: number
  ecc: QrEccLevel
  modules: boolean[][]
}

export interface UpiInput {
  pa: string
  pn: string
  am?: string
  tn?: string
  cu?: string
}

export interface WifiInput {
  ssid: string
  encryption: 'WPA' | 'WEP' | 'nopass'
  password?: string
  hidden?: boolean
}

export interface VCardInput {
  fullName: string
  org?: string
  title?: string
  phone?: string
  email?: string
  url?: string
  note?: string
}

export interface QrSvgOptions {
  quietZone?: number
  fgColor?: string
  bgColor?: string
  moduleStyle?: QrModuleStyle
  badgeText?: string
  sizePx?: number
}

// [dataCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW]
type VersionEccSpec = [number, number, number, number, number, number]

const QR_VERSION_TABLE: Record<number, Record<QrEccLevel, VersionEccSpec>> = {
  1: { L: [19, 7, 1, 19, 0, 0], M: [16, 10, 1, 16, 0, 0], Q: [13, 13, 1, 13, 0, 0], H: [9, 17, 1, 9, 0, 0] },
  2: { L: [34, 10, 1, 34, 0, 0], M: [28, 16, 1, 28, 0, 0], Q: [22, 22, 1, 22, 0, 0], H: [16, 28, 1, 16, 0, 0] },
  3: { L: [55, 15, 1, 55, 0, 0], M: [44, 26, 1, 44, 0, 0], Q: [34, 18, 2, 17, 0, 0], H: [26, 22, 2, 13, 0, 0] },
  4: { L: [80, 20, 1, 80, 0, 0], M: [64, 18, 2, 32, 0, 0], Q: [48, 26, 2, 24, 0, 0], H: [36, 16, 4, 9, 0, 0] },
  5: { L: [108, 26, 1, 108, 0, 0], M: [86, 24, 2, 43, 0, 0], Q: [62, 18, 2, 15, 2, 16], H: [46, 22, 2, 11, 2, 12] },
  6: { L: [136, 18, 2, 68, 0, 0], M: [108, 16, 4, 27, 0, 0], Q: [76, 24, 4, 19, 0, 0], H: [60, 28, 4, 15, 0, 0] },
  7: { L: [156, 20, 2, 78, 0, 0], M: [124, 18, 4, 31, 0, 0], Q: [88, 18, 2, 14, 4, 15], H: [66, 26, 4, 13, 1, 14] },
  8: { L: [194, 24, 2, 97, 0, 0], M: [154, 22, 2, 38, 2, 39], Q: [110, 22, 4, 18, 2, 19], H: [86, 26, 4, 14, 2, 15] },
  9: { L: [232, 30, 2, 116, 0, 0], M: [182, 22, 3, 36, 2, 37], Q: [132, 20, 4, 16, 4, 17], H: [100, 24, 4, 12, 4, 13] },
  10: { L: [274, 18, 2, 68, 2, 69], M: [216, 26, 4, 43, 1, 44], Q: [154, 24, 6, 19, 2, 20], H: [122, 28, 6, 15, 2, 16] },
  11: { L: [324, 20, 4, 81, 0, 0], M: [254, 30, 1, 50, 4, 51], Q: [180, 28, 4, 22, 4, 23], H: [140, 24, 3, 12, 8, 13] },
  12: { L: [370, 24, 2, 92, 2, 93], M: [290, 22, 6, 36, 2, 37], Q: [206, 26, 4, 20, 6, 21], H: [158, 28, 7, 14, 4, 15] },
  13: { L: [428, 26, 4, 107, 0, 0], M: [334, 22, 8, 37, 1, 38], Q: [244, 24, 8, 20, 4, 21], H: [180, 22, 12, 11, 4, 12] },
  14: { L: [461, 30, 3, 115, 1, 116], M: [365, 24, 4, 40, 5, 41], Q: [261, 20, 11, 16, 5, 17], H: [197, 24, 11, 12, 5, 13] },
}

const ALIGNMENT_LOCATIONS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
}

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
{
  let val = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = val
    GF_LOG[val] = i
    val <<= 1
    if (val & 0x100) val ^= 0x11d
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen)
  const buf = new Array<number>(data.length + ecLen).fill(0)
  for (let i = 0; i < data.length; i++) buf[i] = data[i]
  for (let i = 0; i < data.length; i++) {
    const factor = buf[i]
    if (factor === 0) continue
    for (let j = 0; j < gen.length; j++) {
      buf[i + j] ^= gfMul(gen[j], factor)
    }
  }
  return buf.slice(data.length)
}

function chooseVersion(byteLength: number, ecc: QrEccLevel): number {
  for (let v = 1; v <= 14; v++) {
    const [dataCodewords] = QR_VERSION_TABLE[v][ecc]
    const countBits = v <= 9 ? 8 : 16
    const totalBits = 4 + countBits + byteLength * 8
    if (Math.ceil(totalBits / 8) <= dataCodewords) {
      return v
    }
  }
  throw new Error('Payload exceeds static QR capacity (max ~458 bytes at ECC L). Shorten text or lower ECC.')
}

function buildBitStream(bytes: Uint8Array, version: number, ecc: QrEccLevel): number[] {
  const [dataCodewords] = QR_VERSION_TABLE[version][ecc]
  const capacityBits = dataCodewords * 8
  const bits: number[] = []
  const pushBits = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1)
    }
  }

  // Byte mode indicator 0100
  pushBits(0b0100, 4)
  pushBits(bytes.length, version <= 9 ? 8 : 16)
  for (const b of bytes) pushBits(b, 8)

  // Terminator (up to 4 zero bits)
  const remaining = capacityBits - bits.length
  for (let i = 0; i < Math.min(4, remaining); i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)

  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (bits.length < capacityBits) {
    pushBits(padBytes[padIdx % 2], 8)
    padIdx++
  }

  const codewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let cw = 0
    for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j]
    codewords.push(cw)
  }
  return codewords
}

function interleaveBlocks(dataCodewords: number[], version: number, ecc: QrEccLevel): number[] {
  const [, ecPerBlock, g1Count, g1Len, g2Count, g2Len] = QR_VERSION_TABLE[version][ecc]
  const dataBlocks: number[][] = []
  const ecBlocks: number[][] = []
  let offset = 0

  for (let i = 0; i < g1Count; i++) {
    const slice = dataCodewords.slice(offset, offset + g1Len)
    offset += g1Len
    dataBlocks.push(slice)
    ecBlocks.push(rsRemainder(slice, ecPerBlock))
  }
  for (let i = 0; i < g2Count; i++) {
    const slice = dataCodewords.slice(offset, offset + g2Len)
    offset += g2Len
    dataBlocks.push(slice)
    ecBlocks.push(rsRemainder(slice, ecPerBlock))
  }

  const result: number[] = []
  const maxDataLen = Math.max(g1Len, g2Len)
  for (let col = 0; col < maxDataLen; col++) {
    for (const blk of dataBlocks) {
      if (col < blk.length) result.push(blk[col])
    }
  }
  for (let col = 0; col < ecPerBlock; col++) {
    for (const blk of ecBlocks) {
      if (col < blk.length) result.push(blk[col])
    }
  }
  return result
}

function createReservedGrid(size: number, version: number): {
  modules: (boolean | null)[][]
  reserved: boolean[][]
} {
  const modules: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null))
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false))

  const placeFinder = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr
        const c = col + dc
        if (r < 0 || r >= size || c < 0 || c >= size) continue
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const dark =
          inOuter &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        modules[r][c] = dark
        reserved[r][c] = true
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(0, size - 7)
  placeFinder(size - 7, 0)

  // Timing strips
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0
    modules[6][i] = dark
    reserved[6][i] = true
    modules[i][6] = dark
    reserved[i][6] = true
  }

  // Dark module
  modules[4 * version + 9][8] = true
  reserved[4 * version + 9][8] = true

  // Alignment patterns
  const locs = ALIGNMENT_LOCATIONS[version] ?? []
  for (const r of locs) {
    for (const c of locs) {
      if (reserved[r][c]) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
          modules[r + dr][c + dc] = dark
          reserved[r + dr][c + dc] = true
        }
      }
    }
  }

  // Reserve format info strips
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      reserved[8][i] = true
      reserved[i][8] = true
    }
  }
  for (let i = size - 8; i < size; i++) {
    reserved[8][i] = true
    reserved[i][8] = true
  }

  // Reserve version info (V >= 7)
  if (version >= 7) {
    for (let r = 0; r < 6; r++) {
      for (let c = size - 11; c < size - 8; c++) {
        reserved[r][c] = true
        reserved[c][r] = true
      }
    }
  }

  return { modules, reserved }
}

function getFormatBits(ecc: QrEccLevel, mask: number): number {
  const eccBits = ecc === 'L' ? 0b01 : ecc === 'M' ? 0b00 : ecc === 'Q' ? 0b11 : 0b10
  const raw = (eccBits << 3) | mask
  let rem = raw << 10
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10)
  }
  return ((raw << 10) | rem) ^ 0x5412
}

function getVersionBits(version: number): number {
  let rem = version << 12
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12)
  }
  return (version << 12) | rem
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return false
  }
}

function applyMaskAndMetadata(
  baseModules: (boolean | null)[][],
  reserved: boolean[][],
  dataBits: number[],
  version: number,
  ecc: QrEccLevel,
  mask: number,
): boolean[][] {
  const size = baseModules.length
  const grid: boolean[][] = baseModules.map((row) => row.map((cell) => Boolean(cell)))

  let bitIdx = 0
  let upward = true
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step
      for (const c of [rightCol, rightCol - 1]) {
        if (reserved[r][c]) continue
        const rawBit = bitIdx < dataBits.length ? dataBits[bitIdx++] === 1 : false
        grid[r][c] = maskCondition(mask, r, c) ? !rawBit : rawBit
      }
    }
    upward = !upward
  }

  // Write 15-bit format information
  const fmt = getFormatBits(ecc, mask)
  for (let i = 0; i < 15; i++) {
    const bit = ((fmt >>> i) & 1) === 1
    // Vertical along col 8 & horizontal along row 8
    if (i < 6) {
      grid[i][8] = bit
      grid[8][size - 1 - i] = bit
    } else if (i < 8) {
      grid[i + 1][8] = bit
      grid[8][size - 1 - i] = bit
    } else if (i === 8) {
      grid[8][7] = bit
      grid[size - 7][8] = bit
    } else {
      grid[8][14 - i] = bit
      grid[size - 15 + i][8] = bit
    }
  }

  if (version >= 7) {
    const vBits = getVersionBits(version)
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) === 1
      const r = Math.floor(i / 3)
      const c = size - 11 + (i % 3)
      grid[r][c] = bit
      grid[c][r] = bit
    }
  }

  return grid
}

function scoreMaskPenalty(grid: boolean[][]): number {
  const n = grid.length
  let penalty = 0

  // Rule 1: 5+ consecutive same-color modules
  for (let r = 0; r < n; r++) {
    let runLen = 1
    for (let c = 1; c < n; c++) {
      if (grid[r][c] === grid[r][c - 1]) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }
  for (let c = 0; c < n; c++) {
    let runLen = 1
    for (let r = 1; r < n; r++) {
      if (grid[r][c] === grid[r - 1][c]) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }

  // Rule 2: 2x2 solid blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c]
      if (grid[r][c + 1] === v && grid[r + 1][c] === v && grid[r + 1][c + 1] === v) {
        penalty += 3
      }
    }
  }

  // Rule 4: dark module balance
  let darkCount = 0
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) darkCount++
    }
  }
  const pct = (darkCount * 100) / (n * n)
  const k = Math.floor(Math.abs(pct - 50) / 5)
  penalty += k * 10

  return penalty
}

/** Encodes arbitrary UTF-8 text as a guaranteed-static ISO/IEC 18004 QR matrix. */
export function encodeQrMatrix(text: string, ecc: QrEccLevel = 'M'): QrMatrix {
  if (!text) {
    throw new Error('Enter content to encode into a static QR code.')
  }
  const bytes = new TextEncoder().encode(text)
  const version = chooseVersion(bytes.length, ecc)
  const dataCodewords = buildBitStream(bytes, version, ecc)
  const finalBytes = interleaveBlocks(dataCodewords, version, ecc)
  const dataBits: number[] = []
  for (const byte of finalBytes) {
    for (let i = 7; i >= 0; i--) dataBits.push((byte >>> i) & 1)
  }

  const size = 17 + 4 * version
  const { modules, reserved } = createReservedGrid(size, version)

  let bestMask = 0
  let bestGrid: boolean[][] | null = null
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const candidate = applyMaskAndMetadata(modules, reserved, dataBits, version, ecc, mask)
    const penalty = scoreMaskPenalty(candidate)
    if (penalty < bestScore) {
      bestScore = penalty
      bestGrid = candidate
      bestMask = mask
    }
  }

  void bestMask
  return {
    version,
    size,
    ecc,
    modules: bestGrid!,
  }
}

export function formatUpiUri(input: UpiInput): string {
  const pa = input.pa.trim()
  const pn = input.pn.trim()
  if (!pa) return ''
  const params = new URLSearchParams()
  params.set('pa', pa)
  if (pn) params.set('pn', pn)
  if (input.am && input.am.trim()) params.set('am', input.am.trim())
  params.set('cu', (input.cu || 'INR').trim().toUpperCase())
  if (input.tn && input.tn.trim()) params.set('tn', input.tn.trim())
  return `upi://pay?${params.toString()}`
}

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1')
}

export function formatWifiPayload(input: WifiInput): string {
  const ssid = input.ssid.trim()
  if (!ssid) return ''
  const enc = input.encryption
  const parts = [`T:${enc}`, `S:${escapeWifiField(ssid)}`]
  if (enc !== 'nopass' && input.password) {
    parts.push(`P:${escapeWifiField(input.password)}`)
  }
  if (input.hidden) parts.push('H:true')
  return `WIFI:${parts.join(';')};;`
}

export function formatVCardPayload(input: VCardInput): string {
  if (!input.fullName.trim()) return ''
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${input.fullName.trim()}`]
  if (input.org?.trim()) lines.push(`ORG:${input.org.trim()}`)
  if (input.title?.trim()) lines.push(`TITLE:${input.title.trim()}`)
  if (input.phone?.trim()) lines.push(`TEL;TYPE=CELL:${input.phone.trim()}`)
  if (input.email?.trim()) lines.push(`EMAIL:${input.email.trim()}`)
  if (input.url?.trim()) lines.push(`URL:${input.url.trim()}`)
  if (input.note?.trim()) lines.push(`NOTE:${input.note.trim()}`)
  lines.push('END:VCARD')
  return lines.join('\n')
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const linear = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

/** Calculates foreground-to-background contrast ratio (1..21) for scan reliability. */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const fg = hexToRgb(fgHex)
  const bg = hexToRgb(bgHex)
  if (!fg || !bg) return 21
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  const bright = Math.max(l1, l2)
  const dark = Math.min(l1, l2)
  return (bright + 0.05) / (dark + 0.05)
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function safeHexColor(input: string | undefined, fallback: string): string {
  const val = (input ?? '').trim()
  return /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(val) ? val : fallback
}

/** Renders clean standalone SVG markup with zero external links or tracking. */
export function renderQrSvg(matrix: QrMatrix, opts: QrSvgOptions = {}): string {
  const quiet = Math.max(1, Math.min(8, Math.round(opts.quietZone ?? 4)))
  const fg = safeHexColor(opts.fgColor, '#0f172a')
  const bg = safeHexColor(opts.bgColor, '#ffffff')
  const style = opts.moduleStyle ?? 'square'
  const total = matrix.size + quiet * 2
  const sizePx = opts.sizePx ?? 512
  const shapes: string[] = []

  const badgeTrim = (opts.badgeText ?? '').trim().slice(0, 12)
  const badgeRadiusModules = badgeTrim ? Math.max(3, Math.floor(matrix.size * 0.12)) : 0
  const center = (matrix.size - 1) / 2

  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (!matrix.modules[r][c]) continue
      if (
        badgeTrim &&
        Math.abs(r - center) <= badgeRadiusModules &&
        Math.abs(c - center) <= badgeRadiusModules
      ) {
        continue
      }
      const x = c + quiet
      const y = r + quiet
      if (style === 'dots') {
        shapes.push(`<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.42" fill="${fg}"/>`)
      } else if (style === 'rounded') {
        shapes.push(`<rect x="${x + 0.06}" y="${y + 0.06}" width="0.88" height="0.88" rx="0.24" fill="${fg}"/>`)
      } else {
        shapes.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fg}"/>`)
      }
    }
  }

  let badgeMarkup = ''
  if (badgeTrim) {
    const bw = badgeRadiusModules * 2 + 1.2
    const bx = total / 2 - bw / 2
    const by = total / 2 - bw / 2
    const fontSize = Math.max(1.4, bw * 0.36)
    badgeMarkup =
      `<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bw.toFixed(2)}" rx="1.2" fill="${bg}" stroke="${fg}" stroke-width="0.35"/>` +
      `<text x="${total / 2}" y="${total / 2 + fontSize * 0.35}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="${fontSize.toFixed(2)}" fill="${fg}">${escapeXml(badgeTrim)}</text>`
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="${style === 'square' ? 'crispEdges' : 'geometricPrecision'}">`,
    `<rect width="${total}" height="${total}" fill="${bg}"/>`,
    shapes.join(''),
    badgeMarkup,
    `</svg>`,
  ].join('')
}

/**
 * Pure TypeScript WCAG 2.2 (AA / AAA), APCA Lc, color-vision deficiency (CVD) simulation,
 * and hue-preserving OKLCH lightness auto-fixer for full N x N color matrices.
 */

export interface PaletteToken {
  id: string
  name: string
  hex: string
}

export interface ContrastCell {
  fgHex: string
  bgHex: string
  wcagRatio: number
  apcaLc: number
  level: 'AAA' | 'AA' | 'AA Large' | 'Fail'
}

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  return `#${full.toLowerCase()}`
}

export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex) ?? '#000000'
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ]
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`
}

function srgbToLinear(c255: number): number {
  const s = c255 / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(lin: number): number {
  const c = Math.max(0, Math.min(1, lin))
  const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
  return Math.round(s * 255)
}

export function wcagLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function wcagContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = wcagLuminance(fgHex)
  const l2 = wcagLuminance(bgHex)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

/** Simplified WCAG 3 / APCA Lc estimate (-108..106) for visual hierarchy tuning. */
export function estimateApcaLc(fgHex: string, bgHex: string): number {
  const [fr, fg, fb] = hexToRgb(fgHex).map((v) => (v / 255) ** 2.4)
  const [br, bg, bb] = hexToRgb(bgHex).map((v) => (v / 255) ** 2.4)
  let yTxt = 0.2126729 * fr + 0.7151522 * fg + 0.072175 * fb
  let yBg = 0.2126729 * br + 0.7151522 * bg + 0.072175 * bb
  if (yTxt < 0.022) yTxt += (0.022 - yTxt) ** 1.414
  if (yBg < 0.022) yBg += (0.022 - yBg) ** 1.414
  if (Math.abs(yBg - yTxt) < 0.0005) return 0
  if (yBg > yTxt) {
    const sapc = (yBg ** 0.56 - yTxt ** 0.57) * 1.14
    return sapc < 0.1 ? 0 : Math.round((sapc - 0.027) * 1000) / 10
  }
  const sapc = (yBg ** 0.65 - yTxt ** 0.62) * 1.14
  return sapc > -0.1 ? 0 : Math.round((sapc + 0.027) * 1000) / 10
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastCell {
  const ratio = wcagContrastRatio(fgHex, bgHex)
  const apcaLc = estimateApcaLc(fgHex, bgHex)
  const level: ContrastCell['level'] =
    ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail'
  return { fgHex, bgHex, wcagRatio: ratio, apcaLc, level }
}

// OKLab <-> OKLCH conversions (Björn Ottosson formulas)
export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear)
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const C = Math.hypot(a, bk)
  let h = (Math.atan2(bk, a) * 180) / Math.PI
  if (h < 0) h += 360
  return { l: L, c: C, h }
}

function oklchToLinearRgb(L: number, C: number, hDeg: number): [number, number, number] {
  const hRad = (hDeg * Math.PI) / 180
  const a = C * Math.cos(hRad)
  const b = C * Math.sin(hRad)

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b

  const l = l_ * l_ * l_
  const m = m_ * m_ * m_
  const s = s_ * s_ * s_

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

export function oklchToHexGamutSafe(L: number, C: number, hDeg: number): string {
  // Binary search chroma down if out of sRGB gamut at target L
  let lowC = 0
  let highC = C
  const inGamut = (cTest: number) => {
    const [r, g, b] = oklchToLinearRgb(L, cTest, hDeg)
    return r >= -0.001 && r <= 1.001 && g >= -0.001 && g <= 1.001 && b >= -0.001 && b <= 1.001
  }
  let bestC = C
  if (!inGamut(C)) {
    for (let i = 0; i < 16; i++) {
      const mid = (lowC + highC) / 2
      if (inGamut(mid)) lowC = mid
      else highC = mid
    }
    bestC = lowC
  }
  const [lr, lg, lb] = oklchToLinearRgb(L, bestC, hDeg)
  return rgbToHex(linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb))
}

/**
 * Adjusts foreground OKLCH Lightness while preserving exact brand Hue until the contrast ratio
 * against `bgHex` meets `targetRatio` (e.g. 4.5 for AA, 7.0 for AAA).
 */
export function autoFixContrast(fgHex: string, bgHex: string, targetRatio = 4.5): string {
  if (wcagContrastRatio(fgHex, bgHex) >= targetRatio) return normalizeHex(fgHex) ?? fgHex
  const orig = hexToOklch(fgHex)
  const bgLum = wcagLuminance(bgHex)

  // Try darker when background is brighter, and lighter when background is darker; fall back if one direction cannot hit target
  const tryDirection = (goDarker: boolean): string | null => {
    let lo = goDarker ? 0 : orig.l
    let hi = goDarker ? orig.l : 1
    let candidate = goDarker ? '#000000' : '#ffffff'
    if (wcagContrastRatio(candidate, bgHex) < targetRatio) return null

    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      const hex = oklchToHexGamutSafe(mid, orig.c, orig.h)
      const ratio = wcagContrastRatio(hex, bgHex)
      if (ratio >= targetRatio) {
        candidate = hex
        if (goDarker) lo = mid
        else hi = mid
      } else {
        if (goDarker) hi = mid
        else lo = mid
      }
    }
    return candidate
  }

  const primary = tryDirection(bgLum > 0.35)
  if (primary) return primary
  const alt = tryDirection(bgLum <= 0.35)
  return alt ?? (bgLum > 0.18 ? '#000000' : '#ffffff')
}

export function simulateCvdHex(hex: string, mode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'): string {
  if (mode === 'none') return normalizeHex(hex) ?? hex
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear)
  let nr = r
  let ng = g
  let nb = b
  if (mode === 'protanopia') {
    nr = 0.56667 * r + 0.43333 * g
    ng = 0.55833 * r + 0.44167 * g
    nb = 0.24167 * g + 0.75833 * b
  } else if (mode === 'deuteranopia') {
    nr = 0.625 * r + 0.375 * g
    ng = 0.7 * r + 0.3 * g
    nb = 0.3 * g + 0.7 * b
  } else if (mode === 'tritanopia') {
    nr = 0.95 * r + 0.05 * g
    ng = 0.43333 * g + 0.56667 * b
    nb = 0.475 * g + 0.525 * b
  }
  return rgbToHex(linearToSrgb(nr), linearToSrgb(ng), linearToSrgb(nb))
}

export function parseColorListInput(raw: string): PaletteToken[] {
  const tokens: PaletteToken[] = []
  const lines = raw.split(/\r?\n/)
  let idx = 1
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const cssVarMatch = /--([a-zA-Z0-9_-]+)\s*:\s*(#[0-9a-fA-F]{3,6})/i.exec(trimmed)
    if (cssVarMatch) {
      const hex = normalizeHex(cssVarMatch[2])
      if (hex) tokens.push({ id: `tok-${idx++}`, name: cssVarMatch[1], hex })
      continue
    }
    const hexMatch = /(#[0-9a-fA-F]{3,6})\b/i.exec(trimmed)
    if (hexMatch) {
      const hex = normalizeHex(hexMatch[1])
      if (hex) {
        const label = trimmed.replace(hexMatch[1], '').replace(/[:;,=]/g, ' ').trim() || `color-${idx}`
        tokens.push({ id: `tok-${idx++}`, name: label, hex })
      }
    }
  }
  return tokens
}

export function exportTokensAsCss(tokens: PaletteToken[]): string {
  const vars = tokens.map((t) => {
    const oklch = hexToOklch(t.hex)
    const slug = t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'color'
    return `  --color-${slug}: ${t.hex}; /* oklch(${oklch.l.toFixed(3)} ${oklch.c.toFixed(3)} ${oklch.h.toFixed(1)}) */`
  })
  return `:root {\n${vars.join('\n')}\n}`
}

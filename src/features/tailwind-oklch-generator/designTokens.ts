/**
 * Tailwind v4 @theme OKLCH 50-950 perceptual color scale generator + P3/sRGB gamut alert,
 * paired with a visual Bento CSS Grid span composer. 100% browser-local math.
 */

export interface OklchStep {
  shade: number
  oklchCss: string
  hexFallback: string
  l: number
  c: number
  h: number
  inSrgbGamut: boolean
}

export interface BentoCell {
  id: string
  label: string
  colSpan: number
  rowSpan: number
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [16, 185, 129]
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function srgbToLinear(c255: number): number {
  const s = c255 / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function linearToSrgbByte(lin: number): number {
  const c = Math.max(0, Math.min(1, lin))
  const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
  return Math.round(s * 255)
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`
}

export function hexToOklchComponents(hex: string): { l: number; c: number; h: number } {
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
  const rad = (hDeg * Math.PI) / 180
  const a = C * Math.cos(rad)
  const b = C * Math.sin(rad)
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

const SHADE_TARGETS: Array<{ shade: number; l: number; chromaScale: number }> = [
  { shade: 50, l: 0.972, chromaScale: 0.16 },
  { shade: 100, l: 0.935, chromaScale: 0.32 },
  { shade: 200, l: 0.87, chromaScale: 0.54 },
  { shade: 300, l: 0.79, chromaScale: 0.76 },
  { shade: 400, l: 0.705, chromaScale: 0.92 },
  { shade: 500, l: 0.625, chromaScale: 1.0 },
  { shade: 600, l: 0.545, chromaScale: 0.98 },
  { shade: 700, l: 0.465, chromaScale: 0.88 },
  { shade: 800, l: 0.385, chromaScale: 0.74 },
  { shade: 900, l: 0.305, chromaScale: 0.58 },
  { shade: 950, l: 0.22, chromaScale: 0.44 },
]

export function generateOklchScale(baseHex: string, chromaBoost = 1): OklchStep[] {
  const base = hexToOklchComponents(baseHex)
  return SHADE_TARGETS.map(({ shade, l, chromaScale }) => {
    const rawC = Math.max(0, Math.min(0.36, base.c * chromaScale * chromaBoost))
    const [lr, lg, lb] = oklchToLinearRgb(l, rawC, base.h)
    const inSrgbGamut =
      lr >= -0.002 && lr <= 1.002 && lg >= -0.002 && lg <= 1.002 && lb >= -0.002 && lb <= 1.002

    // Gamut-clamp sRGB fallback hex without disturbing native OKLCH CSS string
    let lo = 0
    let hi = rawC
    let clampedC = rawC
    if (!inSrgbGamut) {
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2
        const [tr, tg, tb] = oklchToLinearRgb(l, mid, base.h)
        if (tr >= 0 && tr <= 1 && tg >= 0 && tg <= 1 && tb >= 0 && tb <= 1) lo = mid
        else hi = mid
      }
      clampedC = lo
    }
    const [fr, fg, fb] = oklchToLinearRgb(l, clampedC, base.h)
    const hexFallback = rgbToHex(linearToSrgbByte(fr), linearToSrgbByte(fg), linearToSrgbByte(fb))
    const oklchCss = `oklch(${l.toFixed(3)} ${rawC.toFixed(4)} ${base.h.toFixed(1)})`
    return { shade, oklchCss, hexFallback, l, c: rawC, h: base.h, inSrgbGamut }
  })
}

export function formatTailwindV4Theme(tokenName: string, steps: OklchStep[]): string {
  const slug =
    tokenName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || 'brand'
  const lines = steps.map((s) => `  --color-${slug}-${s.shade}: ${s.oklchCss}; /* ${s.hexFallback} */`)
  return `@import "tailwindcss";\n\n@theme {\n${lines.join('\n')}\n}`
}

export function buildBentoGridExports(cells: BentoCell[], cols: number, gapPx: number): {
  tailwindHtml: string
  cssGrid: string
} {
  const gapRem = (gapPx / 4).toFixed(0)
  const items = cells.map((c) => {
    const colCls = c.colSpan > 1 ? ` md:col-span-${c.colSpan}` : ''
    const rowCls = c.rowSpan > 1 ? ` md:row-span-${c.rowSpan}` : ''
    return `  <div class="rounded-2xl border border-slate-200 bg-white p-6${colCls}${rowCls}">\n    ${c.label}\n  </div>`
  })
  const tailwindHtml = `<div class="grid grid-cols-1 gap-${gapRem} md:grid-cols-${cols}">\n${items.join('\n')}\n</div>`

  const cssRules = cells.map(
    (c, idx) =>
      `.bento-item-${idx + 1} { grid-column: span ${Math.min(cols, c.colSpan)}; grid-row: span ${c.rowSpan}; }`,
  )
  const cssGrid = [
    `.bento-grid { display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${gapPx}px; }`,
    `@media (max-width: 768px) { .bento-grid { grid-template-columns: 1fr; } }`,
    ...cssRules,
  ].join('\n')

  return { tailwindHtml, cssGrid }
}

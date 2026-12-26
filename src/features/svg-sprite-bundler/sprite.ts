/**
 * Browser-local SVG Icon Sprite Sheet & TypeScript Component Bundler.
 * Namespaces internal gradient/clipPath/mask IDs per icon to eliminate collisions,
 * supports per-icon color preservation vs currentColor, and emits sprite.svg, icons.d.ts & React TSX.
 */

export interface SvgSourceIcon {
  id: string // sanitized symbol slug
  rawSvg: string
  useCurrentColor: boolean
}

export interface CompiledSpriteBundle {
  spriteSvg: string
  dtsTypes: string
  reactComponent: string
  symbolIds: string[]
  rewrittenIdCount: number
}

export function sanitizeIconId(name: string): string {
  const base = name.replace(/\.svg$/i, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '')
  return base || 'icon'
}

export function compileSvgSpriteBundle(
  icons: SvgSourceIcon[],
  symbolPrefix = 'icon',
): CompiledSpriteBundle {
  const prefix = symbolPrefix.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '') || 'icon'
  const symbols: string[] = []
  const symbolIds: string[] = []
  let rewrittenIdCount = 0

  const usedNames = new Set<string>()

  for (const item of icons) {
    let baseId = sanitizeIconId(item.id)
    if (usedNames.has(baseId)) {
      let n = 2
      while (usedNames.has(`${baseId}-${n}`)) n++
      baseId = `${baseId}-${n}`
    }
    usedNames.add(baseId)
    const fullSymbolId = `${prefix}-${baseId}`
    symbolIds.push(fullSymbolId)

    let svgText = item.rawSvg
      .replace(/<\?xml[\s\S]*?\?>/gi, '')
      .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[\s\S]*?<\/script>/gi, '')
      .trim()

    const svgOpenMatch = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/i.exec(svgText)
    const openAttrs = svgOpenMatch ? svgOpenMatch[1] : ''
    let inner = svgOpenMatch ? svgOpenMatch[2].trim() : svgText

    const vbMatch = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(openAttrs)
    let viewBox = vbMatch ? vbMatch[1].trim() : ''
    if (!viewBox) {
      const wM = /\bwidth\s*=\s*["']([\d.]+)/i.exec(openAttrs)
      const hM = /\bheight\s*=\s*["']([\d.]+)/i.exec(openAttrs)
      viewBox = wM && hM ? `0 0 ${wM[1]} ${hM[1]}` : '0 0 24 24'
    }

    // Namespace all internal id="..." and matching #refs to prevent gradient/clipPath collisions
    const idMap = new Map<string, string>()
    const idRe = /\bid\s*=\s*["']([^"']+)["']/gi
    let im: RegExpExecArray | null
    while ((im = idRe.exec(inner)) !== null) {
      const oldId = im[1]
      if (!idMap.has(oldId)) {
        idMap.set(oldId, `${fullSymbolId}__${oldId}`)
      }
    }

    for (const [oldId, newId] of idMap.entries()) {
      rewrittenIdCount++
      const escaped = oldId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      inner = inner
        .replace(new RegExp(`\\bid\\s*=\\s*"${escaped}"`, 'g'), `id="${newId}"`)
        .replace(new RegExp(`\\bid\\s*=\\s*'${escaped}'`, 'g'), `id='${newId}'`)
        .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${newId})`)
        .replace(new RegExp(`(href\\s*=\\s*["'])#${escaped}(["'])`, 'g'), `$1#${newId}$2`)
    }

    if (item.useCurrentColor) {
      inner = inner
        .replace(/\bfill\s*=\s*["'](?!none\b|currentColor\b|url\()([^"']+)["']/gi, 'fill="currentColor"')
        .replace(/\bstroke\s*=\s*["'](?!none\b|currentColor\b|url\()([^"']+)["']/gi, 'stroke="currentColor"')
    }

    symbols.push(`  <symbol id="${fullSymbolId}" viewBox="${viewBox}">\n    ${inner}\n  </symbol>`)
  }

  const spriteSvg = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join('\n')}\n</svg>`

  const unionValues = symbolIds.map((id) => `  | '${id}'`).join('\n')
  const dtsTypes = `export type SpriteIconName =\n${unionValues || '  | never'}\n\nexport const SPRITE_ICON_IDS = [\n${symbolIds.map((id) => `  '${id}',`).join('\n')}\n] as const\n`

  const reactComponent = `import type { SVGProps } from 'react'
import type { SpriteIconName } from './icons'

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: SpriteIconName
  spritePath?: string
}

export function Icon({ name, spritePath = '/sprite.svg', ...props }: IconProps) {
  return (
    <svg aria-hidden="true" {...props}>
      <use href={\`\${spritePath}#\${name}\`} />
    </svg>
  )
}
`

  return {
    spriteSvg,
    dtsTypes,
    reactComponent,
    symbolIds,
    rewrittenIdCount,
  }
}

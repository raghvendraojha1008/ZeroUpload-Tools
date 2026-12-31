/**
 * Outlook/Gmail-safe HTML Email Signature generator (nested inline-styled <table>)
 * plus browser-local CSS `<style>`-to-inline style="" flattener with zero watermarks.
 */

export type SignatureTemplate = 'compact' | 'classic' | 'banner'

export interface SignatureProfile {
  fullName: string
  jobTitle: string
  company: string
  email: string
  phone: string
  website: string
  avatarUrl: string
  accentHex: string
  ctaLabel: string
  ctaUrl: string
  disclaimer: string
  template: SignatureTemplate
}

export const EMPTY_SIGNATURE_PROFILE: SignatureProfile = {
  fullName: '',
  jobTitle: '',
  company: '',
  email: '',
  phone: '',
  website: '',
  avatarUrl: '',
  accentHex: '#0f766e',
  ctaLabel: '',
  ctaUrl: '',
  disclaimer: '',
  template: 'compact',
}

export const SAMPLE_SIGNATURE_PROFILE: SignatureProfile = {
  fullName: 'Alex Rivera',
  jobTitle: 'Principal Product Designer',
  company: 'Northstar Systems',
  email: 'alex@northstar.example',
  phone: '+1 (555) 234-8910',
  website: 'https://northstar.example',
  avatarUrl: '',
  accentHex: '#0f766e',
  ctaLabel: 'Book a 15-min Architecture Review →',
  ctaUrl: 'https://northstar.example/book',
  disclaimer: '',
  template: 'compact',
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Allows safe http(s) URLs (and optional mailto:/tel: links), stripping javascript:/data: vectors. */
function safeHref(raw: string, allowContactSchemes = false): string {
  const val = raw.trim()
  if (!val || /[\s\u0000-\u001F]/.test(val)) return ''
  if (/^https?:\/\//i.test(val)) return val
  if (allowContactSchemes && /^(?:mailto:|tel:)/i.test(val)) return val
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(val)) return ''
  return `https://${val}`
}

/**
 * Generates clean Outlook & Gmail compatible table-based HTML signature
 * with zero promotional footers, tracking pixels, or branding watermarks.
 */
export function buildSignatureHtml(p: SignatureProfile): string {
  const accent = /^#[0-9a-fA-F]{3,6}$/.test(p.accentHex.trim()) ? p.accentHex.trim() : '#0f766e'
  const cleanSiteHref = safeHref(p.website, false)
  const cleanAvatarUrl = safeHref(p.avatarUrl, false)
  const cleanCtaUrl = safeHref(p.ctaUrl, true)

  const contactBits: string[] = []
  if (p.email.trim()) {
    contactBits.push(
      `<a href="mailto:${escapeHtml(p.email.trim())}" style="color:#334155;text-decoration:none;">${escapeHtml(p.email.trim())}</a>`,
    )
  }
  if (p.phone.trim()) {
    contactBits.push(`<span style="color:#334155;">${escapeHtml(p.phone.trim())}</span>`)
  }
  if (cleanSiteHref) {
    const label = p.website.trim().replace(/^https?:\/\//i, '')
    contactBits.push(
      `<a href="${escapeHtml(cleanSiteHref)}" style="color:${accent};text-decoration:none;font-weight:600;">${escapeHtml(label)}</a>`,
    )
  }

  const avatarCell = cleanAvatarUrl
    ? `<td valign="top" style="padding-right:14px;"><img src="${escapeHtml(cleanAvatarUrl)}" width="64" height="64" alt="${escapeHtml(p.fullName || 'Avatar')}" style="display:block;border-radius:${p.template === 'compact' ? '50%' : '8px'};border:2px solid ${accent};object-fit:cover;" /></td>`
    : ''

  const borderStyle =
    p.template === 'classic'
      ? `border-top:2px solid ${accent};padding-top:10px;`
      : p.template === 'banner'
        ? `border:1px solid #e2e8f0;border-left:4px solid ${accent};padding:12px 14px;background-color:#f8fafc;`
        : `border-left:3px solid ${accent};padding-left:14px;`

  const ctaRow =
    p.ctaLabel.trim() && cleanCtaUrl
      ? `<tr><td style="padding-top:8px;"><a href="${escapeHtml(cleanCtaUrl)}" style="display:inline-block;background-color:${accent};color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;padding:6px 12px;border-radius:5px;">${escapeHtml(p.ctaLabel.trim())}</a></td></tr>`
      : ''

  const disclaimerRow = p.disclaimer.trim()
    ? `<tr><td colspan="2" style="padding-top:10px;font-size:10px;line-height:1.4;color:#64748b;max-width:460px;">${escapeHtml(p.disclaimer.trim())}</td></tr>`
    : ''

  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#0f172a;border-collapse:collapse;">
  <tr>
    ${avatarCell}
    <td valign="top" style="${borderStyle}">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <tr>
          <td style="font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(p.fullName.trim() || 'Your Name')}</td>
        </tr>
        ${
          p.jobTitle.trim() || p.company.trim()
            ? `<tr><td style="font-size:12px;color:#475569;padding-bottom:6px;">${escapeHtml(p.jobTitle.trim())}${p.jobTitle.trim() && p.company.trim() ? ' &middot; ' : ''}<strong style="color:${accent};">${escapeHtml(p.company.trim())}</strong></td></tr>`
            : ''
        }
        ${
          contactBits.length > 0
            ? `<tr><td style="font-size:12px;color:#334155;">${contactBits.join(' &nbsp;|&nbsp; ')}</td></tr>`
            : ''
        }
        ${ctaRow}
      </table>
    </td>
  </tr>
  ${disclaimerRow}
</table>`
}

interface CssRule {
  selector: string
  declarations: string
  specificity: number
}

function parseStyleRules(css: string): CssRule[] {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules: CssRule[] = []
  const blockRe = /([^{}@]+)\{([^}]*)\}/g
  let m: RegExpExecArray | null
  while ((m = blockRe.exec(cleaned)) !== null) {
    const selectors = m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const decl = m[2]
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/;?$/, ';')
    if (!decl || decl === ';') continue
    for (const sel of selectors) {
      let specificity = 1
      if (sel.startsWith('#')) specificity = 100
      else if (sel.startsWith('.')) specificity = 10
      rules.push({ selector: sel, declarations: decl, specificity })
    }
  }
  return rules.sort((a, b) => a.specificity - b.specificity)
}

/**
 * Inlines `<style>` tag, `.class`, and `#id` CSS declarations onto matching HTML elements
 * for email client compatibility (Outlook, Gmail, Apple Mail) completely offline.
 */
export function inlineEmailCss(rawHtml: string): {
  html: string
  rulesInlined: number
} {
  const collectedCss: string[] = []
  const htmlWithoutStyles = rawHtml.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, cssBody: string) => {
    collectedCss.push(cssBody)
    return ''
  })

  if (collectedCss.length === 0) {
    return { html: rawHtml, rulesInlined: 0 }
  }

  const rules = parseStyleRules(collectedCss.join('\n'))
  let appliedCount = 0

  const tagRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g
  const out = htmlWithoutStyles.replace(tagRe, (fullMatch, tagName: string, rawAttrs: string) => {
    const lowerTag = tagName.toLowerCase()
    const classMatch = /\bclass\s*=\s*["']([^"']*)["']/i.exec(rawAttrs)
    const idMatch = /\bid\s*=\s*["']([^"']*)["']/i.exec(rawAttrs)
    const classes = classMatch ? classMatch[1].split(/\s+/).filter(Boolean) : []
    const elId = idMatch ? idMatch[1].trim() : ''

    const matchedDecls: string[] = []
    for (const rule of rules) {
      const sel = rule.selector
      if (sel === lowerTag) matchedDecls.push(rule.declarations)
      else if (sel.startsWith('.') && classes.includes(sel.slice(1))) matchedDecls.push(rule.declarations)
      else if (sel.startsWith('#') && elId && elId === sel.slice(1)) matchedDecls.push(rule.declarations)
      else if (sel.includes('.') && sel.startsWith(`${lowerTag}.`)) {
        const cls = sel.slice(lowerTag.length + 1)
        if (classes.includes(cls)) matchedDecls.push(rule.declarations)
      }
    }

    if (matchedDecls.length === 0) return fullMatch
    appliedCount += matchedDecls.length
    const mergedCss = matchedDecls.join(' ')

    const existingStyleRe = /\bstyle\s*=\s*["']([^"']*)["']/i
    const existingStyle = existingStyleRe.exec(rawAttrs)
    let nextAttrs = rawAttrs
    if (existingStyle) {
      const prevCss = existingStyle[1].trim().replace(/;?$/, ';')
      nextAttrs = rawAttrs.replace(existingStyleRe, `style="${mergedCss} ${prevCss}"`)
    } else {
      const trimmed = rawAttrs.replace(/\/$/, '')
      const selfClosing = rawAttrs.trim().endsWith('/') ? ' /' : ''
      nextAttrs = `${trimmed} style="${mergedCss}"${selfClosing}`
    }
    return `<${tagName}${nextAttrs}>`
  })

  return { html: out.trim(), rulesInlined: appliedCount }
}

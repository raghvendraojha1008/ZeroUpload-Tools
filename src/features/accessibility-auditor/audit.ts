/**
 * Deterministic WCAG 2.2 AA & EU EAA (EN 301 549) static HTML auditor
 * plus W3C-aligned accessibility statement generator. Zero server uploads.
 */

export type AuditSeverity = 'critical' | 'serious' | 'moderate'

export interface AccessibilityIssue {
  ruleId: string
  wcag: string
  severity: AuditSeverity
  line: number
  title: string
  excerpt: string
  fixHint: string
}

export interface AccessibilityAuditReport {
  issues: AccessibilityIssue[]
  criticalCount: number
  seriousCount: number
  moderateCount: number
  score: number
  hasHtmlLang: boolean
  hasTitle: boolean
  headingSequence: string[]
}

export interface EaaStatementInput {
  organization: string
  websiteUrl: string
  contactEmail: string
  standard: 'EAA (EN 301 549 / WCAG 2.2 AA)' | 'ADA Title II / WCAG 2.1 AA'
  conformance: 'Fully Conformant' | 'Partially Conformant'
  knownLimitations?: string
  dateIso: string
}

function getLineNumber(source: string, index: number): number {
  let line = 1
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++
  }
  return line
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function getAttr(tag: string, attrName: string): string | null {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
  const m = re.exec(tag)
  if (!m) return null
  return m[1] ?? m[2] ?? m[3] ?? ''
}

function hasAttr(tag: string, attrName: string): boolean {
  const re = new RegExp(`\\b${attrName}(?:\\s*=|\\s|>|\\/)`, 'i')
  return re.test(tag)
}

function parseHexColor(val: string): [number, number, number] | null {
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(val.trim())
  if (!m) return null
  const hex =
    m[1].length === 3
      ? m[1]
          .split('')
          .map((c) => c + c)
          .join('')
      : m[1]
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ]
}

function luminance([r, g, b]: [number, number, number]): number {
  const c = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

export function auditAccessibilityHtml(html: string): AccessibilityAuditReport {
  const issues: AccessibilityIssue[] = []
  const lower = html.toLowerCase()
  const isFullDoc = lower.includes('<html') || lower.includes('<!doctype')

  // Track <html lang> and <title>
  const htmlTagMatch = /<html\b[^>]*>/i.exec(html)
  const hasHtmlLang = Boolean(htmlTagMatch && getAttr(htmlTagMatch[0], 'lang')?.trim())
  const hasTitle = /<title\b[^>]*>[\s\S]*?<\/title>/i.test(html)

  if (isFullDoc && !hasHtmlLang) {
    issues.push({
      ruleId: 'html-has-lang',
      wcag: 'WCAG 3.1.1 (A)',
      severity: 'serious',
      line: htmlTagMatch ? getLineNumber(html, htmlTagMatch.index) : 1,
      title: '<html> element is missing a valid lang attribute',
      excerpt: htmlTagMatch?.[0] ?? '<html>',
      fixHint: 'Add lang="en" (or primary ISO language code) on <html> so screen readers select the right voice profile.',
    })
  }
  if (isFullDoc && !hasTitle) {
    issues.push({
      ruleId: 'document-title',
      wcag: 'WCAG 2.4.2 (A)',
      severity: 'serious',
      line: 1,
      title: 'Document is missing a descriptive <title>',
      excerpt: '<head>...</head>',
      fixHint: 'Include a unique, descriptive <title> inside <head>.',
    })
  }

  // Extract explicit <label for="..."> IDs
  const labelForIds = new Set<string>()
  const labelRe = /<label\b([^>]*)>([\s\S]*?)<\/label>/gi
  let lm: RegExpExecArray | null
  while ((lm = labelRe.exec(html)) !== null) {
    const forAttr = getAttr(lm[0], 'for')
    if (forAttr) labelForIds.add(forAttr.trim())
  }

  // Images missing alt
  const imgRe = /<img\b[^>]*>/gi
  let im: RegExpExecArray | null
  while ((im = imgRe.exec(html)) !== null) {
    const tag = im[0]
    if (!hasAttr(tag, 'alt')) {
      issues.push({
        ruleId: 'img-alt',
        wcag: 'WCAG 1.1.1 (A)',
        severity: 'critical',
        line: getLineNumber(html, im.index),
        title: '<img> element is missing an alt attribute',
        excerpt: tag.slice(0, 120),
        fixHint: 'Add meaningful alt="..." text, or alt="" for purely decorative images.',
      })
    }
  }

  // Form inputs without label / aria-label / aria-labelledby
  const fieldRe = /<(input|select|textarea)\b[^>]*>/gi
  let fm: RegExpExecArray | null
  while ((fm = fieldRe.exec(html)) !== null) {
    const tag = fm[0]
    const type = (getAttr(tag, 'type') ?? 'text').toLowerCase()
    if (fm[1].toLowerCase() === 'input' && ['hidden', 'submit', 'button', 'reset'].includes(type)) {
      continue
    }
    const id = getAttr(tag, 'id')?.trim()
    const hasAccessibleName =
      Boolean(getAttr(tag, 'aria-label')?.trim()) ||
      Boolean(getAttr(tag, 'aria-labelledby')?.trim()) ||
      Boolean(getAttr(tag, 'title')?.trim()) ||
      Boolean(id && labelForIds.has(id))

    if (!hasAccessibleName) {
      issues.push({
        ruleId: 'label-missing',
        wcag: 'WCAG 1.3.1 / 4.1.2 (A)',
        severity: 'critical',
        line: getLineNumber(html, fm.index),
        title: `<${fm[1]}> form control lacks a programmatic label`,
        excerpt: tag.slice(0, 120),
        fixHint: 'Associate a visible <label for="id"> or provide a descriptive aria-label.',
      })
    }
  }

  // Empty buttons and links
  const interactiveRe = /<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi
  let bm: RegExpExecArray | null
  while ((bm = interactiveRe.exec(html)) !== null) {
    const tagOpen = `<${bm[1]}${bm[2]}>`
    const innerText = stripTags(bm[3])
    const aria = getAttr(tagOpen, 'aria-label')?.trim() || getAttr(tagOpen, 'title')?.trim()
    const altInChild = /<img\b[^>]*alt=["']([^"']+)["']/i.exec(bm[3])?.[1]?.trim()
    if (!innerText && !aria && !altInChild) {
      issues.push({
        ruleId: bm[1].toLowerCase() === 'button' ? 'button-name' : 'link-name',
        wcag: 'WCAG 4.1.2 / 2.4.4 (A)',
        severity: 'critical',
        line: getLineNumber(html, bm.index),
        title: `<${bm[1]}> has no accessible text label`,
        excerpt: bm[0].slice(0, 120),
        fixHint: `Add visible text inside <${bm[1]}> or an aria-label describing the action/destination.`,
      })
    }
  }

  // Heading hierarchy checks
  const headingRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi
  const headingSequence: string[] = []
  let prevLevel = 0
  let hm: RegExpExecArray | null
  while ((hm = headingRe.exec(html)) !== null) {
    const level = Number(hm[1])
    headingSequence.push(`H${level}`)
    if (prevLevel > 0 && level > prevLevel + 1) {
      issues.push({
        ruleId: 'heading-order',
        wcag: 'WCAG 1.3.1 (Best Practice)',
        severity: 'moderate',
        line: getLineNumber(html, hm.index),
        title: `Skipped heading level (H${prevLevel} -> H${level})`,
        excerpt: hm[0].slice(0, 120),
        fixHint: `Use H${prevLevel + 1} instead of H${level} so screen reader outline navigation remains sequential.`,
      })
    }
    prevLevel = level
  }

  // Non-semantic clickable div/span & positive tabindex
  const clickableNonButtonRe = /<(div|span)\b[^>]*\bonclick\s*=/gi
  let cm: RegExpExecArray | null
  while ((cm = clickableNonButtonRe.exec(html)) !== null) {
    const end = html.indexOf('>', cm.index)
    const fullTag = end > -1 ? html.slice(cm.index, end + 1) : cm[0]
    if (!hasAttr(fullTag, 'role') || !hasAttr(fullTag, 'tabindex')) {
      issues.push({
        ruleId: 'clickable-non-semantic',
        wcag: 'WCAG 2.1.1 / 4.1.2 (A)',
        severity: 'serious',
        line: getLineNumber(html, cm.index),
        title: `Clickable <${cm[1]}> is missing semantic <button> or role/tabindex`,
        excerpt: fullTag.slice(0, 120),
        fixHint: `Replace <${cm[1]} onclick="..."> with a native <button type="button"> for built-in keyboard Enter/Space support.`,
      })
    }
  }

  const tabindexRe = /\btabindex\s*=\s*["']?(\d+)["']?/gi
  let tm: RegExpExecArray | null
  while ((tm = tabindexRe.exec(html)) !== null) {
    if (Number(tm[1]) > 0) {
      issues.push({
        ruleId: 'positive-tabindex',
        wcag: 'WCAG 2.4.3 (A)',
        severity: 'moderate',
        line: getLineNumber(html, tm.index),
        title: `Avoid positive tabindex="${tm[1]}"`,
        excerpt: html.slice(Math.max(0, tm.index - 20), tm.index + 40),
        fixHint: 'Use tabindex="0" or natural DOM order instead of positive tabindex values.',
      })
    }
  }

  // Inline contrast check when both color:#hex and background:#hex appear in style="..."
  const styleRe = /\bstyle\s*=\s*["']([^"']+)["']/gi
  let sm: RegExpExecArray | null
  while ((sm = styleRe.exec(html)) !== null) {
    const styleVal = sm[1]
    const fgMatch = /(?:^|;)\s*color\s*:\s*(#[0-9a-fA-F]{3,6})/i.exec(styleVal)
    const bgMatch = /(?:^|;)\s*background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})/i.exec(styleVal)
    if (fgMatch && bgMatch) {
      const fg = parseHexColor(fgMatch[1])
      const bg = parseHexColor(bgMatch[1])
      if (fg && bg) {
        const l1 = luminance(fg)
        const l2 = luminance(bg)
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
        if (ratio < 4.5) {
          issues.push({
            ruleId: 'inline-color-contrast',
            wcag: 'WCAG 1.4.3 (AA)',
            severity: 'serious',
            line: getLineNumber(html, sm.index),
            title: `Inline contrast ${ratio.toFixed(2)}:1 is below 4.5:1 AA minimum`,
            excerpt: styleVal.slice(0, 120),
            fixHint: `Darken ${fgMatch[1]} or adjust ${bgMatch[1]} until ratio reaches >= 4.5:1.`,
          })
        }
      }
    }
  }

  const criticalCount = issues.filter((i) => i.severity === 'critical').length
  const seriousCount = issues.filter((i) => i.severity === 'serious').length
  const moderateCount = issues.filter((i) => i.severity === 'moderate').length
  const penalty = criticalCount * 18 + seriousCount * 12 + moderateCount * 6
  const score = Math.max(0, 100 - penalty)

  return {
    issues,
    criticalCount,
    seriousCount,
    moderateCount,
    score,
    hasHtmlLang,
    hasTitle,
    headingSequence,
  }
}

export function generateAccessibilityStatement(input: EaaStatementInput): {
  markdown: string
  html: string
} {
  const org = input.organization.trim() || 'Our Organization'
  const url = input.websiteUrl.trim() || 'https://example.com'
  const email = input.contactEmail.trim() || 'accessibility@example.com'
  const limitations =
    input.knownLimitations?.trim() || 'No known conformance exceptions at this publication date.'

  const markdown = [
    `# Accessibility Statement for ${org}`,
    '',
    `${org} is committed to ensuring digital accessibility for people with disabilities. We continually improve user experience for everyone and apply the relevant accessibility standards to ${url}.`,
    '',
    `## Conformance Status`,
    `- **Standard:** ${input.standard}`,
    `- **Status:** ${input.conformance}`,
    `- **Assessment Date:** ${input.dateIso}`,
    '',
    `## Known Limitations & Remediation`,
    limitations,
    '',
    `## Feedback & Enforcement Contact`,
    `If you encounter accessibility barriers on ${url}, please contact us at **${email}**. We aim to respond to accessibility feedback within 5 business days.`,
  ].join('\n')

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const html = [
    `<section aria-labelledby="a11y-statement-title">`,
    `  <h1 id="a11y-statement-title">Accessibility Statement for ${esc(org)}</h1>`,
    `  <p>${esc(org)} is committed to ensuring digital accessibility for people with disabilities on <a href="${esc(url)}">${esc(url)}</a>.</p>`,
    `  <h2>Conformance Status</h2>`,
    `  <ul>`,
    `    <li><strong>Standard:</strong> ${esc(input.standard)}</li>`,
    `    <li><strong>Status:</strong> ${esc(input.conformance)}</li>`,
    `    <li><strong>Updated:</strong> ${esc(input.dateIso)}</li>`,
    `  </ul>`,
    `  <h2>Known Limitations</h2>`,
    `  <p>${esc(limitations)}</p>`,
    `  <h2>Feedback</h2>`,
    `  <p>Report accessibility barriers to <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>`,
    `</section>`,
  ].join('\n')

  return { markdown, html }
}

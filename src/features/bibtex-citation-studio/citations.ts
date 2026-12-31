/**
 * Pure TypeScript BibTeX <-> RIS <-> CSL-JSON <-> Formatted Bibliography converter,
 * duplicate/unescaped-LaTeX linter, and APA 7 / IEEE / MLA 9 / Chicago formatter.
 */

export type CitationStyle = 'apa7' | 'ieee' | 'mla9' | 'chicago' | 'vancouver'

export interface BibEntry {
  type: string // article, inproceedings, book, misc...
  citekey: string
  fields: Record<string, string>
}

export interface BibLintIssue {
  severity: 'error' | 'warn'
  citekey: string
  message: string
}

export const SAMPLE_BIBTEX = `@article{vaswani2017attention,
  title={Attention Is All You Need},
  author={Vaswani, Ashish and Shazeer, Noam and Parmar, Niki},
  journal={Advances in Neural Information Processing Systems},
  volume={30},
  year={2017}
}

@inproceedings{devlin2019bert,
  title={BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding & QA},
  author={Devlin, Jacob and Chang, Ming-Wei and Lee, Kenton},
  booktitle={Proceedings of NAACL-HLT},
  pages={4171--4186},
  year={2019}
}`

function readBalancedBraces(str: string, startIdx: number): { value: string; nextIdx: number } {
  let depth = 0
  let i = startIdx
  let valStart = -1
  while (i < str.length) {
    const ch = str[i]
    if (ch === '{') {
      if (depth === 0) valStart = i + 1
      depth++
    } else if (ch === '}') {
      depth--
      if (depth === 0) {
        return { value: str.slice(valStart, i), nextIdx: i + 1 }
      }
    }
    i++
  }
  return { value: str.slice(valStart), nextIdx: str.length }
}

export function parseBibtex(input: string): BibEntry[] {
  const entries: BibEntry[] = []
  let i = 0
  while (i < input.length) {
    const at = input.indexOf('@', i)
    if (at === -1) break
    const headerMatch = /^@([a-zA-Z]+)\s*\{\s*([^,\s]+)\s*,/.exec(input.slice(at))
    if (!headerMatch) {
      i = at + 1
      continue
    }
    const type = headerMatch[1].toLowerCase()
    const citekey = headerMatch[2].trim()
    const bodyStart = at + headerMatch[0].length

    // Find closing brace matching entry open `{`
    let depth = 1
    let p = bodyStart
    while (p < input.length && depth > 0) {
      if (input[p] === '{') depth++
      else if (input[p] === '}') depth--
      p++
    }
    const body = input.slice(bodyStart, Math.max(bodyStart, p - 1))
    i = p

    if (type === 'comment' || type === 'preamble' || type === 'string') continue

    const fields: Record<string, string> = {}
    let k = 0
    while (k < body.length) {
      while (k < body.length && /[\s,]/.test(body[k])) k++
      if (k >= body.length) break
      const eq = body.indexOf('=', k)
      if (eq === -1) break
      const key = body.slice(k, eq).trim().toLowerCase()
      k = eq + 1
      while (k < body.length && /\s/.test(body[k])) k++
      if (k >= body.length) break

      let rawVal = ''
      if (body[k] === '{') {
        const res = readBalancedBraces(body, k)
        rawVal = res.value
        k = res.nextIdx
      } else if (body[k] === '"') {
        k++
        const endQ = body.indexOf('"', k)
        if (endQ === -1) {
          rawVal = body.slice(k)
          k = body.length
        } else {
          rawVal = body.slice(k, endQ)
          k = endQ + 1
        }
      } else {
        const endComma = body.indexOf(',', k)
        rawVal = endComma === -1 ? body.slice(k) : body.slice(k, endComma)
        k = endComma === -1 ? body.length : endComma + 1
      }
      if (key) fields[key] = rawVal.replace(/\s+/g, ' ').trim()
    }
    entries.push({ type, citekey, fields })
  }
  return entries
}

export function parseRis(input: string): BibEntry[] {
  const entries: BibEntry[] = []
  let current: BibEntry | null = null
  const authors: string[] = []

  const flush = () => {
    if (!current) return
    if (authors.length > 0) current.fields.author = authors.join(' and ')
    if (!current.citekey) {
      const firstAuthor = (authors[0] ?? 'ref').split(',')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'ref'
      const year = (current.fields.year ?? 'nd').replace(/[^0-9]/g, '') || 'nd'
      const titleWord = (current.fields.title ?? 'work').split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '')
      current.citekey = `${firstAuthor}${year}${titleWord}`
    }
    entries.push(current)
    authors.length = 0
    current = null
  }

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const tagMatch = /^([A-Z0-9]{2})\s*-\s*(.*)$/.exec(line)
    if (!tagMatch) continue
    const [, tag, val] = tagMatch
    if (tag === 'TY') {
      flush()
      const bibType =
        val === 'CONF' ? 'inproceedings' : val === 'BOOK' ? 'book' : val === 'JOUR' ? 'article' : 'misc'
      current = { type: bibType, citekey: '', fields: {} }
    } else if (tag === 'ER') {
      flush()
    } else if (current) {
      if (tag === 'AU' || tag === 'A1') authors.push(val.trim())
      else if (tag === 'TI' || tag === 'T1') current.fields.title = val.trim()
      else if (tag === 'JO' || tag === 'JF' || tag === 'T2') {
        if (current.type === 'inproceedings') current.fields.booktitle = val.trim()
        else current.fields.journal = val.trim()
      } else if (tag === 'PY' || tag === 'Y1') current.fields.year = val.trim().slice(0, 4)
      else if (tag === 'VL') current.fields.volume = val.trim()
      else if (tag === 'IS') current.fields.number = val.trim()
      else if (tag === 'SP') current.fields.pages = val.trim()
      else if (tag === 'EP' && current.fields.pages) current.fields.pages = `${current.fields.pages}--${val.trim()}`
      else if (tag === 'DO') current.fields.doi = val.trim()
      else if (tag === 'UR') current.fields.url = val.trim()
      else if (tag === 'PB') current.fields.publisher = val.trim()
    }
  }
  flush()
  return entries
}

export function serializeBibtex(entries: BibEntry[], escapeLatex = false): string {
  const esc = (v: string) =>
    escapeLatex
      ? v.replace(/(?<!\\)([&%_])/g, '\\$1')
      : v
  return entries
    .map((e) => {
      const fLines = Object.entries(e.fields).map(([k, v]) => `  ${k}={${esc(v)}}`)
      return `@${e.type}{${e.citekey},\n${fLines.join(',\n')}\n}`
    })
    .join('\n\n')
}

export function serializeRis(entries: BibEntry[]): string {
  return entries
    .map((e) => {
      const ty = e.type === 'inproceedings' ? 'CONF' : e.type === 'book' ? 'BOOK' : 'JOUR'
      const lines = [`TY  - ${ty}`]
      if (e.fields.title) lines.push(`TI  - ${e.fields.title}`)
      if (e.fields.author) {
        e.fields.author
          .split(/\s+and\s+/i)
          .map((a) => a.trim())
          .filter(Boolean)
          .forEach((a) => lines.push(`AU  - ${a}`))
      }
      if (e.fields.journal) lines.push(`JO  - ${e.fields.journal}`)
      if (e.fields.booktitle) lines.push(`T2  - ${e.fields.booktitle}`)
      if (e.fields.year) lines.push(`PY  - ${e.fields.year}`)
      if (e.fields.volume) lines.push(`VL  - ${e.fields.volume}`)
      if (e.fields.pages) {
        const [sp, ep] = e.fields.pages.split(/--|-/)
        if (sp) lines.push(`SP  - ${sp.trim()}`)
        if (ep) lines.push(`EP  - ${ep.trim()}`)
      }
      if (e.fields.doi) lines.push(`DO  - ${e.fields.doi}`)
      if (e.fields.url) lines.push(`UR  - ${e.fields.url}`)
      lines.push('ER  - ')
      return lines.join('\n')
    })
    .join('\n\n')
}

export function serializeCslJson(entries: BibEntry[]): string {
  const csl = entries.map((e) => ({
    id: e.citekey,
    type: e.type === 'inproceedings' ? 'paper-conference' : e.type === 'book' ? 'book' : 'article-journal',
    title: e.fields.title ?? '',
    author: (e.fields.author ?? '')
      .split(/\s+and\s+/i)
      .filter(Boolean)
      .map((name) => {
        if (name.includes(',')) {
          const [family, given] = name.split(',').map((s) => s.trim())
          return { family, given }
        }
        const parts = name.trim().split(/\s+/)
        return { family: parts[parts.length - 1] ?? '', given: parts.slice(0, -1).join(' ') }
      }),
    issued: e.fields.year ? { 'date-parts': [[Number(e.fields.year) || e.fields.year]] } : undefined,
    'container-title': e.fields.journal || e.fields.booktitle || undefined,
    volume: e.fields.volume || undefined,
    page: e.fields.pages?.replace('--', '-') || undefined,
    DOI: e.fields.doi || undefined,
  }))
  return JSON.stringify(csl, null, 2)
}

export function lintBibEntries(entries: BibEntry[]): BibLintIssue[] {
  const issues: BibLintIssue[] = []
  const seenKeys = new Set<string>()
  for (const e of entries) {
    if (seenKeys.has(e.citekey)) {
      issues.push({
        severity: 'error',
        citekey: e.citekey,
        message: `Duplicate citekey "${e.citekey}" will cause BibTeX compilation errors.`,
      })
    }
    seenKeys.add(e.citekey)
    if (!e.fields.title) {
      issues.push({ severity: 'error', citekey: e.citekey, message: 'Missing `title` field.' })
    }
    if (!e.fields.author) {
      issues.push({ severity: 'warn', citekey: e.citekey, message: 'Missing `author` field.' })
    }
    if (!e.fields.year) {
      issues.push({ severity: 'warn', citekey: e.citekey, message: 'Missing publication `year`.' })
    }
    for (const [k, val] of Object.entries(e.fields)) {
      if (/(?<!\\)[&%_]/.test(val) && k !== 'url' && k !== 'doi') {
        issues.push({
          severity: 'warn',
          citekey: e.citekey,
          message: `Unescaped LaTeX special character (&, %, _) in \`${k}\` (enable Auto-Escape LaTeX to fix).`,
        })
      }
    }
  }
  return issues
}

function formatAuthorList(rawAuthor: string): string {
  const parts = rawAuthor.split(/\s+and\s+/i).map((s) => s.trim()).filter(Boolean)
  if (parts.length === 0) return 'Anonymous'
  if (parts.length === 1) return parts[0]
  if (parts.length === 2) return `${parts[0]} & ${parts[1]}`
  return `${parts.slice(0, -1).join(', ')}, & ${parts[parts.length - 1]}`
}

export function formatBibliography(entries: BibEntry[], style: CitationStyle): string {
  return entries
    .map((e, idx) => {
      const authors = formatAuthorList(e.fields.author ?? 'Unknown')
      const title = (e.fields.title ?? 'Untitled').replace(/[{}]/g, '')
      const venue = e.fields.journal || e.fields.booktitle || e.fields.publisher || ''
      const year = e.fields.year || 'n.d.'
      const vol = e.fields.volume ? `, vol. ${e.fields.volume}` : ''
      const pages = e.fields.pages ? `, pp. ${e.fields.pages.replace('--', '–')}` : ''
      const doi = e.fields.doi ? ` https://doi.org/${e.fields.doi}` : ''

      if (style === 'ieee') {
        return `[${idx + 1}] ${authors.replace(' & ', ', ')}, "${title},"${venue ? ` ${venue}` : ''}${vol}${pages}, ${year}.${doi}`
      }
      if (style === 'mla9') {
        return `${authors}. "${title}." ${venue ? `${venue}, ` : ''}${year}${pages}.`
      }
      if (style === 'chicago') {
        return `${authors}. ${year}. "${title}." ${venue}${vol ? ` ${e.fields.volume}` : ''}${pages ? `: ${e.fields.pages.replace('--', '–')}` : ''}.`
      }
      if (style === 'vancouver') {
        return `${idx + 1}. ${authors.replace(' & ', ', ')}. ${title}. ${venue}. ${year}${vol}${pages ? `;:${e.fields.pages.replace('--', '-')}` : ''}.`
      }
      // apa7
      return `${authors} (${year}). ${title}.${venue ? ` ${venue}${vol ? `, ${e.fields.volume}` : ''}${pages ? `, ${e.fields.pages.replace('--', '–')}` : ''}.` : ''}${doi}`
    })
    .join('\n\n')
}

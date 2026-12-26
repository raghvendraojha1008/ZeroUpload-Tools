import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { sanitizeWinAnsi } from '../../lib/pdfText.mjs'

export interface ExperienceItem {
  id: string
  role: string
  company: string
  location: string
  dates: string
  bullets: string[]
}

export interface EducationItem {
  id: string
  degree: string
  school: string
  dates: string
  details?: string
}

export interface ProjectItem {
  id: string
  name: string
  tech: string
  link?: string
  bullets: string[]
}

export interface ResumeDraft {
  fullName: string
  headline: string
  email: string
  phone: string
  location: string
  links: string
  summary: string
  skills: string
  experience: ExperienceItem[]
  education: EducationItem[]
  projects: ProjectItem[]
}

export interface ResumeLayoutOptions {
  pageSize: 'letter' | 'a4'
  fontFamily: 'sans' | 'serif'
  baseFontSize: number
  marginPt: number
  accentHex: string
  sectionOrder: Array<'summary' | 'skills' | 'experience' | 'projects' | 'education'>
}

export const DEFAULT_LAYOUT_OPTIONS: ResumeLayoutOptions = {
  pageSize: 'letter',
  fontFamily: 'sans',
  baseFontSize: 10,
  marginPt: 44,
  accentHex: '#0f172a',
  sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education'],
}

export const EMPTY_RESUME_DRAFT: ResumeDraft = {
  fullName: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  links: '',
  summary: '',
  skills: '',
  experience: [],
  education: [],
  projects: [],
}

export const SAMPLE_RESUME_DRAFT: ResumeDraft = {
  fullName: 'Alex Rivera',
  headline: 'Senior Frontend & Platform Engineer',
  email: 'alex.rivera@example.com',
  phone: '+1 (555) 234-8910',
  location: 'Austin, TX (Remote)',
  links: 'github.com/arivera · linkedin.com/in/arivera',
  summary:
    'Frontend engineer with 7+ years shipping fast React and TypeScript applications, design systems, and edge-cached web tooling for 2M+ monthly active users.',
  skills:
    'Languages: TypeScript, JavaScript (ES2024), SQL, Python\nFrameworks & UI: React 19, Next.js, Vite, Tailwind CSS, Accessibility (WCAG 2.2)\nInfra & Testing: Cloudflare Workers, Node.js, Playwright, CI/CD',
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Frontend Engineer',
      company: 'Northstar Telemetry',
      location: 'Remote',
      dates: '2023 – Present',
      bullets: [
        'Architected a Vite and React 19 workspace that cut median LCP from 2.8s to 0.9s across 1.4M monthly sessions.',
        'Built zero-upload client-side CSV and Parquet inspectors supporting 250k+ rows at 60fps via virtualized grids.',
        'Standardized WCAG 2.2 AA contrast tokens and keyboard navigation across 42 shared UI components.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Software Engineer',
      company: 'HarborPay Systems',
      location: 'Austin, TX',
      dates: '2020 – 2023',
      bullets: [
        'Migrated legacy billing workflows to strict TypeScript schemas, eliminating 38% of checkout validation bugs.',
        'Shipped Playwright end-to-end suites reducing regression triage time by 6 hours per sprint.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'OpenTableParser',
      tech: 'TypeScript, pdf-lib, Web Workers',
      link: 'github.com/arivera/opentableparser',
      bullets: [
        'Created an open-source coordinate heuristic to extract multi-column financial PDF tables in the browser.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'University of Texas at Austin',
      dates: '2016 – 2020',
      details: 'GPA: 3.8 / 4.0',
    },
  ],
}

function hexToPdfRgb(hex: string) {
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return rgb(0.06, 0.09, 0.16)
  return rgb(
    parseInt(full.slice(0, 2), 16) / 255,
    parseInt(full.slice(2, 4), 16) / 255,
    parseInt(full.slice(4, 6), 16) / 255,
  )
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text).trim()
  if (!safe) return []
  const words = safe.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

export interface AtsCheckResult {
  score: number
  checks: Array<{ label: string; ok: boolean; hint: string }>
}

export function checkResumeAtsReadiness(draft: ResumeDraft): AtsCheckResult {
  const totalBullets =
    draft.experience.reduce((acc, item) => acc + item.bullets.filter((b) => b.trim()).length, 0) +
    draft.projects.reduce((acc, item) => acc + item.bullets.filter((b) => b.trim()).length, 0)
  const metricBullets = [
    ...draft.experience.flatMap((e) => e.bullets),
    ...draft.projects.flatMap((p) => p.bullets),
  ].filter((b) => /\d+%|\$\d+|\d+[kmb+]/i.test(b)).length

  const checks = [
    {
      label: 'Contact details present',
      ok: Boolean(draft.fullName.trim() && (draft.email.trim() || draft.phone.trim())),
      hint: 'Include your full name and email/phone so ATS parsers attach your contact record.',
    },
    {
      label: 'Quantified experience bullets',
      ok: metricBullets >= 2,
      hint: 'Include %, $, time, or user scale numbers in at least 2 achievement bullets.',
    },
    {
      label: 'Core skills block included',
      ok: draft.skills.trim().length >= 10,
      hint: 'Plain-text grouped skills maximize exact keyword extraction.',
    },
    {
      label: 'At least 1 experience or project entry',
      ok: totalBullets >= 1,
      hint: 'Add role titles, dates, and crisp single-column achievement bullets.',
    },
  ]

  const passed = checks.filter((c) => c.ok).length
  return {
    score: Math.round((passed / checks.length) * 100),
    checks,
  }
}

export function buildAtsResumePlainText(draft: ResumeDraft): string {
  const lines: string[] = []
  if (draft.fullName) lines.push(draft.fullName.trim())
  if (draft.headline) lines.push(draft.headline.trim())
  const contact = [draft.email, draft.phone, draft.location, draft.links]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' | ')
  if (contact) lines.push(contact)
  if (draft.summary.trim()) lines.push('', 'SUMMARY', draft.summary.trim())
  if (draft.skills.trim()) lines.push('', 'SKILLS', draft.skills.trim())
  if (draft.experience.length > 0) {
    lines.push('', 'EXPERIENCE')
    for (const exp of draft.experience) {
      lines.push(`${exp.role} — ${exp.company} (${exp.dates})${exp.location ? ` · ${exp.location}` : ''}`)
      for (const b of exp.bullets) {
        if (b.trim()) lines.push(`- ${b.trim()}`)
      }
    }
  }
  if (draft.projects.length > 0) {
    lines.push('', 'PROJECTS')
    for (const proj of draft.projects) {
      lines.push(`${proj.name}${proj.tech ? ` (${proj.tech})` : ''}`)
      for (const b of proj.bullets) {
        if (b.trim()) lines.push(`- ${b.trim()}`)
      }
    }
  }
  if (draft.education.length > 0) {
    lines.push('', 'EDUCATION')
    for (const edu of draft.education) {
      lines.push(`${edu.degree} — ${edu.school} (${edu.dates})${edu.details ? ` · ${edu.details}` : ''}`)
    }
  }
  return lines.join('\n')
}

/**
 * Generates an ATS-safe single-column vector PDF with selectable embedded text
 * and zero watermarks or rasterization.
 */
export async function buildAtsResumePdf(
  draft: ResumeDraft,
  opts: ResumeLayoutOptions = DEFAULT_LAYOUT_OPTIONS,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const regular = await doc.embedFont(
    opts.fontFamily === 'serif' ? StandardFonts.TimesRoman : StandardFonts.Helvetica,
  )
  const bold = await doc.embedFont(
    opts.fontFamily === 'serif' ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold,
  )

  const pageDims: [number, number] = opts.pageSize === 'a4' ? [595.28, 841.89] : [612, 792]
  const margin = Math.max(28, Math.min(64, opts.marginPt))
  const contentWidth = pageDims[0] - margin * 2
  const accent = hexToPdfRgb(opts.accentHex)
  const ink = rgb(0.11, 0.14, 0.2)
  const muted = rgb(0.36, 0.41, 0.48)
  const baseSize = Math.max(9, Math.min(11.5, opts.baseFontSize))
  const lineH = baseSize * 1.38

  let page: PDFPage = doc.addPage(pageDims)
  let y = pageDims[1] - margin

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = doc.addPage(pageDims)
      y = pageDims[1] - margin
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(lineH * 2.2)
    y -= 8
    page.drawText(title.toUpperCase(), {
      x: margin,
      y,
      size: baseSize + 0.5,
      font: bold,
      color: accent,
    })
    y -= 5
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageDims[0] - margin, y },
      thickness: 0.75,
      color: accent,
    })
    y -= lineH
  }

  // Header
  if (draft.fullName.trim()) {
    page.drawText(sanitizeWinAnsi(draft.fullName.trim()), {
      x: margin,
      y,
      size: baseSize + 9,
      font: bold,
      color: accent,
    })
    y -= baseSize + 13
  }
  if (draft.headline.trim()) {
    page.drawText(sanitizeWinAnsi(draft.headline.trim()), {
      x: margin,
      y,
      size: baseSize + 1.5,
      font: bold,
      color: muted,
    })
    y -= lineH + 2
  }
  const contactLine = [draft.email, draft.phone, draft.location, draft.links]
    .map((v) => v.trim())
    .filter(Boolean)
    .join('  |  ')
  if (contactLine) {
    for (const line of wrapText(contactLine, regular, baseSize - 0.5, contentWidth)) {
      ensureSpace(lineH)
      page.drawText(line, { x: margin, y, size: baseSize - 0.5, font: regular, color: muted })
      y -= lineH * 0.92
    }
  }

  for (const section of opts.sectionOrder) {
    if (section === 'summary' && draft.summary.trim()) {
      drawSectionHeading('Professional Summary')
      for (const line of wrapText(draft.summary, regular, baseSize, contentWidth)) {
        ensureSpace(lineH)
        page.drawText(line, { x: margin, y, size: baseSize, font: regular, color: ink })
        y -= lineH
      }
    }

    if (section === 'skills' && draft.skills.trim()) {
      drawSectionHeading('Technical Skills')
      for (const rawLine of draft.skills.split('\n')) {
        if (!rawLine.trim()) continue
        for (const wrapped of wrapText(rawLine, regular, baseSize, contentWidth)) {
          ensureSpace(lineH)
          page.drawText(wrapped, { x: margin, y, size: baseSize, font: regular, color: ink })
          y -= lineH
        }
      }
    }

    if (section === 'experience' && draft.experience.length > 0) {
      drawSectionHeading('Experience')
      for (const exp of draft.experience) {
        if (!exp.role.trim() && !exp.company.trim()) continue
        ensureSpace(lineH * 2.5)
        const leftTitle = sanitizeWinAnsi(
          [exp.role.trim(), exp.company.trim()].filter(Boolean).join(' — '),
        )
        const rightMeta = sanitizeWinAnsi(
          [exp.location.trim(), exp.dates.trim()].filter(Boolean).join(' | '),
        )
        page.drawText(leftTitle, { x: margin, y, size: baseSize + 0.5, font: bold, color: ink })
        if (rightMeta) {
          const rw = regular.widthOfTextAtSize(rightMeta, baseSize - 0.5)
          page.drawText(rightMeta, {
            x: pageDims[0] - margin - rw,
            y,
            size: baseSize - 0.5,
            font: regular,
            color: muted,
          })
        }
        y -= lineH
        for (const b of exp.bullets) {
          const wrapped = wrapText(b, regular, baseSize, contentWidth - 14)
          wrapped.forEach((line, idx) => {
            ensureSpace(lineH)
            if (idx === 0) {
              page.drawText('\u2022', { x: margin + 3, y, size: baseSize, font: bold, color: accent })
            }
            page.drawText(line, { x: margin + 14, y, size: baseSize, font: regular, color: ink })
            y -= lineH
          })
        }
        y -= 4
      }
    }

    if (section === 'projects' && draft.projects.length > 0) {
      drawSectionHeading('Projects')
      for (const proj of draft.projects) {
        if (!proj.name.trim()) continue
        ensureSpace(lineH * 2)
        const title = sanitizeWinAnsi(
          proj.tech.trim() ? `${proj.name.trim()} (${proj.tech.trim()})` : proj.name.trim(),
        )
        page.drawText(title, { x: margin, y, size: baseSize + 0.5, font: bold, color: ink })
        if (proj.link?.trim()) {
          const linkText = sanitizeWinAnsi(proj.link.trim())
          const lw = regular.widthOfTextAtSize(linkText, baseSize - 0.5)
          page.drawText(linkText, {
            x: pageDims[0] - margin - lw,
            y,
            size: baseSize - 0.5,
            font: regular,
            color: muted,
          })
        }
        y -= lineH
        for (const b of proj.bullets) {
          const wrapped = wrapText(b, regular, baseSize, contentWidth - 14)
          wrapped.forEach((line, idx) => {
            ensureSpace(lineH)
            if (idx === 0) {
              page.drawText('\u2022', { x: margin + 3, y, size: baseSize, font: bold, color: accent })
            }
            page.drawText(line, { x: margin + 14, y, size: baseSize, font: regular, color: ink })
            y -= lineH
          })
        }
        y -= 3
      }
    }

    if (section === 'education' && draft.education.length > 0) {
      drawSectionHeading('Education')
      for (const edu of draft.education) {
        if (!edu.degree.trim() && !edu.school.trim()) continue
        ensureSpace(lineH * 1.5)
        const left = sanitizeWinAnsi([edu.degree.trim(), edu.school.trim()].filter(Boolean).join(' — '))
        const right = sanitizeWinAnsi([edu.details?.trim(), edu.dates.trim()].filter(Boolean).join(' | '))
        page.drawText(left, { x: margin, y, size: baseSize + 0.2, font: bold, color: ink })
        if (right) {
          const rw = regular.widthOfTextAtSize(right, baseSize - 0.5)
          page.drawText(right, {
            x: pageDims[0] - margin - rw,
            y,
            size: baseSize - 0.5,
            font: regular,
            color: muted,
          })
        }
        y -= lineH
      }
    }
  }

  return doc.save()
}

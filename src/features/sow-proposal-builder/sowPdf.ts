import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { sanitizeWinAnsi } from '../../lib/pdfText.mjs'

export type SowDocumentKind = 'sow' | 'change-order'

export interface SowMilestone {
  id: string
  title: string
  deliverables: string
  dueDate: string
  amount: number
}

export interface SowDraft {
  kind: SowDocumentKind
  docNumber: string
  dateIso: string
  currency: 'USD' | 'EUR' | 'GBP' | 'INR'
  providerName: string
  providerEmail: string
  clientName: string
  clientCompany: string
  projectTitle: string
  summary: string
  milestones: SowMilestone[]
  outOfScope: string
  revisionLimit: number
  paymentTerms: string
  lateFeePct: number
  ipTransferOnFinalPayment: boolean
}

export const EMPTY_SOW_DRAFT: SowDraft = {
  kind: 'sow',
  docNumber: 'SOW-2026-01',
  dateIso: '2026-12-26',
  currency: 'USD',
  providerName: '',
  providerEmail: '',
  clientName: '',
  clientCompany: '',
  projectTitle: '',
  summary: '',
  milestones: [],
  outOfScope: '',
  revisionLimit: 2,
  paymentTerms: '50% upfront deposit, 50% on final milestone sign-off (Net 14)',
  lateFeePct: 1.5,
  ipTransferOnFinalPayment: true,
}

export const SAMPLE_SOW_DRAFT: SowDraft = {
  kind: 'sow',
  docNumber: 'SOW-2026-04',
  dateIso: '2026-12-26',
  currency: 'USD',
  providerName: 'Alex Rivera Studio LLC',
  providerEmail: 'billing@alexrivera.dev',
  clientName: 'Maya Chen',
  clientCompany: 'HarborGrid Technologies Inc.',
  projectTitle: 'Customer Portal & Billing Dashboard Redesign',
  summary:
    'Design and build a responsive React + TypeScript billing dashboard integrating Stripe invoices, usage charts, and role-based access settings.',
  milestones: [
    {
      id: 'm1',
      title: 'Architecture & Wireframes',
      deliverables: 'Component architecture spec, responsive wireframes, token theme',
      dueDate: '2027-01-12',
      amount: 2400,
    },
    {
      id: 'm2',
      title: 'Interactive Dashboard Implementation',
      deliverables: 'Production React UI, invoice PDF view, WCAG 2.2 AA audit pass',
      dueDate: '2027-01-29',
      amount: 4200,
    },
    {
      id: 'm3',
      title: 'QA, Handover & Documentation',
      deliverables: 'Playwright test coverage, deployment playbook, team walkthrough',
      dueDate: '2027-02-05',
      amount: 1400,
    },
  ],
  outOfScope:
    'Backend database migrations, legacy ERP webhooks, native iOS/Android apps, and ongoing post-launch hosting retainer.',
  revisionLimit: 2,
  paymentTerms: '40% kickoff deposit, 40% upon Milestone 2 delivery, 20% on final handover (Net 14)',
  lateFeePct: 1.5,
  ipTransferOnFinalPayment: true,
}

export function formatMoney(amount: number, currency: SowDraft['currency']): string {
  const prefix =
    currency === 'USD'
      ? '$'
      : currency === 'EUR'
        ? 'EUR '
        : currency === 'GBP'
          ? 'GBP '
          : 'INR '
  return `${prefix}${Number.isFinite(amount) ? amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}`
}

export function calculateSowTotal(draft: SowDraft): number {
  return draft.milestones.reduce((sum, m) => sum + (Number.isFinite(m.amount) ? m.amount : 0), 0)
}

function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text).trim()
  if (!safe) return []
  const words = safe.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const w of words) {
    const next = current ? `${current} ${w}` : w
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next
    } else {
      if (current) lines.push(current)
      current = w
    }
  }
  if (current) lines.push(current)
  return lines
}

export function buildSowMarkdown(draft: SowDraft): string {
  const heading =
    draft.kind === 'change-order' ? 'CHANGE ORDER ADDENDUM' : 'STATEMENT OF WORK & PROPOSAL'
  const total = calculateSowTotal(draft)
  const lines = [
    `# ${heading}: ${draft.projectTitle || 'Untitled Project'}`,
    `- **Document #:** ${draft.docNumber}`,
    `- **Date:** ${draft.dateIso}`,
    `- **Prepared By:** ${draft.providerName || 'Provider'} (${draft.providerEmail || '—'})`,
    `- **Prepared For:** ${draft.clientName || 'Client'}${draft.clientCompany ? ` — ${draft.clientCompany}` : ''}`,
    '',
    '## 1. Project Summary',
    draft.summary || '—',
    '',
    '## 2. Milestones & Pricing',
    '| Milestone | Deliverables | Target Date | Fee |',
    '|---|---|---|---|',
    ...draft.milestones.map(
      (m) => `| ${m.title || 'Milestone'} | ${m.deliverables || '—'} | ${m.dueDate || 'TBD'} | ${formatMoney(m.amount, draft.currency)} |`,
    ),
    `| **Total** | | | **${formatMoney(total, draft.currency)}** |`,
    '',
    '## 3. Explicit Out-of-Scope Exclusions',
    draft.outOfScope || 'Any features not explicitly listed in Section 2 require a written Change Order.',
    '',
    '## 4. Terms, Revisions & IP Ownership',
    `- **Included Revisions:** Up to ${draft.revisionLimit} consolidated round(s) per milestone.`,
    `- **Payment Terms:** ${draft.paymentTerms}. Late balances accrue ${draft.lateFeePct}% monthly.`,
    `- **IP Assignment:** ${
      draft.ipTransferOnFinalPayment
        ? 'Full intellectual property rights transfer to Client strictly upon receipt of 100% final payment.'
        : 'Standard usage license granted per master agreement.'
    }`,
  ]
  return lines.join('\n')
}

/** Renders a clean, watermark-free vector SOW or Change Order PDF via pdf-lib. */
export async function buildSowPdf(draft: SowDraft): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const regular = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)

  const pageDims: [number, number] = [612, 792]
  const margin = 48
  const maxWidth = pageDims[0] - margin * 2
  const accent = rgb(0.06, 0.37, 0.35)
  const ink = rgb(0.11, 0.14, 0.19)
  const muted = rgb(0.4, 0.45, 0.52)

  let page: PDFPage = doc.addPage(pageDims)
  let y = pageDims[1] - margin

  const ensureSpace = (needed: number) => {
    if (y - needed < margin + 20) {
      page = doc.addPage(pageDims)
      y = pageDims[1] - margin
    }
  }

  const drawSectionTitle = (title: string) => {
    ensureSpace(34)
    y -= 8
    page.drawText(title.toUpperCase(), { x: margin, y, size: 10, font: bold, color: accent })
    y -= 5
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageDims[0] - margin, y },
      thickness: 0.75,
      color: rgb(0.84, 0.87, 0.91),
    })
    y -= 15
  }

  const badgeTitle =
    draft.kind === 'change-order' ? 'CHANGE ORDER ADDENDUM' : 'STATEMENT OF WORK & PROPOSAL'
  page.drawText(badgeTitle, { x: margin, y, size: 9, font: bold, color: accent })
  const docNumSafe = sanitizeWinAnsi(draft.docNumber || 'SOW-01')
  const numWidth = bold.widthOfTextAtSize(docNumSafe, 9)
  page.drawText(docNumSafe, { x: pageDims[0] - margin - numWidth, y, size: 9, font: bold, color: muted })
  y -= 20

  for (const line of wrapLines(draft.projectTitle || 'Client Project Scope', bold, 17, maxWidth)) {
    page.drawText(line, { x: margin, y, size: 17, font: bold, color: ink })
    y -= 22
  }

  const partyLine = sanitizeWinAnsi(
    `Prepared by: ${draft.providerName || 'Provider'}${draft.providerEmail ? ` (${draft.providerEmail})` : ''}   |   Client: ${draft.clientName || 'Client'}${draft.clientCompany ? ` · ${draft.clientCompany}` : ''}   |   Date: ${draft.dateIso}`,
  )
  for (const line of wrapLines(partyLine, regular, 9, maxWidth)) {
    page.drawText(line, { x: margin, y, size: 9, font: regular, color: muted })
    y -= 13
  }
  y -= 4

  if (draft.summary.trim()) {
    drawSectionTitle('1. Project Overview')
    for (const line of wrapLines(draft.summary, regular, 10, maxWidth)) {
      ensureSpace(16)
      page.drawText(line, { x: margin, y, size: 10, font: regular, color: ink })
      y -= 14.5
    }
  }

  drawSectionTitle('2. Milestones, Deliverables & Schedule')
  for (const m of draft.milestones) {
    ensureSpace(40)
    const header = sanitizeWinAnsi(`${m.title || 'Milestone'}${m.dueDate ? `  (Due ${m.dueDate})` : ''}`)
    const price = sanitizeWinAnsi(formatMoney(m.amount, draft.currency))
    const pw = bold.widthOfTextAtSize(price, 10)
    page.drawText(header, { x: margin, y, size: 10, font: bold, color: ink })
    page.drawText(price, { x: pageDims[0] - margin - pw, y, size: 10, font: bold, color: accent })
    y -= 14
    for (const line of wrapLines(m.deliverables || '—', regular, 9.5, maxWidth - 12)) {
      ensureSpace(14)
      page.drawText(line, { x: margin + 10, y, size: 9.5, font: regular, color: muted })
      y -= 13
    }
    y -= 4
  }

  ensureSpace(26)
  page.drawRectangle({
    x: margin,
    y: y - 5,
    width: maxWidth,
    height: 22,
    color: rgb(0.95, 0.96, 0.98),
  })
  const totalLabel = 'Total Fixed Project Investment'
  const totalVal = sanitizeWinAnsi(formatMoney(calculateSowTotal(draft), draft.currency))
  const tw = bold.widthOfTextAtSize(totalVal, 10.5)
  page.drawText(totalLabel, { x: margin + 8, y: y + 2, size: 10, font: bold, color: ink })
  page.drawText(totalVal, { x: pageDims[0] - margin - tw - 8, y: y + 2, size: 10.5, font: bold, color: accent })
  y -= 26

  drawSectionTitle('3. Explicit Out-of-Scope Exclusions')
  const oosText =
    draft.outOfScope.trim() ||
    'Work not itemized in Section 2 is excluded and requires a separate written Change Order.'
  for (const line of wrapLines(oosText, regular, 9.5, maxWidth)) {
    ensureSpace(14)
    page.drawText(line, { x: margin, y, size: 9.5, font: regular, color: ink })
    y -= 13.5
  }

  drawSectionTitle('4. Revisions, Payment & Intellectual Property Terms')
  const terms = [
    `Revisions: Up to ${draft.revisionLimit} consolidated revision cycle(s) included per milestone; additional cycles billed hourly or via Change Order.`,
    `Payment Schedule: ${draft.paymentTerms}. Balances overdue >14 days carry a ${draft.lateFeePct}% monthly fee.`,
    draft.ipTransferOnFinalPayment
      ? 'IP Transfer: All custom deliverables assign exclusively to Client only upon receipt of full final payment.'
      : 'IP Ownership: Deliverables licensed under standard master agreement terms.',
  ]
  for (const item of terms) {
    for (const line of wrapLines(`• ${item}`, regular, 9.5, maxWidth)) {
      ensureSpace(14)
      page.drawText(line, { x: margin, y, size: 9.5, font: regular, color: ink })
      y -= 13.5
    }
    y -= 2
  }

  ensureSpace(64)
  y -= 18
  page.drawLine({ start: { x: margin, y }, end: { x: margin + 210, y }, thickness: 0.7, color: muted })
  page.drawLine({
    start: { x: pageDims[0] - margin - 210, y },
    end: { x: pageDims[0] - margin, y },
    thickness: 0.7,
    color: muted,
  })
  y -= 13
  page.drawText(sanitizeWinAnsi(`Client Approval · ${draft.clientName || 'Authorized Signatory'}`), {
    x: margin,
    y,
    size: 8.5,
    font: regular,
    color: muted,
  })
  page.drawText(sanitizeWinAnsi(`Provider · ${draft.providerName || 'Authorized Signatory'}`), {
    x: pageDims[0] - margin - 210,
    y,
    size: 8.5,
    font: regular,
    color: muted,
  })

  return doc.save()
}

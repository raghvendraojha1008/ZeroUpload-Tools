import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste or drop your NDA / contract text',
    body: 'Paste any freelance agreement, vendor contract, SaaS Terms, or NDA (.txt or .md). Scanning happens 100% in your browser.',
  },
  {
    title: 'Review flagged clauses & risk score',
    body: 'Inspect High, Medium, and Low risk clauses (unlimited liability, non-competes, broad IP transfer, auto-renewals, Net 90 terms) with exact excerpts.',
  },
  {
    title: 'Copy your negotiation checklist',
    body: 'Export a clean Markdown report or copy plain-English redline requests directly into your reply email before signing.',
  },
]

export const PRIVACY_INTRO =
  'Signed client NDAs and vendor agreements are strictly confidential — uploading them to random cloud AI websites can itself breach confidentiality terms.'

export const PRIVACY_POINTS = [
  'All clause detection, risk scoring, and report generation execute strictly client-side with zero uploads.',
  'Nothing you paste is logged, stored, or sent to any third-party LLM API.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this replace a lawyer?',
    answer:
      'No. This tool is a fast, private first-pass risk scanner to spot common red flags and prepare sharper questions before signing or engaging a qualified lawyer.',
  },
  {
    question: 'Is my confidential NDA safe to paste here?',
    answer:
      'Yes. The scanner runs 100% locally via JavaScript rules in your browser memory — zero data leaves your device.',
  },
  {
    question: 'What types of contracts work best?',
    answer:
      'Freelance service agreements, agency retainers, NDAs, SaaS MSAs, consulting SOWs, and vendor contracts in English.',
  },
]

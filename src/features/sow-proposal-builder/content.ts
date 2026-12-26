import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Choose SOW/Proposal or Change Order & enter details',
    body: 'Start clean or load a sample template, enter provider/client info, and add itemized milestones with due dates and amounts.',
  },
  {
    title: 'Lock in out-of-scope exclusions & IP protection',
    body: 'Define explicit out-of-scope boundaries, revision caps, late-fee terms, and payment-gated IP transfer clauses.',
  },
  {
    title: 'Export watermark-free PDF or handover to Invoice Generator',
    body: 'Download a signature-ready vector PDF with zero "created by" branding, or pass milestones directly into your invoice tool.',
  },
]

export const PRIVACY_INTRO =
  'Client budgets, milestone fees, and scope agreements remain 100% private in your browser with zero SaaS logins or export limits.'

export const PRIVACY_POINTS = [
  'Unlimited zero-watermark vector PDFs rendered locally via pdf-lib',
  'Dedicated Explicit Out-of-Scope Exclusions & Change-Order Addendum mode prevent scope creep',
  'Includes signature blocks, revision caps, late fees, and payment-gated IP transfer clauses',
  'Seamless handoff into CleanDevTools Invoice Generator and NDA/Contract Risk Scanner',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does a Statement of Work need an Explicit Out-of-Scope section?',
    answer:
      'Undefined boundaries cause scope creep. Explicitly listing excluded work makes it straightforward to convert mid-project requests into paid Change Orders.',
  },
  {
    question: 'Are there document caps or branding watermarks on the exported PDF?',
    answer:
      'Zero caps and zero watermarks. Unlike freelance suites that gate PDF exports after 1–3 proposals, this tool runs client-side with unlimited exports.',
  },
  {
    question: 'When should I switch to Change-Order Addendum mode?',
    answer:
      'Use Change-Order mode whenever a client asks for extra features, additional pages, or rushed timelines outside your signed baseline SOW.',
  },
]

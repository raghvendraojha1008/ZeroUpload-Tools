import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Fill in your business & client details',
    body: 'Enter invoice number, dates, your name/business, and client billing details. Drafts save automatically in your browser localStorage.',
  },
  {
    title: 'Add line items, tax & optional fee pass-through',
    body: 'Add hourly or fixed items, set discount and tax rates, and optionally gross-up Stripe (2.9% + $0.30) or PayPal (3.49% + $0.49) fees so you receive your full net payout.',
  },
  {
    title: 'Print or Save as Clean PDF',
    body: 'Click Print / Save PDF to export a crisp, watermark-free A4/Letter PDF directly from your browser.',
  },
]

export const PRIVACY_INTRO =
  'Client names, billing addresses, hourly rates, and invoice totals belong strictly between you and your client — not in a SaaS database.'

export const PRIVACY_POINTS = [
  'No account required, no monthly invoice limits, and zero "Powered by" watermarks.',
  'Drafts stay exclusively in your browser localStorage.',
  'Generates clean PDFs via native browser print styling.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are there any watermarks or monthly invoice limits?',
    answer:
      'None at all. Create as many invoices as you want with zero branding watermarks and no sign-up.',
  },
  {
    question: 'How does the Stripe / PayPal fee pass-through option work?',
    answer:
      'If enabled, it automatically adds the exact processing fee gross-up so that after Stripe or PayPal deducts their percentage and fixed fee, your net payout matches your subtotal + tax.',
  },
]

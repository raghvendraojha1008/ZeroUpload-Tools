import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Add single or mixed-slab line items',
    body: 'Mix 5%, 12%, 18%, or 28% GST / VAT items in one invoice and toggle Tax-Inclusive vs. Tax-Exclusive per line.',
  },
  {
    title: 'Pick GST/VAT regime & TDS withholding rate',
    body: 'Choose Intrastate (CGST+SGST), Interstate (IGST), Export LUT (0%), or Reverse Charge, plus TDS section rate (2% 194C / 10% 194J).',
  },
  {
    title: 'Copy exact bank payout & amount in words',
    body: 'See gross invoice total, TDS withheld on base value, final bank receivable, and formatted Amount in Words.',
  },
]

export const PRIVACY_INTRO =
  'Calculate confidential B2B retainers, tax splits, and TDS bank receivables offline with zero accounting lock-in.'

export const PRIVACY_POINTS = [
  'Handles mixed-slab multi-line invoices instead of single flat-percentage math',
  'Applies TDS withholding strictly to taxable base value (never mistakenly on GST)',
  'Outputs CGST/SGST vs. IGST breakdown, net bank cash expected, and Amount in Words',
  'Zero ads, zero sign-ups, instant browser math',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Should TDS be deducted on the gross total including GST or only on the base fee?',
    answer:
      'Under CBDT rules, when GST is stated separately on an invoice, TDS (such as 10% under 194J or 2% under 194C) applies strictly to the taxable base service value, excluding the GST component.',
  },
  {
    question: 'When do I choose CGST+SGST vs IGST?',
    answer:
      'Choose CGST + SGST (50/50 split) when supplier and client are in the same state, IGST for interstate B2B billing, and Export LUT (0%) for international zero-rated exports under LUT.',
  },
  {
    question: 'How does reverse tax-inclusive extraction work?',
    answer:
      'When an item is marked Inclusive at 18%, Base = Gross / 1.18 and GST = Gross - Base so you can back-calculate invoice subtotals accurately.',
  },
]

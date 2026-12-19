import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop any PDF statement or report',
    body: 'Load a multi-page bank statement, invoice log, or financial report directly in your browser — no page cap and no uploads.',
  },
  {
    title: 'Tune column clustering if needed',
    body: 'Adjust row Y-tolerance or column gap threshold to align split descriptions or currency columns cleanly.',
  },
  {
    title: 'Export Excel-ready CSV or JSON',
    body: 'Download the extracted table with UTF-8 BOM for Microsoft Excel, Google Sheets, QuickBooks, or Xero.',
  },
]

export const PRIVACY_INTRO =
  'Bank statements, tax forms, and accounting ledgers are parsed strictly on your device — never uploaded to any cloud OCR or AI server.'

export const PRIVACY_POINTS = [
  'Local pdf-lib stream extraction — zero network uploads',
  'No 1-to-5 page free cap or $30/month paywall',
  'Outputs Excel-compatible UTF-8 CSV and structured JSON',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are there page limits or monthly file caps?',
    answer:
      'No. Unlike cloud bank statement converters that stop at 3–5 pages or require a subscription, extraction runs in your browser memory across unlimited pages.',
  },
  {
    question: 'Does this work on digital PDFs vs. scanned image PDFs?',
    answer:
      'It works best on digital text-based PDFs exported from banks, Stripe, ERP systems, or accounting tools. Scanned photo-only PDFs without embedded text require OCR.',
  },
  {
    question: 'Why does the CSV include a UTF-8 BOM option?',
    answer:
      'Adding a UTF-8 BOM ensures Microsoft Excel opens currency symbols (£, €, ₹) and international characters cleanly without garbled text.',
  },
]

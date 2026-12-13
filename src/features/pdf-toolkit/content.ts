import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop one or more PDF files',
    body: 'Load PDFs locally from your device. Every file stays in browser memory — no daily task caps, no watermarks, and no server uploads.',
  },
  {
    title: 'Merge, split, rotate, or strip metadata',
    body: 'Combine multiple PDFs in order, extract or delete specific page ranges (e.g. 1-3, 5), rotate pages, or wipe author/creator metadata.',
  },
  {
    title: 'Download your clean PDF',
    body: 'Export the resulting PDF immediately with zero watermarks or account walls.',
  },
]

export const PRIVACY_INTRO =
  'Contracts, tax forms, bank statements, and IDs should never be uploaded to third-party PDF servers just to combine two files or delete a blank page.'

export const PRIVACY_POINTS = [
  'All PDF assembly, page extraction, and rotation run locally inside your browser using pdf-lib.',
  'No daily task limits, no file size paywalls, and no account required.',
  '0 bytes uploaded: works offline once loaded.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are there any daily limits or watermarks?',
    answer:
      'No. Unlike commercial PDF sites that limit free users to 1–2 tasks per day or stamp watermarks, everything runs on your own CPU so usage is completely unlimited and watermark-free.',
  },
  {
    question: 'Are my PDFs uploaded to a server?',
    answer:
      'Never. Your browser reads the PDF bytes directly into local memory and writes a new PDF locally for download.',
  },
  {
    question: 'How do I delete specific pages from a PDF?',
    answer:
      'Switch to Split / Extract mode, enter the page numbers you want to drop (for example "2, 5-6"), toggle "Exclude listed pages", and click Export PDF.',
  },
]

import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Load Original & Revised PDFs',
    body: 'Drop two versions of a contract, policy, or report — or paste raw text directly for comparison.',
  },
  {
    title: 'Fine-tune diff controls',
    body: 'Toggle whitespace normalization, case sensitivity, page-number filtering, and changed-only view.',
  },
  {
    title: 'Copy redline summary',
    body: 'Review additions and deletions line by line and export the redline report locally.',
  },
]

export const PRIVACY_INTRO =
  'Contracts, legal redlines, and internal policy drafts are compared strictly in browser memory.'

export const PRIVACY_POINTS = [
  '100% client-side PDF line extraction and LCS diffing',
  'Fine-grained toggles for page numbers, case, and whitespace',
  'Zero uploads, zero page limits, zero watermarks',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why ignore page numbers and extra whitespace?',
    answer:
      'Inserting one paragraph shifts every subsequent page number in a contract. Filtering out standalone page numbers and normalizing spaces highlights only real wording changes.',
  },
  {
    question: 'Does this work on scanned image PDFs?',
    answer:
      'It compares digital text-based PDFs (Word/Docs/LaTeX exports). Image-only scans without embedded text require OCR first.',
  },
  {
    question: 'Is there a page or file size limit?',
    answer:
      'No artificial limits — documents are compared locally inside your browser tab.',
  },
]

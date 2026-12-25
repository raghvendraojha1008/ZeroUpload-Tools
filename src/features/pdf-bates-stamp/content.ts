import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Load any PDF document',
    body: 'Drop a multi-page legal brief, report, or thesis — zero page caps and zero server uploads.',
  },
  {
    title: 'Configure numbering & position',
    body: 'Pick Page X of Y, plain page numbers, or legal Bates numbering (EX-0001), plus corner/center placement and font size.',
  },
  {
    title: 'Download stamped PDF',
    body: 'Export the numbered PDF cleanly in your browser with zero watermarks.',
  },
]

export const PRIVACY_INTRO =
  'Legal exhibits, client contracts, and academic manuscripts stay strictly in browser memory.'

export const PRIVACY_POINTS = [
  'Powered locally by pdf-lib with zero network uploads',
  'Unlimited pages and zero watermarks',
  'Supports skipping the cover page automatically',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is Bates numbering?',
    answer:
      'Bates numbering stamps a sequential, zero-padded identifier (such as EX-0001, EX-0002) onto every page of a legal or compliance PDF for unambiguous citation.',
  },
  {
    question: 'Can I skip stamping the cover page?',
    answer:
      'Yes. Enable "Skip first page" to leave the title or cover sheet clean while numbering pages 2 onward.',
  },
  {
    question: 'Are any watermarks added?',
    answer:
      'Never. The exported PDF contains only the page or Bates stamps you configured.',
  },
]

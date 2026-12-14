import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop one or multiple document photos',
    body: 'Load single or multi-page smartphone photos (IDs, receipts, tax forms, contracts) and reorder pages in your queue locally.',
  },
  {
    title: 'Straighten, rotate, and enhance contrast',
    body: 'Use 90° rotate, fine straighten (-15° to +15°), and Document B&W or Magic Color presets to whiten shadows and sharpen ink.',
  },
  {
    title: 'Export clean PDF under exact portal KB limits',
    body: 'Pick an optional Target Max Size (100 KB, 200 KB, 500 KB, or 1 MB) to automatically compress your multi-page PDF for government, visa, or job portals.',
  },
]

export const PRIVACY_INTRO =
  'Receipts, passports, tax documents, and signed contracts should never be uploaded to mobile scanner clouds just to whiten a dark background or shrink file size.'

export const PRIVACY_POINTS = [
  'Multi-page PDF assembly, straightening, and KB compression run 100% locally in your browser.',
  'No CamScanner watermarks, no logins, and zero daily scan limits.',
  'EXIF and GPS location tags are stripped automatically on export.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does Target Max Size (e.g. Under 200 KB) work?',
    answer:
      'When you select a KB limit like 100 KB or 200 KB, the exporter iteratively tunes JPEG compression and resolution inside your browser until the resulting PDF fits under your portal limit.',
  },
  {
    question: 'Can I combine multiple scanned photos into one PDF?',
    answer:
      'Yes. Drop multiple photos, arrange their order with the up/down arrows, and click Export PDF to combine every enhanced page into one clean document.',
  },
  {
    question: 'Does this add watermarks to scanned PDFs or images?',
    answer: 'Never. Every PNG and PDF export is 100% clean with zero watermarks or branding.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop a photo of a document, receipt, or whiteboard',
    body: 'Load any smartphone photo or scan directly from your device — nothing is uploaded to any cloud server.',
  },
  {
    title: 'Apply Document B&W or Magic Color preset',
    body: 'Whiten shadows, boost ink contrast, and sharpen text using local pixel processing.',
  },
  {
    title: 'Download clean PNG or PDF',
    body: 'Export an unwatermarked PNG or clean PDF ready for tax filings, expense reports, or ID submissions.',
  },
]

export const PRIVACY_INTRO =
  'Receipts, passports, tax documents, and signed contracts should never be uploaded to mobile scanner clouds just to whiten a dark background.'

export const PRIVACY_POINTS = [
  'Pixel contrast, shadow whitening, and PDF wrapping run 100% locally in your browser.',
  'No CamScanner watermarks, no logins, and zero daily scan limits.',
  'EXIF and GPS location tags are stripped automatically on export.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this add watermarks to scanned PDFs or images?',
    answer: 'Never. Every PNG and PDF export is 100% clean with zero watermarks or branding.',
  },
  {
    question: 'Are my receipts or ID photos uploaded anywhere?',
    answer:
      'No. All canvas pixel adjustments and PDF generation run inside your browser tab with zero network requests.',
  },
]

import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick country & paper size',
    body: 'Choose US 2×2", UK/EU/India 35×45mm, or custom dimensions, plus 4×6", A4, or Letter print paper.',
  },
  {
    title: 'Frame zoom, offset & cut lines',
    body: 'Adjust image zoom, horizontal/vertical framing, spacing gap, and dashed cut-guide lines with full precision.',
  },
  {
    title: 'Download 300 DPI print sheet',
    body: 'Export a crisp, watermark-free 300 DPI PNG or JPEG ready for any photo kiosk or home printer.',
  },
]

export const PRIVACY_INTRO =
  'Personal passport photos and ID headshots are cropped and tiled strictly on your own Canvas — never uploaded.'

export const PRIVACY_POINTS = [
  '100% browser Canvas rendering at true 300 DPI',
  'Full control over crop zoom, X/Y offset, gap, and cut guides',
  'Zero watermarks, zero $10 download fees',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why export on a 4×6 inch photo sheet?',
    answer:
      'Printing a 4×6 sheet at a local pharmacy or photo kiosk costs cents instead of $15+ for passport photo services, while giving you exact millimeter dimensions.',
  },
  {
    question: 'Can I customize photo dimensions beyond the presets?',
    answer:
      'Yes. Adjust width and height in millimeters, gap spacing, zoom, and X/Y framing sliders freely.',
  },
  {
    question: 'Are any watermarks added to the exported sheet?',
    answer:
      'Never. The downloaded 300 DPI PNG/JPEG is completely clean.',
  },
]

import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Open any PDF locally',
    body: 'Drop a contract, NDA, tax form, or agreement of any page count. Nothing leaves your browser.',
  },
  {
    title: 'Create & place stamps',
    body: 'Draw a signature, type one in cursive, or upload a PNG, then click on any page to place signatures, dates, text fields, or checkmarks.',
  },
  {
    title: 'Download watermark-free PDF',
    body: 'Export the signed PDF immediately with zero sign-ups, zero daily caps, and zero watermarks.',
  },
]

export const PRIVACY_INTRO =
  'Contracts, offer letters, IDs, and tax forms stay strictly in your browser memory — never uploaded to any signing server.'

export const PRIVACY_POINTS = [
  'Powered locally by pdf-lib with zero network uploads',
  'Unlimited documents, pages, and signatures — no 2-per-day cap',
  'Zero watermarks and zero forced account creation at download',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are there any daily limits or watermarks?',
    answer:
      'No. Unlike DocuSign, Adobe, or Smallpdf free tiers that limit tasks or require an account before downloading, you can sign unlimited multi-page PDFs with zero watermarks.',
  },
  {
    question: 'Can I add dates, text, and checkmarks in addition to a signature?',
    answer:
      'Yes. Switch between Signature, Date, Custom Text, and Checkmark stamps and click anywhere on any page to place as many fields as you need.',
  },
  {
    question: 'Does my PDF get uploaded to a server?',
    answer:
      'Never. The entire PDF modification runs inside your browser tab, which you can verify in the live 0 Network Calls badge.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop your PDF file locally',
    body: 'Upload contracts, resumes, court filings, or invoices straight into browser memory. Nothing is transmitted over any network.',
  },
  {
    title: 'Inspect hidden traces & toggle scrub rules',
    body: 'Review every exposed Info-dictionary field, hidden XMP XML stream, comment/annotation count, embedded attachment, and JavaScript OpenAction trigger.',
  },
  {
    title: 'Download sanitized PDF + SHA-256 proof',
    body: 'Strip selected identifying tags in milliseconds and verify the cleaned document report alongside before/after SHA-256 checksums.',
  },
]

export const PRIVACY_INTRO =
  'PDF files silently leak software usernames, corporate printers, revision timestamps, hidden XMP history, and sticky-note comments.'

export const PRIVACY_POINTS = [
  '100% browser-local pdf-lib parsing and rewriting — confidential filings never leave your device',
  'Strips both visible Info dictionary fields AND hidden XMP XML /Metadata streams',
  'Removes page annotations, sticky notes, embedded file attachments, and PDF JavaScript OpenActions',
  'Zero file-size caps, zero daily limits, and verifiable before/after SHA-256 hashes',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do free online metadata removers still leave hidden data behind?',
    answer:
      'Many basic metadata strippers only blank the Author or Title Info dictionary tags while leaving the embedded XMP XML stream, edit timestamps, or page annotations untouched. This tool strips both Info fields and the Catalog /Metadata XMP stream.',
  },
  {
    question: 'Does scrubbing metadata affect PDF text searchability or layout?',
    answer:
      'No. Fonts, vector text, page geometry, and images remain completely crisp and selectable because the PDF pages themselves are not rasterized.',
  },
  {
    question: 'Can I keep the document Title while wiping Author and software history?',
    answer:
      'Yes. Enable "Preserve Title" in Step 2 to keep the public document title intact for readers while removing Author, Creator, Producer, timestamps, XMP XML, and comments.',
  },
]

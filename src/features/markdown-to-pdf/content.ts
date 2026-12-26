import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste Markdown or drop a .md file',
    body: 'Start from an empty editor, load a technical spec sample, or drop README / documentation files directly in browser memory.',
  },
  {
    title: 'Pick theme, page size & TOC options',
    body: 'Switch between Technical, Minimal, and Academic themes, pick A4 or US Letter, toggle Table of Contents, and add Page X of Y numbering.',
  },
  {
    title: 'Export zero-watermark vector PDF or HTML',
    body: 'Download crisp vector PDFs with properly wrapped code blocks and aligned GFM tables, or standalone HTML for sharing.',
  },
]

export const PRIVACY_INTRO =
  'Convert internal engineering specs, READMEs, API notes, and client reports into polished PDFs completely offline.'

export const PRIVACY_POINTS = [
  '100% browser-side Markdown parser and vector pdf-lib renderer — zero server uploads',
  'Zero promotional footers, corner watermarks, or daily conversion caps',
  'Wraps long code lines cleanly and renders GFM tables without cutting off margins',
  'Pairs directly with the PDF Page & Bates Stamper and Markdown Table Generator',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do most online Markdown-to-PDF sites break code blocks or tables?',
    answer:
      'Many converters simply snapshot HTML incorrectly or refuse wide code lines, clipping text past the right margin. This engine wraps monospace code lines cleanly and proportions GFM table columns inside the PDF page width.',
  },
  {
    question: 'Does it add watermarks or limit daily conversions?',
    answer:
      'Never. Rendering runs locally on your machine using pdf-lib, so there are zero watermarks, zero sign-ups, and unlimited conversions.',
  },
  {
    question: 'Can I generate a clean Table of Contents automatically?',
    answer:
      'Yes. Enable "Include Table of Contents" in Step 2 to list your H1–H3 document headings at the top of the PDF.',
  },
]

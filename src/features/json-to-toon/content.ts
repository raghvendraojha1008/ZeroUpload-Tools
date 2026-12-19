import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste JSON or TOON',
    body: 'Drop any JSON payload or TOON snippet into the editor. Uniform object arrays automatically format as compact tabular blocks.',
  },
  {
    title: 'Check token savings',
    body: 'Compare the live byte count and estimated LLM token reduction before pasting your prompt into OpenAI, Claude, or Gemini.',
  },
  {
    title: 'Copy or convert back',
    body: 'Copy the TOON output straight into your system prompt, or switch direction to decode TOON back into valid JSON locally.',
  },
]

export const PRIVACY_INTRO =
  'Your API payloads, database rows, and prompt fixtures stay in browser memory. Nothing is transmitted or logged.'

export const PRIVACY_POINTS = [
  'Pure TypeScript serializer and parser — zero external APIs',
  'Safe for proprietary schemas, PII fixtures, and internal LLM prompts',
  'Works offline with zero network calls',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is TOON (Token-Oriented Object Notation)?',
    answer:
      'TOON is a compact text format designed for LLM prompts. It keeps JSON semantics while removing repetitive quotes, braces, and brackets, and formats uniform arrays as CSV-like tables with declared column headers.',
  },
  {
    question: 'How many tokens does TOON save compared to JSON?',
    answer:
      'On flat or tabular arrays of objects (like user lists, product catalogs, or database rows), TOON typically reduces token count by 30% to 60% compared to formatted or minified JSON.',
  },
  {
    question: 'Can I convert TOON back into valid JSON?',
    answer:
      'Yes. Switch the direction toggle to TOON → JSON to parse tabular headers, nested indentation, and inline arrays back into standard JSON.',
  },
]

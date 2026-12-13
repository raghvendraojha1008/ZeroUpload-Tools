import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste or drop a .jsonl / .ndjson file',
    body: 'Paste newline-delimited JSON records from OpenAI batch exports, application logs, or BigQuery/Mongo exports, or drop a local file directly.',
  },
  {
    title: 'Flatten nested objects & review errors',
    body: 'Nested objects are automatically flattened into dot-notation columns across all records, while any malformed lines are flagged with exact line numbers without crashing the whole export.',
  },
  {
    title: 'Export Excel-ready CSV or JSON array',
    body: 'Download a UTF-8 BOM CSV for Excel and Google Sheets, or copy the combined JSON array.',
  },
]

export const PRIVACY_INTRO =
  'JSONL logs and AI fine-tuning datasets often contain user prompts, PII, and internal telemetry that should never be uploaded to third-party conversion servers.'

export const PRIVACY_POINTS = [
  'Line-by-line JSON parsing and CSV escaping run entirely in browser memory.',
  'No file size upload limits or server queues — your RAM is the only boundary.',
  'Zero outbound requests: works even with Wi-Fi disconnected.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do standard JSON to CSV tools fail on JSONL / NDJSON files?',
    answer:
      'Standard JSON.parse() expects a single root array or object. JSONL (JSON Lines / NDJSON) places one independent JSON object per line without outer brackets or commas, which causes normal JSON converters to throw a SyntaxError.',
  },
  {
    question: 'What happens if different lines have different JSON keys?',
    answer:
      'Our converter scans every valid line to build the complete union of all columns, placing empty cells where an earlier or later line omits a field.',
  },
  {
    question: 'What if one line in my log file is corrupted?',
    answer:
      'Instead of aborting the entire conversion, the parser skips invalid lines, reports their exact line numbers, and still exports all valid rows cleanly.',
  },
  {
    question: 'Does it work for OpenAI fine-tuning and batch API files?',
    answer:
      'Yes. Enable "Flatten nested objects" to expand nested message, usage, or metadata fields into clean spreadsheet columns.',
  },
]

import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste your prompt or JSON',
    body: 'Paste system instructions, RAG context, or API payloads into the local editor.',
  },
  {
    title: 'Inspect tokens & context fill',
    body: 'See the estimated BPE token count, word/character ratio, and context window percentage across GPT, Claude, Gemini, and DeepSeek.',
  },
  {
    title: 'Compare API input costs',
    body: 'Check estimated cost per request and per 1,000 requests—or send JSON payloads to our TOON converter to cut token usage.',
  },
]

export const PRIVACY_INTRO =
  'Proprietary system prompts, customer tickets, and unpublished code never leave your device.'

export const PRIVACY_POINTS = [
  'Zero network calls — no prompt logging or telemetry',
  'Zero 2 MB WASM downloads — loads instantly on any connection',
  'Built-in handoff to JSON ↔ TOON for instant prompt compression',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How accurate is a pure-JS BPE token estimator?',
    answer:
      'For English text, Markdown, and JSON, chunking words, 3-digit numbers, punctuation, and long identifiers typically lands within 3–8% of exact cl100k_base / o200k_base counts without downloading megabytes of vocabulary files.',
  },
  {
    question: 'Why count tokens locally instead of using an API?',
    answer:
      'System prompts, internal schemas, and user transcripts often contain secrets or PII. Counting locally guarantees zero server logs and works offline.',
  },
  {
    question: 'How can I shrink a JSON payload that uses too many tokens?',
    answer:
      'If your prompt includes arrays of JSON objects, click "Compress JSON with TOON" to strip repeated keys, braces, and quotes and cut tokens by 30–60%.',
  },
]

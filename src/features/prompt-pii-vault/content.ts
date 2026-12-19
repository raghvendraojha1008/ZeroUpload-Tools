import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste sensitive text or logs',
    body: 'Drop customer emails, stack traces, contracts, or prompts containing API keys, IPs, or custom company names.',
  },
  {
    title: 'Copy sanitized prompt to AI',
    body: 'Real values become reversible tokens like [EMAIL_1] or [KEY_1] so ChatGPT, Claude, or Gemini never see real PII.',
  },
  {
    title: 'Restore real values locally',
    body: 'Paste the AI response into Step 2 to swap every placeholder back to its original value inside your browser.',
  },
]

export const PRIVACY_INTRO =
  'Your raw secrets, customer PII, and mapping table stay strictly in browser memory — no browser extension required.'

export const PRIVACY_POINTS = [
  '100% client-side regex scrubber and placeholder restorer',
  'Reversible round-trip vault without installing any Chrome extension',
  'Supports custom redaction terms (client names, domains, project IDs)',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why use a web PII vault instead of a browser extension?',
    answer:
      'Browser extensions often ask for permission to read every page you visit. A local web tool scrubs only what you paste with zero persistent background permissions.',
  },
  {
    question: 'How does placeholder restoration work?',
    answer:
      'Each unique secret or PII value gets a deterministic placeholder such as [EMAIL_1] or [TERM_1]. When the AI replies using those placeholders, Step 2 swaps them back to the original values locally.',
  },
  {
    question: 'Can I redact internal company or client names?',
    answer:
      'Yes. Add any custom names, domains, or project codenames in the Custom Terms box (one per line) and they will be replaced with [TERM_1], [TERM_2], and restored cleanly.',
  },
]

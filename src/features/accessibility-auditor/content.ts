import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste page HTML or component markup',
    body: 'Drop raw HTML or paste templates locally to check semantic accessibility rules without installing browser extensions or paying for enterprise scanners.',
  },
  {
    title: 'Review POUR diagnostics & quick fixes',
    body: 'Inspect line-numbered critical and serious issues for missing alt text, unlabeled form fields, empty buttons, skipped headings, keyboard traps, and inline contrast.',
  },
  {
    title: 'Export Audit Report & EAA/ADA Statement',
    body: 'Copy the Markdown issue checklist or generate a W3C-aligned European Accessibility Act (EN 301 549) / ADA Accessibility Statement.',
  },
]

export const PRIVACY_INTRO =
  'Audit unreleased staging pages, internal dashboards, and client components in browser memory with zero crawler uploads or "accessibility overlay" subscriptions.'

export const PRIVACY_POINTS = [
  'Deterministic WCAG 2.2 AA & EN 301 549 HTML checks run 100% locally',
  'Flags real structural fixes instead of selling ineffective one-line JS overlays',
  'Built-in EAA / ADA Title II Accessibility Statement generator in HTML and Markdown',
  'Pairs directly with WCAG 2.2 Palette Matrix & Auto-Fixer for contrast fixes',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do EU EAA and ADA guidelines focus on real HTML fixes rather than overlay widgets?',
    answer:
      'Regulators and disability advocates repeatedly reject third-party accessibility overlays because they fail to fix missing form labels, empty icon buttons, keyboard-trapped divs, and broken heading trees. Native semantic HTML fixes solve the root issues permanently.',
  },
  {
    question: 'What does this static HTML scanner check?',
    answer:
      'It checks document language (<html lang>), <title>, image alt attributes, form label associations, empty buttons/links, skipped heading hierarchies, clickable non-semantic <div>/<span onclick> elements, positive tabindex, and inline hex contrast.',
  },
  {
    question: 'Does the EAA Statement Generator cost anything or require an account?',
    answer:
      'No. Enter your site URL and contact email to copy clean HTML and Markdown accessibility statements immediately.',
  },
]

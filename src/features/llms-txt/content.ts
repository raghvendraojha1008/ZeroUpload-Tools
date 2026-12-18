import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Choose /llms.txt or AGENTS.md',
    body: 'Build a clean Markdown map (/llms.txt) for AI crawlers and agents, or an AGENTS.md instruction file for Cursor, Claude Code, and Windsurf.',
  },
  {
    title: 'Optional: Paste sitemap.xml to auto-populate links',
    body: 'Paste your sitemap.xml to extract every <loc> URL into formatted llms.txt Markdown links in one click — no slow backend scraper needed.',
  },
  {
    title: 'Copy or download',
    body: 'Download llms.txt or AGENTS.md and place it at the root of your repository or public/ folder.',
  },
]

export const PRIVACY_INTRO =
  'AGENTS.md files describe internal build commands, architecture rules, and repository boundaries — editing them locally keeps proprietary codebase details off third-party servers.'

export const PRIVACY_POINTS = [
  'Sitemap XML parsing and Markdown generation run 100% locally in your browser.',
  'No slow crawl queues, no sign-ups, and zero server uploads.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is /llms.txt used for?',
    answer:
      'llms.txt is a standardized Markdown file placed at the root of a website (https://example.com/llms.txt) that gives LLMs and AI agents a concise map of your most important documentation and product pages without HTML clutter.',
  },
  {
    question: 'What is AGENTS.md?',
    answer:
      'AGENTS.md is a repository-level instruction file read by AI coding agents (like Claude Code, Cursor, Codex, and Windsurf) specifying exact test/build commands, coding conventions, and safety boundaries.',
  },
]

import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick an AI policy preset',
    body: 'Choose whether to block AI training scrapers while keeping AI search citation bots enabled, or block all AI crawlers.',
  },
  {
    title: 'Fine-tune bots or merge',
    body: 'Toggle individual crawlers like GPTBot or PerplexityBot, add custom Disallow paths, or paste your existing robots.txt to merge cleanly.',
  },
  {
    title: 'Deploy to /robots.txt',
    body: 'Copy or download the generated robots.txt and place it in your site root alongside your Sitemap directive.',
  },
]

export const PRIVACY_INTRO =
  'Your existing robots.txt rules, private admin paths, and internal staging URLs never leave your browser.'

export const PRIVACY_POINTS = [
  '100% client-side generator and rule merger',
  'Safely keeps custom Disallow paths private while drafting',
  'Covers 14 major AI training and search user-agents',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does blocking GPTBot hurt my Google or ChatGPT Search rankings?',
    answer:
      'GPTBot is used for OpenAI model training, whereas OAI-SearchBot and ChatGPT-User handle live ChatGPT Search citations. Blocking GPTBot while allowing OAI-SearchBot protects your content from training while keeping search visibility.',
  },
  {
    question: 'Does Google-Extended affect regular Google Search indexing?',
    answer:
      'No. Google-Extended only controls whether your pages are used to train Gemini and Vertex AI models. Googlebot still indexes your site for Google Search.',
  },
  {
    question: 'Can I merge these AI rules into my existing robots.txt?',
    answer:
      'Yes. Paste your current robots.txt into the optional merge box and the generator will preserve your non-AI rules while replacing outdated AI bot blocks.',
  },
]

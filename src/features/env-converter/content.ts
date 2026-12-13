import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste your .env file',
    body: 'Paste raw dotenv lines including export prefixes, inline comments, or multiline double-quoted private keys and certificates.',
  },
  {
    title: 'Pick your output format',
    body: 'Switch instantly between a masked .env.example template, JSON, Docker Compose YAML, TypeScript interface, or runtime Zod validation schema.',
  },
  {
    title: 'Copy or download safely',
    body: 'Every secret is detected and masked locally in your browser without a single byte leaving your machine.',
  },
]

export const PRIVACY_INTRO =
  'A .env file holds your production database URLs, Stripe secret keys, and JWT secrets — pasting it into a server-backed converter is an immediate credential leak.'

export const PRIVACY_POINTS = [
  'Parsing, secret detection, and schema generation execute 100% locally in JavaScript.',
  'Zero network calls: your API keys and connection strings never leave this browser tab.',
  'Works offline once loaded so you can sanitize secrets before committing to Git.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does automatic secret masking for .env.example work?',
    answer:
      'The converter scans both variable names (like *_KEY, *_SECRET, *_TOKEN, *_PASSWORD, *_DSN) and common token prefixes (like sk_, whsec_, ghp_, AIza, eyJ) and replaces them with safe placeholders such as your_stripe_secret_key_here while keeping non-sensitive config intact.',
  },
  {
    question: 'Does it support multiline values and export prefixes?',
    answer:
      'Yes. Unlike basic split-on-equals tools, it strips leading "export " keywords, preserves or strips inline comments, and supports multiline double-quoted PEM keys and certificates.',
  },
  {
    question: 'Why generate a Zod schema from a .env file?',
    answer:
      'Deploying an app with a missing environment variable causes silent runtime crashes. Generating a Zod envSchema lets you validate process.env on startup and infer full TypeScript types automatically.',
  },
  {
    question: 'Can it convert .env to Docker Compose YAML?',
    answer:
      'Yes. Select the YAML tab to output a clean "environment:" block with special characters safely quoted, ready to paste into docker-compose.yml.',
  },
]

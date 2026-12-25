import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick a CSP baseline or paste yours',
    body: 'Start from Strict, SPA / Vite, or AdSense-Ready presets — or switch to Audit Mode and paste an existing header.',
  },
  {
    title: 'Customize directives & check risks',
    body: 'Edit script-src, connect-src, and frame-ancestors while the live auditor flags unsafe-inline, unsafe-eval, or wildcard risks.',
  },
  {
    title: 'Copy header or _headers snippet',
    body: 'Copy the one-line CSP header or Cloudflare Pages / Nginx config directly.',
  },
]

export const PRIVACY_INTRO =
  'Internal API domains, staging origins, and security headers stay strictly in your browser.'

export const PRIVACY_POINTS = [
  '100% client-side CSP builder and static policy auditor',
  'Flags XSS and clickjacking gaps instantly',
  'Zero network calls or header logging',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Why does the auditor flag 'unsafe-inline' in script-src?",
    answer:
      "Allowing 'unsafe-inline' in script-src lets injected inline <script> tags execute, neutralizing one of CSP's primary XSS protections.",
  },
  {
    question: 'Does this format work with Cloudflare Pages _headers?',
    answer:
      'Yes. Copy the generated Content-Security-Policy header line directly into public/_headers or your Nginx/Vercel config.',
  },
  {
    question: 'What is the difference between Strict and SPA / Vite?',
    answer:
      "Strict sets default-src 'none' and disallows inline styles, whereas SPA / Vite permits 'unsafe-inline' styles and blob:/data: images commonly needed by modern frontends.",
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Run the 10-point DPDP readiness self-audit',
    body: 'Tick the safeguards your website or business already has to get an instant 0–100 score and prioritized fix list you can print as a PDF.',
  },
  {
    title: 'Generate your multilingual consent banner & notice',
    body: 'Customize your business details, pick a default language (English, Hindi, Marathi, Bengali, or Tamil), and copy the zero-dependency <script> snippet or download privacy-policy.html.',
  },
  {
    title: 'Publish your customer data request (DSR) form',
    body: 'Export a standalone data-request.html page that routes access, correction, erasure, consent withdrawal, and grievance requests via Email, WhatsApp, or a webhook endpoint.',
  },
]

export const PRIVACY_INTRO =
  'Compliance configurations, business contact emails, and draft policy text often reference internal vendors and data handling practices. Generating everything locally keeps those details inside your browser.'

export const PRIVACY_POINTS = [
  'All checks, banner scripts, privacy notices, and DSR forms are generated 100% client-side with zero uploads.',
  'No sign-up, no tracking cookies, and no third-party servers involved.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'When is the India DPDP Act enforcement deadline?',
    answer:
      'Under the notified DPDP Rules timeline, the core operational obligations (explicit notices, verifiable consent, data principal rights, security safeguards, and breach reporting) take full effect on May 13, 2027.',
  },
  {
    question: 'Does this replace a lawyer or guarantee legal compliance?',
    answer:
      'No. DPDP Ready provides technical readiness starter templates (consent banner script, draft privacy notice, and DSR request form) to help teams implement safeguards faster. Consult a qualified Indian legal advisor for statutory compliance.',
  },
  {
    question: 'Does the consent banner work on WordPress, Shopify, and React?',
    answer:
      'Yes. The generated <script> snippet has zero external dependencies and can be pasted right before </body> on static HTML sites, WordPress, Shopify, Webflow, or React/Next.js apps.',
  },
  {
    question: 'How does the customer data request (DSR) form work without a backend?',
    answer:
      'You can route requests through pre-filled mailto: emails, a WhatsApp link, or POST JSON to any webhook endpoint such as Formspree, Basin, or a Google Apps Script.',
  },
]

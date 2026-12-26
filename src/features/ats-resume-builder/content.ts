import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Enter contact, summary, experience & skills',
    body: 'Start clean or load a sample template, or import/export portable JSON backups so you own your resume data forever.',
  },
  {
    title: 'Order sections & check ATS readiness',
    body: 'Reorder sections, pick Letter or A4 page size, tune font scale/margins, and review instant ATS parseability checks.',
  },
  {
    title: 'Export zero-watermark vector PDF & audit',
    body: 'Download a clean selectable-text vector PDF with zero subscriptions, then send the plain text straight into the ATS Keyword Scanner.',
  },
]

export const PRIVACY_INTRO =
  'Build and export your resume locally without creating an account or getting locked behind a surprise PDF download paywall.'

export const PRIVACY_POINTS = [
  '100% selectable vector PDF text rendered locally via pdf-lib (never rasterized screenshots)',
  'Zero watermarks, zero "3-day trial" export paywalls, and unlimited edits/downloads',
  'One-click JSON backup export/import so your career data stays portable on your computer',
  'Direct handoff to the ATS Keyword Scanner and Resume Bullet Impact Scorer',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does a single-column vector PDF pass ATS better than visual templates?',
    answer:
      'Applicant Tracking Systems parse text top-to-bottom. Multi-column sidebars, decorative skill bars, and rasterized image exports scramble reading order or return blank fields. Our builder outputs clean top-to-bottom selectable text.',
  },
  {
    question: 'Is PDF export genuinely free with zero watermarks?',
    answer:
      'Yes. Unlike builders that let you type for 45 minutes and then ask for a monthly subscription at checkout, CleanDevTools renders the vector PDF directly in your browser at zero cost.',
  },
  {
    question: 'Can I save my work and edit it later?',
    answer:
      'Drafts save automatically in browser storage, and you can export or import a portable .json resume file anytime.',
  },
]

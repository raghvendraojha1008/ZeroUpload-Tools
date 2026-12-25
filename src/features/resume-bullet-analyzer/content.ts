import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste your resume bullets',
    body: 'Drop your experience bullet points (one per line) to audit each line individually.',
  },
  {
    title: 'Spot weak verbs & missing metrics',
    body: 'See which bullets start passively ("responsible for", "worked on") or lack measurable %, $, or scale.',
  },
  {
    title: 'Rewrite & verify ATS match',
    body: 'Refine your bullets live and send the improved resume straight to the ATS Keyword Scanner.',
  },
]

export const PRIVACY_INTRO =
  'Your work history, compensation metrics, and resume drafts never leave your browser.'

export const PRIVACY_POINTS = [
  '100% local deterministic scoring — zero AI upsells or sign-ups',
  'Flags weak passive phrases and missing quantification per bullet',
  'One-click handoff to ATS Resume Keyword Scanner',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do quantified bullets matter so much?',
    answer:
      'Recruiters spend seconds scanning a resume. Bullets starting with a strong past-tense action verb plus a concrete metric (%, $, latency, users) stand out immediately.',
  },
  {
    question: 'How is the 0–100 bullet score calculated?',
    answer:
      'Each bullet earns points for opening with a strong action verb, including measurable impact numbers, avoiding passive phrases, and staying concise under ~32 words.',
  },
  {
    question: 'Can I check ATS keywords right after?',
    answer:
      'Yes. Click "Send to ATS Resume Scanner" in the pipeline bar to compare your updated bullets against a target job description.',
  },
]

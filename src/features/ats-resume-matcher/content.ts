import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste Resume & Job Description',
    body: 'Drop your resume text on the left and the target job posting on the right.',
  },
  {
    title: 'Review exact keyword gaps',
    body: 'Inspect the top terms extracted from the job posting, see which are missing, and exclude irrelevant words.',
  },
  {
    title: 'Tailor bullets & re-score live',
    body: 'Edit your resume directly in the box to watch your ATS match percentage update in real time.',
  },
]

export const PRIVACY_INTRO =
  'Your resume, contact details, and salary/employment history never leave your browser — no sign-up or recruiter upsells.'

export const PRIVACY_POINTS = [
  '100% local keyword frequency & ATS match scoring',
  'Exclude noise words with your own custom ignore list',
  'Zero account gates, zero paywalled reports',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does this beat generic AI resume checkers?',
    answer:
      'Instead of rewriting your resume with generic AI buzzwords, it shows exact keyword frequency counts from the job description so you control every edit.',
  },
  {
    question: 'What is a good ATS keyword match rate?',
    answer:
      'Aiming for 70–85% coverage of the top domain skills and tools in the job description is ideal without keyword stuffing.',
  },
  {
    question: 'Are there daily scan limits?',
    answer:
      'No. You can test unlimited job descriptions and resume versions for free.',
  },
]

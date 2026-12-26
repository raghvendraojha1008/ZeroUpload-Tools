import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Enter target take-home income & tax reserve %',
    body: 'Specify how much annual take-home pay you actually want after income/self-employment taxes.',
  },
  {
    title: 'Factor in real PTO, overhead & billable utilization',
    body: 'Adjust monthly tools/health expenses, unpaid vacation weeks, and realistic billable utilization (typically 55–65% after sales, pitching, and admin).',
  },
  {
    title: 'Apply hourly, day, and monthly retainer quotes',
    body: 'Compare your true sustainable rate against naive /2080 math and launch a proposal or fee payout check in one click.',
  },
]

export const PRIVACY_INTRO =
  'Model private compensation goals, tax reserves, and monthly business expenses offline without sharing financial numbers.'

export const PRIVACY_POINTS = [
  'Exposes the naive Salary / 2080 trap that causes solo consultants to undercharge by 35–50%',
  'Accounts for non-billable pitching/admin time, unpaid vacation weeks, business overhead, and taxes',
  'Outputs hourly, 8-hour day rate, 40h/80h monthly retainers, and custom hour-based project quotes',
  'Zero sign-up, zero lead capture, instant browser calculation',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does dividing desired salary by 2,080 hours underprice freelancers?',
    answer:
      '2,080 assumes zero vacation, zero sick days, zero tax uplift, zero software/hardware overhead, and 100% paid hours every Monday–Friday. Most solo freelancers actually bill 55–65% of their workweek after prospecting, invoicing, and admin.',
  },
  {
    question: 'What is a realistic billable utilization rate?',
    answer:
      'Newer freelancers typically bill 50–60% of their week; established retainer-backed consultants often sustain 65–75%.',
  },
  {
    question: 'How should I turn my hourly rate into a fixed-price project quote?',
    answer:
      'Multiply your estimated hours by your Recommended Rate (which includes a contingency buffer for scope surprises) and verify net payout after payment fees via the Freelance Fee Calculator.',
  },
]

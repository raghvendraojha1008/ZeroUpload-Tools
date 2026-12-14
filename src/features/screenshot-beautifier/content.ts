import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop or paste any raw screenshot',
    body: 'Upload a product screenshot, terminal capture, or code snippet image locally.',
  },
  {
    title: 'Pick a gradient, window frame, and padding',
    body: 'Customize background gradients, macOS traffic-light window chrome, rounded corners, and drop shadow.',
  },
  {
    title: 'Download crisp PNG or WebP',
    body: 'Export full-resolution social-ready mockups with zero watermarks or Pro paywalls.',
  },
]

export const PRIVACY_INTRO =
  'Product screenshots often show unreleased UI or internal dashboards — keeping mockup rendering in-browser prevents leaks.'

export const PRIVACY_POINTS = [
  'Rendered at full native resolution on HTML5 Canvas inside your browser.',
  'Zero watermarks, zero sign-ups, and zero cloud uploads.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this add a watermark or limit resolution?',
    answer: 'No. Exports render at full native resolution with zero watermarks.',
  },
]

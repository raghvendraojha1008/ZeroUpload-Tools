import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop any screenshot or photo',
    body: 'Load a screenshot containing emails, API keys, Slack DMs, or personal IDs locally.',
  },
  {
    title: 'Choose Pixelate, Blur, or Solid Black and drag boxes',
    body: 'Click and drag directly over sensitive areas. Undo or clear boxes anytime.',
  },
  {
    title: 'Download redacted, EXIF-free PNG',
    body: 'Export a flattened PNG with sensitive regions permanently overwritten and all EXIF/GPS metadata removed.',
  },
]

export const PRIVACY_INTRO =
  'Using an online blur tool to hide a password or bank balance defeats the purpose if that site uploads your unredacted image to its server first.'

export const PRIVACY_POINTS = [
  'Redaction pixels are permanently overwritten in local Canvas memory — zero server uploads.',
  'Strips EXIF and GPS location headers on download.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Can blurred or pixelated regions be undone from the downloaded PNG?',
    answer:
      'No. When you export the PNG, the Canvas flattens and permanently overwrites the underlying pixels — there are no reversible layers left in the file.',
  },
  {
    question: 'Which redaction style is safest for sensitive text?',
    answer:
      'Solid Black is mathematically irreversible for text and numbers; Pixelate and Blur are great for faces or UI previews.',
  },
]

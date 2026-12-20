import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop any audio or voice memo',
    body: 'Load an MP3, WAV, M4A, OGG, or WebM recording directly in your browser — no minute limits and no server uploads.',
  },
  {
    title: 'Tune silence threshold & padding',
    body: 'Set your noise floor (for example -35 dB), minimum pause length, and breathing padding so words never sound clipped.',
  },
  {
    title: 'Preview & export clean WAV',
    body: 'Listen to the trimmed, peak-normalized result right in the player and download the WAV file locally.',
  },
]

export const PRIVACY_INTRO =
  'Private podcasts, client interviews, and voice notes are decoded and trimmed strictly in browser Web Audio memory.'

export const PRIVACY_POINTS = [
  'Native Web Audio API decoding — zero cloud uploads',
  'No monthly minute quotas or account paywalls',
  'Optional -1 dBFS peak normalization built in',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are there any recording length or minute limits?',
    answer:
      'No. Unlike subscription tools that gate free users at 10–30 minutes per month, trimming runs locally on your CPU with no artificial time limits.',
  },
  {
    question: 'What silence threshold should I use?',
    answer:
      'For quiet studio microphones, -38 dB to -42 dB works well. For laptop mics or rooms with light background hum, try -30 dB to -35 dB.',
  },
  {
    question: 'Why does padding matter?',
    answer:
      'Adding 60–100 ms of padding before and after speech keeps natural breath and consonant tails intact so cuts sound smooth instead of abrupt.',
  },
]

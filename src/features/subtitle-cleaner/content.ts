import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop SRT, VTT, or SBV subtitles',
    body: 'Paste captions or drop any .srt, .vtt, or YouTube .sbv file from Whisper, YouTube, or Zoom — no cue limit.',
  },
  {
    title: 'Clean & sync timestamps',
    body: 'Strip [Music] SDH tags, HTML styling, filler words, or duplicate Whisper lines, and shift timings by +/- milliseconds.',
  },
  {
    title: 'Export captions or transcript',
    body: 'Convert between SRT, VTT, SBV, or clean plain-text / timestamped transcripts and download locally.',
  },
]

export const PRIVACY_INTRO =
  'Unreleased videos, private meeting transcripts, and podcast scripts are cleaned entirely in browser memory.'

export const PRIVACY_POINTS = [
  'No file uploads — handles large multi-hour subtitle files locally',
  'Dedicated Whisper & YouTube caption cleanup toggles',
  'Built-in millisecond timestamp shifter for out-of-sync captions',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is the difference between SRT and WebVTT (.vtt)?',
    answer:
      'SRT uses commas for milliseconds (00:01:02,500) and numbered cues, while WebVTT starts with WEBVTT and uses periods (00:01:02.500) for HTML5 video players.',
  },
  {
    question: 'How does Whisper cleanup help?',
    answer:
      'AI transcribers often emit duplicate adjacent lines, [Music] / ♪ markers, or filler words like "uh" and "um". Toggling cleanup turns messy captions into a clean blog post or LLM-ready transcript.',
  },
  {
    question: 'Can I fix out-of-sync subtitles?',
    answer:
      'Yes. Enter a positive or negative millisecond offset (for example +1500 or -500) to shift every cue timestamp at once.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop a local MP4, WebM, or MOV video',
    body: 'Load recordings directly from disk into the browser player with zero server upload or 100 MB bottleneck.',
  },
  {
    title: 'Trim start/end, crop aspect & tune FPS/colors',
    body: 'Set exact start/end timestamps, choose output width, aspect crop (Original, 16:9, 1:1, 9:16), FPS, and palette color count.',
  },
  {
    title: 'Export watermark-free GIF or WebM',
    body: 'Render animated GIF frames locally with median-cut palette quantization and download immediately with zero watermarks or sign-ups.',
  },
]

export const PRIVACY_INTRO =
  'Screen recordings, product demos, and internal bug videos stay completely on your machine from frame sampling to final GIF encoding.'

export const PRIVACY_POINTS = [
  'Zero cloud uploads — skips the 100 MB / upload-queue bottlenecks of server tools',
  'Pure TypeScript GIF89a encoder with median-cut 256-color palette quantization',
  'Zero corner watermarks, zero export resolution paywalls, and zero account walls',
  'Full user control over trim window, output width, crop ratio, FPS, and palette size',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does exporting a crisp GIF work better locally than on cloud tools?',
    answer:
      'Cloud video-to-GIF tools queue large MP4 uploads, inject watermarks on free plans, or block exports past arbitrary duration limits. Browser frame sampling converts only your selected trim segment locally with zero waiting for server queues.',
  },
  {
    question: 'How do I keep animated GIF file sizes small for GitHub PRs or Slack?',
    answer:
      'Lower FPS to 10–12, set output width to 640px or 720px, and pick 64 or 128 palette colors. That cuts file size drastically while keeping UI text crisp.',
  },
  {
    question: 'What video formats can I load?',
    answer:
      'Any MP4, WebM, or MOV file your browser natively decodes can be trimmed, cropped, and converted into animated GIFs.',
  },
]

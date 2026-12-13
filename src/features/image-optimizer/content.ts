import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop images in bulk',
    body: 'Select or drop multiple PNG, JPEG, WebP, or SVG images at once — no batch limits or per-MB paywalls.',
  },
  {
    title: 'Pick format, quality, and max width',
    body: 'Convert to WebP, JPEG, or PNG, optionally resize wide photos, and let the browser canvas strip all hidden EXIF and GPS location metadata automatically.',
  },
  {
    title: 'Download optimized images',
    body: 'Inspect the exact byte savings per file and download individual files immediately.',
  },
]

export const PRIVACY_INTRO =
  'Smartphone photos embed GPS coordinates, timestamps, and camera serial numbers inside EXIF headers — uploading them to cloud compressors leaks where and when they were taken.'

export const PRIVACY_POINTS = [
  'Redrawing onto a local HTML5 Canvas strips 100% of EXIF, GPS, and camera metadata.',
  'Zero cloud uploads: images are compressed strictly in local browser memory.',
  'No 5-image or 5MB free-tier limits.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this remove GPS location and EXIF metadata?',
    answer:
      'Yes. Rendering the image onto a local HTML5 Canvas and re-encoding it drops all EXIF, IPTC, XMP, and GPS location headers automatically.',
  },
  {
    question: 'Why convert PNG/JPEG to WebP?',
    answer:
      'WebP typically reduces image file sizes by 25–70% at visually identical quality, improving Core Web Vitals (LCP) and page load speed.',
  },
  {
    question: 'Is there a limit on how many images I can optimize?',
    answer:
      'No. Because compression uses your own browser engine instead of a paid backend server, there are no daily quotas.',
  },
]

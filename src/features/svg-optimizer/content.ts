import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste or drop your SVG',
    body: 'Paste raw SVG markup or upload an .svg file from Figma, Illustrator, or Inkscape.',
  },
  {
    title: 'Strip bloat & round paths',
    body: 'Toggle comment removal, metadata stripping, and coordinate decimal precision to shrink file size without visual loss.',
  },
  {
    title: 'Download SVG or Favicon pack',
    body: 'Copy the minified SVG or export 16×16, 32×32, 180×180, 192×192 PNGs and a multi-resolution favicon.ico locally.',
  },
]

export const PRIVACY_INTRO =
  'Unpublished brand logos, UI icons, and app artwork are processed strictly on your own device.'

export const PRIVACY_POINTS = [
  'Pure browser SVG minification and HTML5 Canvas icon rendering',
  'Generates multi-size favicon.ico and Apple/PWA PNGs locally',
  'Zero cloud uploads or temporary file retention',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does rounding path decimals change how my SVG looks?',
    answer:
      'At 2 decimal places, almost all UI icons and logos look pixel-identical while shedding 20–50% of coordinate bytes. You can preview the before/after render side by side.',
  },
  {
    question: 'Can I generate a real favicon.ico from my SVG?',
    answer:
      'Yes. The Favicon Pack section renders your SVG onto an HTML5 Canvas at 16×16, 32×32, 180×180, and 192×192 and packs the 16×16 and 32×32 PNGs into a valid favicon.ico file.',
  },
  {
    question: 'Are Figma or Illustrator layers preserved?',
    answer:
      'Visual paths, fills, strokes, and gradients are preserved while editor-only attributes like data-name, inkscape:*, and XML metadata tags are stripped.',
  },
]

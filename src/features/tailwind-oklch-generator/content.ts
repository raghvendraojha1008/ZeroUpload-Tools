import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick brand HEX color or configure Bento layout',
    body: 'Choose OKLCH @theme Scale to generate Tailwind v4 CSS tokens, or Bento Grid Designer to compose asymmetric spans.',
  },
  {
    title: 'Tune perceptual chroma & responsive column spans',
    body: 'Adjust chroma richness, inspect sRGB fallback vs wide-gamut P3 alerts, or click Bento cards to customize col-span and row-span.',
  },
  {
    title: 'Copy Tailwind v4 @theme CSS or Grid HTML',
    body: 'Export ready-to-paste @theme blocks with OKLCH values + HEX fallbacks, or responsive Tailwind & pure CSS Grid code.',
  },
]

export const PRIVACY_INTRO =
  'Generate modern CSS-first Tailwind v4 design tokens and responsive Bento architectures locally with zero boilerplate installs.'

export const PRIVACY_POINTS = [
  'True perceptual OKLCH 50–950 shade math outputting Tailwind v4 CSS `@theme` syntax directly',
  'Computes safe sRGB fallback hex previews alongside native P3 gamut flags',
  'Interactive Bento Grid composer exporting both Tailwind utilities and vanilla CSS Grid',
  'Connects directly to WCAG 2.2 Palette Contrast Matrix to verify AA/AAA readability',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does Tailwind v4 use @theme and OKLCH instead of tailwind.config.js HEX?',
    answer:
      'Tailwind CSS v4 replaces JavaScript config files with CSS-first `@theme` variables and native `oklch()`, providing perceptually uniform lightness ramps across hues plus wide-gamut P3 color support on modern displays.',
  },
  {
    question: 'What happens if an OKLCH shade sits outside the standard sRGB gamut?',
    answer:
      'This tool flags wide-gamut P3 shades while binary-searching a safe sRGB fallback HEX in comments so you can verify contrast accurately.',
  },
  {
    question: 'Can I audit contrast ratios across my generated scale?',
    answer:
      'Yes! Use the Pipeline link below to pass your hex tokens straight into the WCAG 2.2 Palette Matrix & Auto-Fixer.',
  },
]

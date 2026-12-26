import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Add or paste your brand & surface colors',
    body: 'Enter hex tokens or paste existing CSS variables to populate your design system palette.',
  },
  {
    title: 'Inspect N×N WCAG 2.2 + APCA grid & click Auto-Fix',
    body: 'See every foreground/background pair evaluated for AA (4.5:1), UI/Large (3.0:1), and AAA (7.0:1) plus APCA Lc and color-blindness preview, then snap failing tokens via hue-preserving OKLCH math.',
  },
  {
    title: 'Export compliant CSS custom properties',
    body: 'Copy clean HEX + OKLCH variables ready for Tailwind v4 or CSS stylesheets with zero sign-up.',
  },
]

export const PRIVACY_INTRO =
  'Test and repair full brand color matrices directly in your browser using perceptual OKLCH lightness math.'

export const PRIVACY_POINTS = [
  'N × N multi-token contrast matrix evaluates all pairs simultaneously instead of 1 pair at a time',
  '1-click OKLCH Lightness Auto-Fixer hits exact WCAG 4.5:1 or 7.0:1 targets without shifting brand hue',
  'Built-in Protanopia, Deuteranopia, and Tritanopia color-vision simulation',
  '100% browser-side color math with zero analytics or project uploads',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does the Auto-Fixer use OKLCH instead of HSL?',
    answer:
      'Changing L in legacy HSL shifts perceived brightness unevenly across yellows, blues, and purples. Binary-searching Lightness (L) inside OKLCH finds the nearest compliant shade while holding perceived hue true to your brand.',
  },
  {
    question: 'What contrast ratio does WCAG 2.2 AA require?',
    answer:
      'Normal body text requires at least 4.5:1, large text (18pt/14pt bold) and UI focus/border indicators require 3.0:1, and enhanced AAA requires 7.0:1.',
  },
  {
    question: 'Can I paste existing CSS variables directly?',
    answer:
      'Yes. Click "Import CSS / Hex List" or enter tokens one-by-one — both `--color-name: #hex;` syntax and plain hex lists are supported.',
  },
]

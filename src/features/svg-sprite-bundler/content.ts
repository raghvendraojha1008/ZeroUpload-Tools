import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop or paste multiple .svg icon files',
    body: 'Load an entire folder of UI icons cleanly into browser memory with zero limits.',
  },
  {
    title: 'Choose per-icon color mode & namespace prefix',
    body: 'Keep multi-tone illustrations intact OR convert fills/strokes to currentColor per icon while auto-scoping gradient & clipPath IDs.',
  },
  {
    title: 'Download sprite.svg, icons.d.ts & React <Icon />',
    body: 'Export collision-free SVG symbols alongside TypeScript icon union definitions and a ready-to-use React wrapper.',
  },
]

export const PRIVACY_INTRO =
  'Compile proprietary brand icons and custom product illustrations into production sprites offline in your browser.'

export const PRIVACY_POINTS = [
  'Namespaces every internal id="..." and url(#...) gradient/mask reference to prevent cross-icon style bleed',
  'Per-icon Keep Original Colors vs currentColor toggle solves multi-color SVG corruption',
  'Auto-generates strict TypeScript union types (`icons.d.ts`) and React `<Icon />` TSX component',
  'Zero uploads, zero ads, strips `<script>` tags cleanly',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do gradients disappear or turn black when combining SVGs manually?',
    answer:
      'Design tools like Figma and Illustrator emit generic internal IDs such as id="a" or id="paint0_linear" across every exported icon. When placed into one SVG sprite, duplicate IDs collide. Prefixing internal IDs per symbol resolves this cleanly.',
  },
  {
    question: 'Should every icon be converted to currentColor?',
    answer:
      'Monochrome UI icons (arrows, chevrons, close buttons) work best with currentColor so CSS `text-slate-700` controls color, while multi-tone brand badges should toggle Keep Original Colors.',
  },
  {
    question: 'Can I generate the TypeScript autocomplete union too?',
    answer:
      'Yes! Step 3 generates both `icons.d.ts` with a literal `SpriteIconName` union and a typed React `<Icon name="..." />` component.',
  },
]

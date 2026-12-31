import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Compose linked @graph entities or paste JSON-LD',
    body: 'Choose Organization + WebSite + Article, Product, SoftwareApplication, or FAQPage—or paste existing JSON-LD snippets to validate.',
  },
  {
    title: 'Check Google Rich-Results Required vs Recommended fields',
    body: 'Catch missing offers, author, datePublished, mainEntity, or syntax commas before Google Search Console logs Enhancement errors.',
  },
  {
    title: 'Copy clean <script type="application/ld+json">',
    body: 'Export unified @graph markup wired together via @id references with zero server calls.',
  },
]

export const PRIVACY_INTRO =
  'Draft pre-launch product prices, launch dates, and structured SEO graphs locally without publishing draft URLs to third-party crawlers.'

export const PRIVACY_POINTS = [
  'Emits unified Schema.org `@graph` with cross-referenced `@id` entities (`#organization`, `#website`, `#article`)',
  'Distinguishes Schema.org syntax validity from Google Rich-Results required vs. recommended properties',
  'Built-in paste-to-audit linter strips `<script>` wrappers and catches broken JSON syntax cleanly',
  'Pairs directly with AI Robots.txt Generator and llms.txt Generator',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does @graph with @id outperform multiple separate <script type="application/ld+json"> tags?',
    answer:
      'Linking entities inside `@graph` lets search engines see that your Article or Product explicitly belongs to your `#website` and `#organization` without duplicating publisher logos or social profiles across separate blocks.',
  },
  {
    question: 'Why can valid Schema.org JSON still fail Google Rich Results?',
    answer:
      'Google enforces stricter feature rules—for example, a Product node is valid JSON-LD at schema.org with just `name`, but Google Rich Results requires `offers` or `review`/`aggregateRating` and flags missing recommended fields.',
  },
  {
    question: 'Can I paste existing `<script type="application/ld+json">...</script>` HTML blocks to audit?',
    answer:
      'Yes. Switch to the Audit Existing JSON-LD tab and paste either raw JSON or the full `<script>` tag.',
  },
]

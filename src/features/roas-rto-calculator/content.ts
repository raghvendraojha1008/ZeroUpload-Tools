import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Enter SKU price, COGS & forward/reverse freight',
    body: 'Input selling price, inclusive tax %, COGS, packaging, and both forward and reverse courier penalties.',
  },
  {
    title: 'Set COD share %, RTO decay % & ad-tax ITC',
    body: 'Configure realistic Prepaid vs. Cash-on-Delivery split, COD RTO %, customer return %, and whether you claim GST Input Tax Credit on ad spend.',
  },
  {
    title: 'Target true Platform ROAS & compare RTO scenarios',
    body: 'See the exact Platform-Reported ROAS needed in Meta/Google Ads Manager to break even on delivered cash, plus a 0%–40% RTO stress table.',
  },
]

export const PRIVACY_INTRO =
  'Model unit margins, shipping contracts, and ad scaling caps locally with zero store-analytics logins.'

export const PRIVACY_POINTS = [
  'Exposes the flaw of naive `1 / Gross Margin` ROAS calculators that ignore COD Return-to-Origin losses',
  'Separates Delivered MER from Platform-Reported ROAS so ad budgets scale safely',
  'Includes forward + reverse freight penalties and ad-spend GST Input Tax Credit (ITC) toggle',
  'Zero uploads, zero ads, instant 0%–40% COD RTO sensitivity matrix',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why is Platform-Reported Break-Even ROAS higher than Delivered MER?',
    answer:
      'Ad platforms credit a conversion as soon as checkout completes, even if 20–30% of COD orders fail delivery (RTO). You pay ad spend, packaging, and round-trip shipping on failed orders without collecting revenue—requiring a higher platform ROAS just to break even.',
  },
  {
    question: 'Should I enable "Claim Ad Tax ITC"?',
    answer:
      'If your business is GST/VAT registered and offsets the 18% GST billed on Meta/Google invoices against output tax liability, enable ITC. If you cannot offset it, leave ITC off because ad spend effectively costs 1.18x.',
  },
  {
    question: 'How does reducing COD RTO% impact Max Allowable CPA?',
    answer:
      'Check the 5-row sensitivity table: dropping COD RTO from 30% to 10% immediately boosts your sustainable customer acquisition cost budget without raising retail prices.',
  },
]

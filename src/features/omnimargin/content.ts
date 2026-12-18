import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick a category preset or enter your product unit costs',
    body: 'Set retail price, manufacturing COGS, inbound freight, packaging, weight, and box dimensions.',
  },
  {
    title: 'Compare Amazon FBA, TikTok Shop, Shopify D2C, Etsy & Walmart side-by-side',
    body: 'See exact platform referral fees, dimensional weight fulfillment, payment processing, return impact, ad spend (ACoS/ROAS), and net margin per unit.',
  },
  {
    title: 'Use the Reverse Target Price Solver',
    body: 'Enter your desired net dollar profit or target profit margin % to calculate the exact retail listing price required on every marketplace.',
  },
]

export const PRIVACY_INTRO =
  'Unit COGS, supplier pricing, ad ROAS targets, and marketplace margins are core business trade secrets — calculating them locally keeps your pricing strategy confidential.'

export const PRIVACY_POINTS = [
  'All 5 marketplace fee models and the binary-search Reverse Price Solver run 100% locally in your browser.',
  'Draft inputs persist only in your browser localStorage (clearable anytime) — zero server uploads.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which marketplaces are compared?',
    answer:
      'Amazon FBA (referral fee, dimensional weight fulfillment, storage, ACoS, returns), TikTok Shop (6% commission, payment fee, creator affiliate), Shopify D2C (Shopify Payments, 3PL fulfillment, target ROAS), Etsy (listing, transaction, payment, optional Offsite Ads), and Walmart WFS.',
  },
  {
    question: 'How does the Reverse Target Price Solver work?',
    answer:
      'Given a target net profit (e.g. $12/unit) or target margin (e.g. 30%), the solver runs a 40-step binary search across each marketplace’s tiered fee rules to find the exact minimum listing price needed.',
  },
]

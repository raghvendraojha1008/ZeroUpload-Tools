import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Build your signature or paste HTML email CSS',
    body: 'Choose Visual Signature Builder for Gmail/Outlook signatures OR switch to HTML CSS Inliner to flatten <style> tags onto inline style="" attributes.',
  },
  {
    title: 'Customize layout, accent colors & zero-promo options',
    body: 'Pick Compact Card, Minimal Classic, or Bold Banner templates, preview light/dark envelopes, and remove all third-party promotional footers.',
  },
  {
    title: 'Copy Rendered Signature straight into Gmail/Outlook',
    body: 'Click "Copy Rendered Signature" to paste formatted clickable links directly into Gmail or Outlook signature settings, or copy clean inline HTML.',
  },
]

export const PRIVACY_INTRO =
  'Create clean corporate signatures and inline private email templates completely in your browser with zero tracking pixels or backlinks.'

export const PRIVACY_POINTS = [
  'Zero "Created with..." watermarks, backlinks, or monthly team seat paywalls',
  'Nested Outlook-safe <table> inline CSS prevents Gmail/Outlook layout breaking',
  'Built-in <style>-to-inline CSS flattener for email HTML developers',
  '100% browser-local rendering — contact details stay on your machine',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I paste the signature into Gmail or Outlook without losing links?',
    answer:
      'Click "Copy Rendered Signature" (which copies rich text/html to your clipboard), then open Gmail Settings -> Signature or Outlook Settings -> Mail -> Compose and Reply and press Ctrl+V / Cmd+V.',
  },
  {
    question: 'Why does the generator use nested HTML tables instead of CSS Flexbox?',
    answer:
      'Desktop versions of Microsoft Outlook use the Word HTML rendering engine, which ignores Flexbox and CSS Grid. Nested tables with inline CSS render consistently across Gmail, Apple Mail, and Outlook.',
  },
  {
    question: 'What does the HTML CSS Inliner tab do?',
    answer:
      'Many email clients strip <head> and <style> blocks completely. The Inliner resolves tag, class, and ID selectors directly into each element’s inline style="..." attribute locally.',
  },
]

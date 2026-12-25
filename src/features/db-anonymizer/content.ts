import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste or drop a SQL, JSON, or CSV dump',
    body: 'Drop a staging export or paste INSERT statements / JSON arrays directly into your browser. Zero bytes are ever uploaded.',
  },
  {
    title: 'Set a consistency seed & active fields',
    body: 'Every identical email, phone, PAN, Aadhaar, or IP maps deterministically to the same fake value across every table — keeping joins and foreign keys intact.',
  },
  {
    title: 'Download your safe staging dump',
    body: 'Copy or download the anonymized file and verify the masked mapping preview before sharing with developers or QA teams.',
  },
]

export const PRIVACY_INTRO =
  'Production database dumps contain real customer emails, phones, PANs, and IP addresses that violate DPDP and GDPR if shared unmasked in staging or dev environments.'

export const PRIVACY_POINTS = [
  'Deterministic FNV-1a hashing runs 100% locally in your browser memory with zero network calls.',
  'Mapping previews mask the original values so screenshots stay safe to share.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does this preserve foreign keys and relationships across tables?',
    answer:
      'Yes. Because each unique value is hashed with your consistency seed, the same real email or phone number produces the exact same fake value everywhere in the dump.',
  },
  {
    question: 'Why are generated emails using @example.test?',
    answer:
      '.test is an RFC 2606 reserved top-level domain guaranteed never to deliver mail — so test scripts will never accidentally email real strangers.',
  },
  {
    question: 'Can I anonymize custom company or user names?',
    answer:
      'Yes. Add comma-separated names or IDs in the Custom Terms box and they will be replaced consistently with ANON_XXXXX tokens.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste text or drop a file',
    body: 'Paste client notes, invoices, CSV rows, or chat logs — or upload a .txt, .csv, .json, .md, or .log file. Everything stays inside browser memory.',
  },
  {
    title: 'Pick your detectors & redaction style',
    body: 'Toggle India and global PII rules (Aadhaar, PAN, GSTIN, IFSC, UPI, cards, phone, email, IPv4), add custom client or patient names, and switch between [LABEL], Partial Mask, or ██████.',
  },
  {
    title: 'Export scrubbed output & proof certificate',
    body: 'Copy or download the clean file, then open the Proof Certificate tab to print a PDF or export a JSON log containing only SHA-256 hashes and entity counts.',
  },
]

export const PRIVACY_INTRO =
  'Clinics, chartered accountants, HR teams, and legal offices handle sensitive client documents that cannot be uploaded to random cloud AI tools.'

export const PRIVACY_POINTS = [
  'All regex detection, Luhn card checks, and SHA-256 hashing run 100% locally in your browser with zero server uploads.',
  'The Proof Certificate stores only cryptographic hashes and counts — zero raw personal data is recorded or transmitted.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does any personal data get uploaded to a server?',
    answer:
      'No. PII Shield runs completely client-side in your browser memory. Even if you disconnect your internet after loading the page, redaction and SHA-256 proof generation continue working.',
  },
  {
    question: 'How is PII Shield different from Prompt PII Vault?',
    answer:
      'Prompt PII Vault is designed for developers pasting code/JWTs/API keys into LLMs and restoring placeholders afterward. PII Shield is built for permanent compliance scrubbing of business documents (Aadhaar, PAN, GSTIN, IFSC, UPI, cards, phones, emails) with an audit-ready SHA-256 Proof Certificate.',
  },
  {
    question: 'Can I also redact screenshots and ID cards?',
    answer:
      'Yes. Pair this page with our built-in Screenshot & PII Redactor (/tools/image-redactor) for blacking out or blurring sensitive regions on PNG/JPG images locally.',
  },
  {
    question: 'Does this guarantee legal compliance with India’s DPDP Act?',
    answer:
      'No. PII Shield is a technical data-minimization and operational logging utility. Always review redacted files before external sharing and consult a qualified legal advisor for statutory compliance.',
  },
]

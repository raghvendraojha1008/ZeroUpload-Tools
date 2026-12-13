import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Choose Generic HMAC or a webhook preset',
    body: 'Select Generic HMAC (SHA-256/512/384/1) or pick GitHub (X-Hub-Signature-256), Stripe (Stripe-Signature t=...,v1=...), or Shopify (Base64 HMAC).',
  },
  {
    title: 'Enter your webhook secret and raw body',
    body: 'Paste your signing secret (e.g. whsec_...) and the exact raw request payload. Signing happens locally via crypto.subtle.',
  },
  {
    title: 'Verify an incoming signature header',
    body: 'Paste the signature header from a failed webhook delivery to run a constant-time comparison and pinpoint mismatches immediately.',
  },
]

export const PRIVACY_INTRO =
  'Webhook signing secrets (like Stripe whsec_ keys or GitHub webhook secrets) allow anyone who possesses them to forge valid webhook events against your production API.'

export const PRIVACY_POINTS = [
  'HMAC signing uses the browser native WebCrypto API (crypto.subtle.sign) locally.',
  'Your signing secrets and webhook payloads never leave your machine.',
  'Constant-time string comparison runs strictly in local memory.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does Stripe webhook verification need a timestamp?',
    answer:
      'Stripe signs the concatenation of "<timestamp>.<raw_json_body>" using HMAC-SHA256, and formats the Stripe-Signature header as "t=<timestamp>,v1=<hex_signature>". Our Stripe preset builds that exact signed payload for you.',
  },
  {
    question: 'Why do GitHub and Shopify signatures look different?',
    answer:
      'GitHub sends hex-encoded HMAC-SHA256 prefixed with "sha256=" in X-Hub-Signature-256, while Shopify sends Base64-encoded HMAC-SHA256 in X-Shopify-Hmac-Sha256. Switching presets handles both formats automatically.',
  },
  {
    question: 'Is my whsec_ or API secret safe here?',
    answer:
      'Yes. This page makes zero network calls during signing or verification — everything is computed by your own browser via window.crypto.subtle.',
  },
  {
    question: 'Why might my production webhook verification fail even when the secret is right?',
    answer:
      'The most common bug is parsing and re-stringifying the JSON body before verifying HMAC. Always verify against the exact raw request body bytes, preserving whitespace and key order.',
  },
]

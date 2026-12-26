import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Enter Apple Team ID + Bundle ID & Android SHA-256 keys',
    body: 'Build both Universal Links (AASA) and Android App Links (assetlinks.json) side by side with automatic SHA-256 colon normalization.',
  },
  {
    title: 'Verify syntax, Team ID prefix & hosting header rules',
    body: 'Catch missing 10-character Apple Team ID prefixes, malformed 32-byte SHA-256 digests, and redirect/MIME pitfalls before shipping.',
  },
  {
    title: 'Download extensionless AASA, assetlinks.json & server snippets',
    body: 'Save files with exact required names (no .json suffix on Apple AASA) alongside Nginx, Vercel, and Cloudflare header rules.',
  },
]

export const PRIVACY_INTRO =
  'Configure private mobile app bundle IDs, signing keystore fingerprints, and deep-link route maps completely offline.'

export const PRIVACY_POINTS = [
  'Combines both iOS AASA and Android assetlinks.json in one workspace',
  'Automatically formats raw keytool/Play Console SHA-256 strings into valid AA:BB:... colon form',
  'Includes Nginx, Vercel vercel.json, and Cloudflare _headers configs preventing silent 301/text-plain failures',
  'Zero uploads, zero ads, zero developer sign-ups',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does apple-app-site-association fail even when valid JSON is uploaded?',
    answer:
      'Apple requires exact HTTP 200 OK responses with Content-Type: application/json, zero HTTP redirects (such as apex-to-www 301s), and no .json file extension in /.well-known/apple-app-site-association.',
  },
  {
    question: 'Can I include multiple SHA-256 fingerprints in assetlinks.json?',
    answer:
      'Yes. Production Google Play App Signing keys differ from local debug keystores. Add both fingerprints one per line so deep links verify in local testing and Play Store builds.',
  },
  {
    question: 'What is the difference between modern components and legacy paths in AASA?',
    answer:
      'iOS 13+ introduced the components array supporting query-parameter matching and pattern exclusions while retaining compatibility via applinks details.',
  },
]

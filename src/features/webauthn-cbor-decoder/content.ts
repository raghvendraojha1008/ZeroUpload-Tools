import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste CBOR or AttestationObject',
    body: 'Paste any Hex, Base64, or Base64URL CBOR payload or WebAuthn attestationObject.',
  },
  {
    title: 'Or trigger a live Passkey',
    body: 'Click Test Passkey in Browser to run a real navigator.credentials.create() call and inspect your device response immediately.',
  },
  {
    title: 'Inspect flags & JWK',
    body: 'Verify UP/UV/BE/BS flags, AAGUID, Credential ID, and the COSE public key converted into standard JWK format.',
  },
]

export const PRIVACY_INTRO =
  'WebAuthn credentials, AAGUIDs, and FIDO2 public keys are decoded purely in browser memory with zero telemetry.'

export const PRIVACY_POINTS = [
  'Pure TypeScript RFC 8949 CBOR + COSE-to-JWK parser',
  'Works offline with zero server round-trips',
  'Safe for staging and production passkey debugging',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is inside a WebAuthn attestationObject?',
    answer:
      'It is a CBOR-encoded map containing fmt (attestation format), attStmt, and authData—which packs the 32-byte RP ID SHA-256 hash, authenticator flags, signCount, AAGUID, Credential ID, and the COSE public key.',
  },
  {
    question: 'What do UP, UV, BE, and BS flags mean?',
    answer:
      'UP = User Present, UV = User Verified (biometric/PIN), BE = Backup Eligible (multi-device passkey), and BS = Backed Up state.',
  },
  {
    question: 'Can I decode generic non-WebAuthn CBOR payloads too?',
    answer:
      'Yes. Any valid Hex, Base64, or Base64URL CBOR payload is decoded into readable JSON with hex byte-string previews.',
  },
]

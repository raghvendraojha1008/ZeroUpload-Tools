import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste a SAMLResponse, SAMLRequest, or redirect URL',
    body: 'Paste Base64 SAML, URL-encoded + DEFLATE-compressed SAMLRequest, or raw XML directly from your browser network tab.',
  },
  {
    title: 'Inspect extracted SSO claims & pretty XML',
    body: 'View Issuer, NameID, Audience, NotBefore / NotOnOrAfter timestamps, and SAML Attribute values immediately alongside formatted XML.',
  },
]

export const PRIVACY_INTRO =
  'Corporate SAML assertions contain user emails, employee IDs, SSO roles, and identity provider metadata — pasting them into ad-heavy online SAML tools risks exposing enterprise auth tokens.'

export const PRIVACY_POINTS = [
  'Base64 decoding and native DecompressionStream("deflate-raw") run 100% in your browser.',
  'Zero network calls: works completely offline with enterprise SSO payloads.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do SAMLRequest redirect URLs fail in basic Base64 decoders?',
    answer:
      'HTTP-Redirect binding SAMLRequests are URL-encoded, Base64-encoded, AND raw-DEFLATE compressed. Our decoder automatically unwraps all three layers locally using the browser’s native DecompressionStream API.',
  },
  {
    question: 'Are my SAML assertions ever logged or sent to a server?',
    answer:
      'Never. Decoding happens strictly inside your browser tab with zero outbound requests.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop your .har network capture',
    body: 'Export a HAR file from Chrome, Firefox, or Edge DevTools (Network tab → Export HAR) and drop it into the browser.',
  },
  {
    title: 'Choose what secrets to scrub',
    body: 'Toggle redaction for Authorization/Bearer headers, Cookies & Set-Cookie, sensitive URL query parameters (?token=, ?api_key=), POST bodies, and server IPs.',
  },
  {
    title: 'Download sanitized HAR or copy cURL',
    body: 'Export a clean .har file safe to attach to GitHub issues or vendor support tickets, or copy any individual request as a redacted cURL command.',
  },
]

export const PRIVACY_INTRO =
  'A raw browser .har file contains your live session cookies, OAuth tokens, and passwords in plain text — uploading it to an online HAR analyzer hands over your active logins.'

export const PRIVACY_POINTS = [
  'HAR parsing and deep-clone redaction happen 100% locally in your browser tab.',
  'Your cookies, Bearer tokens, and API keys never touch any external server.',
  'Verifiable in DevTools: 0 network requests are made while scrubbing.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why should I sanitize a HAR file before sharing it?',
    answer:
      'When you export a HAR file from Chrome or Firefox DevTools, it records every request header, response header, and cookie — including live Authorization Bearer tokens, session IDs, and API keys. Anyone who opens that HAR file could impersonate your session.',
  },
  {
    question: 'Which headers and parameters are automatically redacted?',
    answer:
      'The sanitizer scrubs Authorization, Proxy-Authorization, X-API-Key, X-Auth-Token, X-CSRF-Token, Cookie, Set-Cookie headers, cookie arrays, and query parameters like token, access_token, api_key, secret, password, and sig.',
  },
  {
    question: 'Will the sanitized HAR still open in Chrome DevTools or HAR viewers?',
    answer:
      'Yes. All structural HAR fields (log.entries, timings, status codes, URLs, and header names) are preserved; only sensitive values are replaced with "[REDACTED]".',
  },
  {
    question: 'Can I extract a single request as cURL?',
    answer:
      'Yes. Every parsed entry includes a one-click Copy cURL button using the already-redacted headers and URL.',
  },
]

import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Select email providers or paste existing TXT records',
    body: 'Check senders like Google Workspace, Microsoft 365, SES, or Mailchimp, OR paste existing DNS SPF/DMARC strings to audit immediately.',
  },
  {
    title: 'Verify RFC 7208 10-Lookup budget & DMARC policy',
    body: 'Watch the live DNS lookup ceiling meter so nested includes never cross 10 lookups and break domain email delivery.',
  },
  {
    title: 'Copy TXT host + record values with zero email gates',
    body: 'Copy ready-to-paste DNS TXT rows straight into Cloudflare, Route 53, or Namecheap without handing over corporate emails or phone numbers.',
  },
]

export const PRIVACY_INTRO =
  'Design and debug domain authentication DNS records locally without lead-generation email gates or $20+/mo vendor dashboards.'

export const PRIVACY_POINTS = [
  'Counts nested RFC 7208 SPF DNS lookups live (Google Workspace = 3, M365 = 2, Mailchimp = 2) before PermError breaks delivery',
  'Catches multiple-SPF record bugs, deprecated `ptr`, and unsafe `+all` misconfigurations',
  'Generates staged DMARC (`p=none` -> `quarantine` -> `reject`) with `sp=` subdomain protection',
  'Zero corporate email gate, zero login, 100% client-side',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does having >10 SPF DNS lookups break all email delivery?',
    answer:
      'RFC 7208 enforces a hard ceiling of 10 DNS-querying mechanisms (`include`, `a`, `mx`, `ptr`, `exists`, `redirect`) including nested lookups inside SaaS providers. Exceeding 10 causes receiving mail servers to return `PermError` and reject or spam-folder legitimate messages.',
  },
  {
    question: 'Can I publish two separate SPF TXT records if I use both Google Workspace and Mailchimp?',
    answer:
      'No! Publishing two `v=spf1` records invalidates both under RFC 7208. Combine all `include:` domains inside a single TXT record ending with `~all` or `-all`.',
  },
  {
    question: 'What DMARC policy should I start with?',
    answer:
      'Begin with `p=none; rua=mailto:dmarc@yourdomain.com;` for 2–4 weeks to verify every legitimate sender is DKIM/SPF aligned, then advance safely to `p=quarantine` and `p=reject`.',
  },
]

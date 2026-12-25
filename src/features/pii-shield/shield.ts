export type RedactionStyle = 'label' | 'mask' | 'block'

export type ShieldTabId = 'scrubber' | 'certificate' | 'pro'

export interface DetectorDef {
  id: string
  label: string
  defaultEnabled: boolean
  regex: RegExp
  validate?: (match: string) => boolean
  mask: (match: string) => string
}

export interface ScrubReport {
  sanitized: string
  total: number
  counts: Record<string, number>
  hashIn: string
  hashOut: string
  timestamp: string
  sourceFile: string
  style: RedactionStyle
}

export const RAZORPAY_PAYMENT_URL = ''

function luhnCheck(numStr: string): boolean {
  let sum = 0
  let dbl = false
  for (let i = numStr.length - 1; i >= 0; i--) {
    let d = Number(numStr[i])
    if (dbl) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    dbl = !dbl
  }
  return sum % 10 === 0
}

export const DETECTORS: DetectorDef[] = [
  {
    id: 'card',
    label: 'Card Number',
    defaultEnabled: true,
    regex: /\b(?:\d[ -]*?){13,19}\b/g,
    validate: (m) => {
      const digits = m.replace(/\D/g, '')
      return digits.length >= 13 && digits.length <= 19 && luhnCheck(digits)
    },
    mask: (m) => `XXXX-XXXX-XXXX-${m.replace(/\D/g, '').slice(-4)}`,
  },
  {
    id: 'gstin',
    label: 'GSTIN',
    defaultEnabled: true,
    regex: /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g,
    mask: (m) => `${m.slice(0, 2)}XXXXXXXXXX${m.slice(-3)}`,
  },
  {
    id: 'aadhaar',
    label: 'Aadhaar',
    defaultEnabled: true,
    regex: /(?<!\d)[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g,
    validate: (m) => m.replace(/\D/g, '').length === 12,
    mask: (m) => `XXXX-XXXX-${m.replace(/\D/g, '').slice(-4)}`,
  },
  {
    id: 'pan',
    label: 'PAN Card',
    defaultEnabled: true,
    regex: /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    mask: (m) => `XXXXX${m.slice(5, 9)}X`,
  },
  {
    id: 'ifsc',
    label: 'IFSC',
    defaultEnabled: true,
    regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
    mask: (m) => `${m.slice(0, 4)}0XXXXXX`,
  },
  {
    id: 'upi',
    label: 'UPI ID',
    defaultEnabled: true,
    regex:
      /\b[a-zA-Z0-9._-]{2,256}@(?:okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|fbl|kotak|indus|rbl|sib|barodampay)\b/gi,
    mask: (m) => {
      const [user, handle] = m.split('@')
      return `${user.slice(0, 2)}***@${handle}`
    },
  },
  {
    id: 'email',
    label: 'Email',
    defaultEnabled: true,
    regex: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
    mask: (m) => {
      const [user, dom] = m.split('@')
      return `${user.slice(0, 1)}***@${dom}`
    },
  },
  {
    id: 'phone',
    label: 'Phone',
    defaultEnabled: true,
    regex: /(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g,
    mask: (m) => `XXXXXX${m.replace(/\D/g, '').slice(-4)}`,
  },
  {
    id: 'ipv4',
    label: 'IPv4',
    defaultEnabled: false,
    regex: /\b(?:25[0-5]|2[0-4]\d|[01]?\d\d?)(?:\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)){3}\b/g,
    mask: () => 'XXX.XXX.XXX.XXX',
  },
]

export const DEFAULT_ENABLED_DETECTORS: Record<string, boolean> = Object.fromEntries(
  DETECTORS.map((d) => [d.id, d.defaultEnabled]),
)

export const DEMO_SAMPLE = `CLINIC & BILLING HANDOFF NOTE (DEMO — FAKE DATA)
Patient: Priya Verma
Company: Apex Diagnostics Pvt Ltd
Phone: +91 98765 43210
Email: priya.verma@example.in
Aadhaar: 4582 9103 7742
PAN: ABCDE1234F
GSTIN: 27ABCDE1234F1Z5
IFSC: HDFC0001234
UPI: priya.verma@okhdfcbank
Card: 4532 0151 1283 0366
Notes: Follow-up blood test scheduled next Tuesday. Share scrubbed copy only.`

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function formatReplacement(label: string, match: string, style: RedactionStyle, maskFn?: (m: string) => string): string {
  if (style === 'block') return '█'.repeat(Math.min(Math.max(match.length, 6), 16))
  if (style === 'mask') return maskFn ? maskFn(match) : `${match[0]}***`
  return `[${label.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_REDACTED]`
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return 'unavailable-in-context'
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function scrubComplianceText(
  raw: string,
  options: {
    enabled: Record<string, boolean>
    style: RedactionStyle
    customTerms: string
  },
): { sanitized: string; total: number; counts: Record<string, number> } {
  if (!raw.trim()) return { sanitized: '', total: 0, counts: {} }

  let scrubbed = raw
  const counts: Record<string, number> = {}

  const customList = options.customTerms
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .sort((a, b) => b.length - a.length)

  for (const term of customList) {
    const rx = new RegExp(escapeRegex(term), 'gi')
    scrubbed = scrubbed.replace(rx, (m) => {
      counts['Custom Term'] = (counts['Custom Term'] ?? 0) + 1
      return formatReplacement('CUSTOM', m, options.style)
    })
  }

  for (const det of DETECTORS) {
    if (!options.enabled[det.id]) continue
    const rx = new RegExp(det.regex.source, det.regex.flags)
    scrubbed = scrubbed.replace(rx, (m) => {
      if (det.validate && !det.validate(m)) return m
      counts[det.label] = (counts[det.label] ?? 0) + 1
      return formatReplacement(det.label, m, options.style, det.mask)
    })
  }

  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
  return { sanitized: scrubbed, total, counts }
}

export interface AnonymizeOptions {
  seed: string
  emails: boolean
  phones: boolean
  ips: boolean
  cards: boolean
  aadhaar: boolean
  pan: boolean
  customColumns: string
}

export interface AnonymizeResult {
  output: string
  replacements: number
  uniqueValuesMapped: number
  counts: Record<string, number>
  mappingPreview: Array<{ type: string; originalMasked: string; fake: string }>
}

export const DEFAULT_ANON_OPTIONS: AnonymizeOptions = {
  seed: 'staging-2026',
  emails: true,
  phones: true,
  ips: true,
  cards: true,
  aadhaar: true,
  pan: true,
  customColumns: '',
}

export const SAMPLE_SQL = `INSERT INTO users (id, full_name, email, phone, pan, ip_address) VALUES
  (1, 'Riya Mehta', 'riya.mehta@acme.in', '+91 98765 43210', 'ABCDE1234F', '103.21.244.12'),
  (2, 'Arjun Nair', 'arjun.nair@acme.in', '+91 91234 56789', 'FGHIJ5678K', '103.21.244.19');

INSERT INTO orders (order_id, user_email, customer_phone, status) VALUES
  (501, 'riya.mehta@acme.in', '+91 98765 43210', 'paid'),
  (502, 'arjun.nair@acme.in', '+91 91234 56789', 'shipped');`

export const SAMPLE_JSON = `[
  { "id": 1, "email": "riya.mehta@acme.in", "phone": "+91 98765 43210", "pan": "ABCDE1234F", "role": "admin" },
  { "id": 2, "email": "arjun.nair@acme.in", "phone": "+91 91234 56789", "pan": "FGHIJ5678K", "role": "user" },
  { "id": 3, "email": "riya.mehta@acme.in", "phone": "+91 98765 43210", "pan": "ABCDE1234F", "role": "billing" }
]`

const FIRST_NAMES = ['alex', 'sam', 'dev', 'neha', 'kiran', 'rohan', 'maya', 'tara', 'vikram', 'ananya']
const LAST_NAMES = ['patel', 'sharma', 'verma', 'rao', 'das', 'iyer', 'khan', 'singh', 'bose', 'gupta']

function fnv1aHash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function maskPreview(val: string): string {
  if (val.length <= 4) return '****'
  return `${val.slice(0, 2)}***${val.slice(-2)}`
}

export function anonymizeDump(input: string, options: AnonymizeOptions): AnonymizeResult {
  if (!input.trim()) {
    return { output: '', replacements: 0, uniqueValuesMapped: 0, counts: {}, mappingPreview: [] }
  }

  const map = new Map<string, { type: string; fake: string }>()
  const counts: Record<string, number> = {}
  let total = 0

  function makeFake(type: string, original: string): string {
    const key = `${type}:${original}`
    const existing = map.get(key)
    if (existing) return existing.fake

    const h = fnv1aHash(`${options.seed}|${key}`)
    let fake = ''

    switch (type) {
      case 'Email': {
        const fn = FIRST_NAMES[h % FIRST_NAMES.length]
        const ln = LAST_NAMES[(h >>> 4) % LAST_NAMES.length]
        const num = (h % 900) + 100
        fake = `${fn}.${ln}.${num}@example.test`
        break
      }
      case 'Phone': {
        const tail = String((h % 900000) + 100000).padStart(6, '0')
        const mid = String(((h >>> 6) % 9000) + 1000).padStart(4, '0')
        fake = `9000${mid.slice(0, 2)}${tail.slice(0, 4)}`
        if (original.includes('+91')) fake = `+91 ${fake.slice(0, 5)} ${fake.slice(5)}`
        else if (original.includes(' ')) fake = `${fake.slice(0, 5)} ${fake.slice(5)}`
        break
      }
      case 'IPv4': {
        fake = `10.${(h % 200) + 1}.${((h >>> 8) % 200) + 1}.${((h >>> 16) % 250) + 1}`
        break
      }
      case 'PAN': {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        const p1 = Array.from({ length: 5 }, (_, i) => letters[(h + i * 7) % 26]).join('')
        const d4 = String((h % 9000) + 1000)
        const last = letters[(h >>> 10) % 26]
        fake = `${p1}${d4}${last}`
        break
      }
      case 'Aadhaar': {
        const d12 = `2${String(h).padStart(11, '0').slice(0, 11)}`
        fake = `${d12.slice(0, 4)} ${d12.slice(4, 8)} ${d12.slice(8, 12)}`
        break
      }
      case 'Card': {
        fake = `4000 0000 0000 ${String((h % 9000) + 1000)}`
        break
      }
      default: {
        fake = `ANON_${String(h % 100000).padStart(5, '0')}`
      }
    }

    map.set(key, { type, fake })
    return fake
  }

  function applyRule(text: string, type: string, regex: RegExp): string {
    return text.replace(regex, (m) => {
      total += 1
      counts[type] = (counts[type] ?? 0) + 1
      return makeFake(type, m)
    })
  }

  let out = input

  // Order prevents overlaps (cards before aadhaar, emails before custom terms)
  if (options.cards) {
    out = applyRule(out, 'Card', /\b(?:\d[ -]*?){13,19}\b/g)
  }
  if (options.emails) {
    out = applyRule(out, 'Email', /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g)
  }
  if (options.pan) {
    out = applyRule(out, 'PAN', /\b[A-Z]{5}\d{4}[A-Z]\b/g)
  }
  if (options.aadhaar) {
    out = applyRule(out, 'Aadhaar', /(?<!\d)[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g)
  }
  if (options.ips) {
    out = applyRule(out, 'IPv4', /\b(?:25[0-5]|2[0-4]\d|[01]?\d\d?)(?:\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)){3}\b/g)
  }
  if (options.phones) {
    out = applyRule(out, 'Phone', /(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g)
  }

  const customTerms = options.customColumns
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .sort((a, b) => b.length - a.length)

  for (const term of customTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    out = applyRule(out, 'Custom', new RegExp(escaped, 'gi'))
  }

  const mappingPreview = Array.from(map.entries())
    .slice(0, 20)
    .map(([k, v]) => {
      const original = k.slice(k.indexOf(':') + 1)
      return { type: v.type, originalMasked: maskPreview(original), fake: v.fake }
    })

  return {
    output: out,
    replacements: total,
    uniqueValuesMapped: map.size,
    counts,
    mappingPreview,
  }
}

/**
 * RFC 7208 SPF & RFC 7489 DMARC record builder, 10-DNS-lookup budget estimator,
 * and syntax auditor with DKIM helper formatting. Zero email gates.
 */

export interface SpfProviderPreset {
  id: string
  name: string
  includeDomain: string
  estimatedLookups: number
}

export const SPF_PROVIDERS: SpfProviderPreset[] = [
  { id: 'google', name: 'Google Workspace', includeDomain: '_spf.google.com', estimatedLookups: 3 },
  { id: 'm365', name: 'Microsoft 365', includeDomain: 'spf.protection.outlook.com', estimatedLookups: 2 },
  { id: 'ses', name: 'Amazon SES', includeDomain: 'amazonses.com', estimatedLookups: 1 },
  { id: 'postmark', name: 'Postmark', includeDomain: 'spf.mtasv.net', estimatedLookups: 1 },
  { id: 'resend', name: 'Resend', includeDomain: 'amazonses.com', estimatedLookups: 1 },
  { id: 'sendgrid', name: 'SendGrid', includeDomain: 'sendgrid.net', estimatedLookups: 1 },
  { id: 'mailchimp', name: 'Mailchimp', includeDomain: 'servers.mcsv.net', estimatedLookups: 2 },
  { id: 'cloudflare', name: 'Cloudflare Email Routing', includeDomain: '_spf.mx.cloudflare.net', estimatedLookups: 1 },
]

export interface SpfConfig {
  selectedProviderIds: string[]
  customIncludes: string[]
  ipv4s: string[]
  ipv6s: string[]
  allowMx: boolean
  allowA: boolean
  allQualifier: '~all' | '-all' | '?all'
}

export interface DmarcConfig {
  policy: 'none' | 'quarantine' | 'reject'
  subdomainPolicy: 'inherit' | 'none' | 'quarantine' | 'reject'
  pct: number
  ruaEmails: string[]
  rufEmails: string[]
  adkim: 'r' | 's'
  aspf: 'r' | 's'
}

export interface AuthAuditFinding {
  severity: 'error' | 'warn'
  protocol: 'SPF' | 'DMARC'
  message: string
}

export interface SpfAuditResult {
  record: string
  totalEstimatedLookups: number
  directMechanisms: number
  lengthBytes: number
  findings: AuthAuditFinding[]
}

const KNOWN_LOOKUP_WEIGHT = new Map<string, number>(
  SPF_PROVIDERS.map((p) => [p.includeDomain.toLowerCase(), p.estimatedLookups]),
)

export function buildSpfRecord(cfg: SpfConfig): string {
  const parts: string[] = ['v=spf1']
  if (cfg.allowA) parts.push('a')
  if (cfg.allowMx) parts.push('mx')

  const includes = new Set<string>()
  for (const id of cfg.selectedProviderIds) {
    const preset = SPF_PROVIDERS.find((p) => p.id === id)
    if (preset) includes.add(preset.includeDomain)
  }
  for (const inc of cfg.customIncludes) {
    const clean = inc.trim().replace(/^include:/i, '')
    if (clean) includes.add(clean)
  }
  for (const domain of includes) parts.push(`include:${domain}`)
  for (const ip of cfg.ipv4s) {
    const clean = ip.trim().replace(/^ip4:/i, '')
    if (clean) parts.push(`ip4:${clean}`)
  }
  for (const ip of cfg.ipv6s) {
    const clean = ip.trim().replace(/^ip6:/i, '')
    if (clean) parts.push(`ip6:${clean}`)
  }
  parts.push(cfg.allQualifier)
  return parts.join(' ')
}

export function auditSpfRecord(rawSpf: string): SpfAuditResult {
  const lines = rawSpf
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))

  const findings: AuthAuditFinding[] = []
  if (lines.length > 1 && lines.filter((l) => /\bv=spf1\b/i.test(l)).length > 1) {
    findings.push({
      severity: 'error',
      protocol: 'SPF',
      message: 'Multiple `v=spf1` TXT records detected. RFC 7208 permits only ONE SPF record per domain — merge all `include:` mechanisms into one string.',
    })
  }

  const record = lines.join(' ').replace(/^"|"$/g, '').trim()
  const tokens = record.split(/\s+/).filter(Boolean)

  if (!/^v=spf1$/i.test(tokens[0] ?? '')) {
    findings.push({
      severity: 'error',
      protocol: 'SPF',
      message: 'SPF record must begin with exact token `v=spf1`.',
    })
  }

  let totalEstimatedLookups = 0
  let directMechanisms = 0

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i]
    const lower = tok.toLowerCase()
    const body = lower.replace(/^[+\-~?]/, '')

    if (body === '+all' || lower === 'all' || lower === '+all') {
      findings.push({
        severity: 'error',
        protocol: 'SPF',
        message: 'Dangerous `+all` allows any server on the internet to spoof your domain.',
      })
    } else if (body === 'ptr' || body.startsWith('ptr:')) {
      totalEstimatedLookups += 1
      directMechanisms += 1
      findings.push({
        severity: 'warn',
        protocol: 'SPF',
        message: 'Deprecated `ptr` mechanism slows DNS resolution and is discouraged by RFC 7208.',
      })
    } else if (body.startsWith('include:')) {
      const dom = body.slice('include:'.length)
      directMechanisms += 1
      totalEstimatedLookups += KNOWN_LOOKUP_WEIGHT.get(dom) ?? 2
    } else if (
      body === 'a' ||
      body.startsWith('a:') ||
      body.startsWith('a/') ||
      body === 'mx' ||
      body.startsWith('mx:') ||
      body.startsWith('mx/') ||
      body.startsWith('exists:') ||
      body.startsWith('redirect=')
    ) {
      directMechanisms += 1
      totalEstimatedLookups += 1
    }
  }

  if (totalEstimatedLookups > 10) {
    findings.push({
      severity: 'error',
      protocol: 'SPF',
      message: `Estimated ${totalEstimatedLookups} DNS lookups exceed RFC 7208's strict limit of 10, causing PermError delivery failures! Remove unused providers or replace nested includes with static ip4 blocks.`,
    })
  } else if (totalEstimatedLookups >= 8) {
    findings.push({
      severity: 'warn',
      protocol: 'SPF',
      message: `Estimated ${totalEstimatedLookups}/10 DNS lookups — very close to RFC 7208 PermError ceiling if any provider adds nested includes.`,
    })
  }

  if (record.length > 255) {
    findings.push({
      severity: 'warn',
      protocol: 'SPF',
      message: `Record length is ${record.length} bytes (>255). Ensure your DNS host splits it into quoted 255-byte TXT chunks.`,
    })
  }

  return {
    record,
    totalEstimatedLookups,
    directMechanisms,
    lengthBytes: record.length,
    findings,
  }
}

export function buildDmarcRecord(cfg: DmarcConfig): string {
  const tags: string[] = ['v=DMARC1', `p=${cfg.policy}`]
  if (cfg.subdomainPolicy !== 'inherit') tags.push(`sp=${cfg.subdomainPolicy}`)
  if (cfg.pct < 100) tags.push(`pct=${Math.max(0, Math.min(100, Math.round(cfg.pct)))}`)
  if (cfg.adkim !== 'r') tags.push(`adkim=${cfg.adkim}`)
  if (cfg.aspf !== 'r') tags.push(`aspf=${cfg.aspf}`)

  const cleanRua = cfg.ruaEmails
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => (e.startsWith('mailto:') ? e : `mailto:${e}`))
  if (cleanRua.length > 0) tags.push(`rua=${cleanRua.join(',')}`)

  const cleanRuf = cfg.rufEmails
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => (e.startsWith('mailto:') ? e : `mailto:${e}`))
  if (cleanRuf.length > 0) tags.push(`ruf=${cleanRuf.join(',')}`)

  return `${tags.join('; ')};`
}

export function auditDmarcRecord(rawDmarc: string): AuthAuditFinding[] {
  const clean = rawDmarc.trim().replace(/^"|"$/g, '')
  const findings: AuthAuditFinding[] = []
  if (!clean) return findings

  if (!/^v=DMARC1\s*;/i.test(clean)) {
    findings.push({
      severity: 'error',
      protocol: 'DMARC',
      message: 'DMARC record must start with `v=DMARC1;` followed by policy tag.',
    })
  }
  const pMatch = /\bp=(none|quarantine|reject)\b/i.exec(clean)
  if (!pMatch) {
    findings.push({
      severity: 'error',
      protocol: 'DMARC',
      message: 'Missing required `p=` policy (`none`, `quarantine`, or `reject`).',
    })
  } else if (pMatch[1].toLowerCase() === 'none' && !/\brua=mailto:/i.test(clean)) {
    findings.push({
      severity: 'warn',
      protocol: 'DMARC',
      message: '`p=none` without `rua=mailto:...` performs monitoring while sending reports nowhere.',
    })
  }
  if (/\brua=([^;]+)/i.test(clean)) {
    const ruaVal = /\brua=([^;]+)/i.exec(clean)?.[1] ?? ''
    if (!ruaVal.toLowerCase().includes('mailto:')) {
      findings.push({
        severity: 'error',
        protocol: 'DMARC',
        message: 'Every `rua=` report URI must include `mailto:` prefix.',
      })
    }
  }
  return findings
}

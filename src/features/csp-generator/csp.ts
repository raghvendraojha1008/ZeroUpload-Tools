/**
 * Pure TypeScript Content-Security-Policy (CSP) Builder & Header Auditor.
 */

export interface CspDirectives {
  'default-src': string
  'script-src': string
  'style-src': string
  'img-src': string
  'font-src': string
  'connect-src': string
  'frame-ancestors': string
  'object-src': string
  'base-uri': string
  upgradeInsecureRequests: boolean
}

export type CspPresetId = 'strict' | 'spa-vite' | 'adsense-ready'

export function getCspPreset(preset: CspPresetId): CspDirectives {
  if (preset === 'strict') {
    return {
      'default-src': "'none'",
      'script-src': "'self'",
      'style-src': "'self'",
      'img-src': "'self' data:",
      'font-src': "'self'",
      'connect-src': "'self'",
      'frame-ancestors': "'none'",
      'object-src': "'none'",
      'base-uri': "'self'",
      upgradeInsecureRequests: true,
    }
  }
  if (preset === 'adsense-ready') {
    return {
      'default-src': "'self'",
      'script-src': "'self' https://pagead2.googlesyndication.com https://www.googletagmanager.com",
      'style-src': "'self' 'unsafe-inline'",
      'img-src': "'self' data: https:",
      'font-src': "'self' data:",
      'connect-src': "'self' https://pagead2.googlesyndication.com https://www.google-analytics.com",
      'frame-ancestors': "'self'",
      'object-src': "'none'",
      'base-uri': "'self'",
      upgradeInsecureRequests: true,
    }
  }
  return {
    'default-src': "'self'",
    'script-src': "'self'",
    'style-src': "'self' 'unsafe-inline'",
    'img-src': "'self' data: blob:",
    'font-src': "'self' data:",
    'connect-src': "'self'",
    'frame-ancestors': "'none'",
    'object-src': "'none'",
    'base-uri': "'self'",
    upgradeInsecureRequests: true,
  }
}

export function buildCspHeader(directives: CspDirectives): string {
  const keys = [
    'default-src',
    'script-src',
    'style-src',
    'img-src',
    'font-src',
    'connect-src',
    'frame-ancestors',
    'object-src',
    'base-uri',
  ] as const

  const parts: string[] = []
  for (const k of keys) {
    const val = directives[k].trim()
    if (val) parts.push(`${k} ${val}`)
  }
  if (directives.upgradeInsecureRequests) parts.push('upgrade-insecure-requests')
  return parts.join('; ')
}

export interface CspAuditFinding {
  severity: 'high' | 'medium' | 'ok'
  directive: string
  message: string
}

export function auditCspHeader(headerValue: string): CspAuditFinding[] {
  const clean = headerValue.trim()
  if (!clean) return []
  const findings: CspAuditFinding[] = []
  const parts = clean.split(';').map((s) => s.trim()).filter(Boolean)
  const map = new Map<string, string>()
  for (const part of parts) {
    const [name, ...rest] = part.split(/\s+/)
    if (name) map.set(name.toLowerCase(), rest.join(' '))
  }

  const scriptSrc = map.get('script-src') ?? map.get('default-src') ?? ''
  if (!scriptSrc) {
    findings.push({ severity: 'high', directive: 'script-src', message: 'Missing script-src and default-src fallback' })
  } else {
    if (scriptSrc.includes("'unsafe-inline'")) {
      findings.push({ severity: 'high', directive: 'script-src', message: "Avoid 'unsafe-inline' in script-src (XSS risk)" })
    }
    if (scriptSrc.includes("'unsafe-eval'")) {
      findings.push({ severity: 'high', directive: 'script-src', message: "Avoid 'unsafe-eval' in script-src" })
    }
    if (/(?:^|\s)\*(?:\s|$)/.test(scriptSrc)) {
      findings.push({ severity: 'high', directive: 'script-src', message: 'Wildcard * allows scripts from any origin' })
    }
  }

  if (!map.has('object-src')) {
    findings.push({ severity: 'medium', directive: 'object-src', message: "Set object-src 'none' to block legacy plugins" })
  }
  if (!map.has('frame-ancestors')) {
    findings.push({ severity: 'medium', directive: 'frame-ancestors', message: "Set frame-ancestors 'none' or 'self' for clickjacking protection" })
  }
  if (!map.has('base-uri')) {
    findings.push({ severity: 'medium', directive: 'base-uri', message: "Set base-uri 'self' to prevent <base> tag hijacking" })
  }

  if (findings.length === 0) {
    findings.push({ severity: 'ok', directive: 'policy', message: 'No high or medium CSP issues detected' })
  }
  return findings
}

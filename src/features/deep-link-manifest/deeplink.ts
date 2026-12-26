/**
 * Unified iOS Universal Links (apple-app-site-association) and Android App Links
 * (assetlinks.json) builder, SHA-256 fingerprint normalizer, validator, and CDN header kit.
 */

export interface IosAppRule {
  appId: string // 10-char TeamID.com.bundle.id
  paths: string[]
  useModernComponents: boolean
  queryExclude?: string
}

export interface AndroidAppConfig {
  packageName: string
  sha256Fingerprints: string[]
}

export interface DeepLinkAuditIssue {
  platform: 'ios' | 'android'
  severity: 'error' | 'warn'
  message: string
}

export function normalizeSha256Fingerprint(raw: string): {
  formatted: string
  valid: boolean
} {
  const hex = raw.replace(/[^0-9a-fA-F]/g, '').toUpperCase()
  const valid = hex.length === 64
  const pairs: string[] = []
  for (let i = 0; i < hex.length; i += 2) {
    pairs.push(hex.slice(i, i + 2))
  }
  return {
    formatted: pairs.join(':'),
    valid,
  }
}

export function buildAasaJson(rules: IosAppRule[], includeWebCredentials = true, appClipId = ''): string {
  const activeRules = rules.filter((r) => r.appId.trim())
  const details = activeRules.map((r) => {
    const cleanPaths = r.paths.map((p) => p.trim()).filter(Boolean)
    if (r.useModernComponents) {
      const components = (cleanPaths.length > 0 ? cleanPaths : ['*']).map((path) => {
        const comp: Record<string, unknown> = { '/': path }
        if (r.queryExclude?.trim()) {
          comp['?'] = r.queryExclude.trim()
          comp.exclude = true
        }
        return comp
      })
      return {
        appIDs: [r.appId.trim()],
        components,
      }
    }
    return {
      appID: r.appId.trim(),
      paths: cleanPaths.length > 0 ? cleanPaths : ['*'],
    }
  })

  const payload: Record<string, unknown> = {
    applinks: {
      apps: [],
      details,
    },
  }

  if (includeWebCredentials && activeRules.length > 0) {
    payload.webcredentials = {
      apps: activeRules.map((r) => r.appId.trim()),
    }
  }
  if (appClipId.trim()) {
    payload.appclips = {
      apps: [appClipId.trim()],
    }
  }

  return JSON.stringify(payload, null, 2)
}

export function buildAssetLinksJson(apps: AndroidAppConfig[]): string {
  const statements = apps
    .filter((a) => a.packageName.trim())
    .map((a) => ({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: a.packageName.trim(),
        sha256_cert_fingerprints: a.sha256Fingerprints
          .map((fp) => normalizeSha256Fingerprint(fp).formatted)
          .filter(Boolean),
      },
    }))
  return JSON.stringify(statements, null, 2)
}

export function validateDeepLinks(
  iosRules: IosAppRule[],
  androidApps: AndroidAppConfig[],
): DeepLinkAuditIssue[] {
  const issues: DeepLinkAuditIssue[] = []

  iosRules.forEach((rule, idx) => {
    const id = rule.appId.trim()
    if (!id) return
    if (!/^[A-Z0-9]{10}\.[a-zA-Z0-9.-]+$/.test(id)) {
      issues.push({
        platform: 'ios',
        severity: 'error',
        message: `iOS App #${idx + 1} "${id}" must begin with a 10-character uppercase Apple Team ID followed by "." and Bundle ID (e.g. ABCD123456.com.acme.app).`,
      })
    }
    if (rule.paths.some((p) => p.trim() && !p.trim().startsWith('/') && !p.trim().startsWith('NOT ') && p.trim() !== '*')) {
      issues.push({
        platform: 'ios',
        severity: 'warn',
        message: `iOS App #${idx + 1} contains paths not starting with "/" or "*". Universal Links expect leading slashes.`,
      })
    }
  })

  androidApps.forEach((app, idx) => {
    if (!app.packageName.trim()) return
    if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(app.packageName.trim())) {
      issues.push({
        platform: 'android',
        severity: 'warn',
        message: `Android App #${idx + 1} package "${app.packageName}" looks unusual; verify against applicationId in build.gradle.`,
      })
    }
    if (app.sha256Fingerprints.filter((f) => f.trim()).length === 0) {
      issues.push({
        platform: 'android',
        severity: 'error',
        message: `Android App #${idx + 1} needs at least one SHA-256 certificate fingerprint (Debug / Upload / Play App Signing).`,
      })
    }
    app.sha256Fingerprints.forEach((fp) => {
      if (!fp.trim()) return
      const norm = normalizeSha256Fingerprint(fp)
      if (!norm.valid) {
        issues.push({
          platform: 'android',
          severity: 'error',
          message: `SHA-256 fingerprint "${fp.slice(0, 24)}..." must be 64 hex characters (32 bytes).`,
        })
      }
    })
  })

  return issues
}

export function buildServerHeaderSnippets(target: 'nginx' | 'vercel' | 'cloudflare'): string {
  if (target === 'nginx') {
    return [
      'location = /.well-known/apple-app-site-association {',
      '  default_type application/json;',
      '  add_header Cache-Control "public, max-age=3600";',
      '}',
      'location = /.well-known/assetlinks.json {',
      '  default_type application/json;',
      '  add_header Access-Control-Allow-Origin "*";',
      '}',
    ].join('\n')
  }
  if (target === 'vercel') {
    return JSON.stringify(
      {
        headers: [
          {
            source: '/.well-known/apple-app-site-association',
            headers: [{ key: 'Content-Type', value: 'application/json' }],
          },
          {
            source: '/.well-known/assetlinks.json',
            headers: [{ key: 'Content-Type', value: 'application/json' }],
          },
        ],
      },
      null,
      2,
    )
  }
  return [
    '// Cloudflare _headers file placed in public/_headers',
    '/.well-known/apple-app-site-association',
    '  Content-Type: application/json',
    '/.well-known/assetlinks.json',
    '  Content-Type: application/json',
  ].join('\n')
}

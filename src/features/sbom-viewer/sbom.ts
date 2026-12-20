/**
 * Pure TypeScript CycloneDX & SPDX SBOM Viewer + EU CRA / NTIA License Risk Checker.
 */

export type LicenseRisk = 'permissive' | 'copyleft' | 'unknown'

export interface SbomComponent {
  name: string
  version: string
  license: string
  risk: LicenseRisk
  purl: string
  supplier: string
}

export interface SbomSummary {
  format: 'CycloneDX' | 'SPDX'
  specVersion: string
  timestamp: string
  components: SbomComponent[]
  riskCounts: { permissive: number; copyleft: number; unknown: number }
  ntiaScorePct: number
  ntiaMissing: string[]
}

const COPYLEFT_RE = /\b(GPL|AGPL|LGPL|MPL|EPL|CDDL|SSPL|BSL)\b/i
const PERMISSIVE_RE = /\b(MIT|Apache-2\.0|Apache|BSD|ISC|Unlicense|CC0|0BSD|Zlib)\b/i

export function classifyLicenseRisk(license: string): LicenseRisk {
  const clean = license.trim()
  if (!clean || clean === 'Unknown' || clean === 'NOASSERTION') return 'unknown'
  if (COPYLEFT_RE.test(clean)) return 'copyleft'
  if (PERMISSIVE_RE.test(clean)) return 'permissive'
  return 'unknown'
}

export function parseSbomJson(rawJson: string): SbomSummary {
  const data = JSON.parse(rawJson) as Record<string, unknown>
  const components: SbomComponent[] = []
  let format: 'CycloneDX' | 'SPDX' = 'CycloneDX'
  let specVersion = ''
  let timestamp = ''
  let hasAuthorOrTool = false
  let hasRelationships = false

  if (data.bomFormat === 'CycloneDX' || Array.isArray(data.components)) {
    format = 'CycloneDX'
    specVersion = String(data.specVersion ?? '1.5')
    const meta = (data.metadata ?? {}) as Record<string, unknown>
    timestamp = String(meta.timestamp ?? '')
    hasAuthorOrTool = Boolean(meta.tools || meta.authors || meta.component)
    hasRelationships = Array.isArray(data.dependencies) && data.dependencies.length > 0

    const list = Array.isArray(data.components) ? data.components : []
    for (const item of list) {
      if (!item || typeof item !== 'object') continue
      const comp = item as Record<string, unknown>
      let license = 'Unknown'
      if (Array.isArray(comp.licenses) && comp.licenses.length > 0) {
        const first = comp.licenses[0] as Record<string, unknown>
        if (typeof first.expression === 'string') license = first.expression
        else if (first.license && typeof first.license === 'object') {
          const licObj = first.license as Record<string, unknown>
          license = String(licObj.id ?? licObj.name ?? 'Unknown')
        }
      }
      const supplierObj = comp.supplier as Record<string, unknown> | undefined
      const supplier = String(supplierObj?.name ?? comp.publisher ?? '')
      components.push({
        name: String(comp.name ?? 'unnamed'),
        version: String(comp.version ?? ''),
        license,
        risk: classifyLicenseRisk(license),
        purl: String(comp.purl ?? ''),
        supplier,
      })
    }
  } else if (typeof data.spdxVersion === 'string' || Array.isArray(data.packages)) {
    format = 'SPDX'
    specVersion = String(data.spdxVersion ?? 'SPDX-2.3')
    const creation = (data.creationInfo ?? {}) as Record<string, unknown>
    timestamp = String(creation.created ?? '')
    hasAuthorOrTool = Array.isArray(creation.creators) && creation.creators.length > 0
    hasRelationships = Array.isArray(data.relationships) && data.relationships.length > 0

    const pkgs = Array.isArray(data.packages) ? data.packages : []
    for (const item of pkgs) {
      if (!item || typeof item !== 'object') continue
      const pkg = item as Record<string, unknown>
      const license = String(pkg.licenseConcluded ?? pkg.licenseDeclared ?? 'Unknown')
      let purl = ''
      if (Array.isArray(pkg.externalRefs)) {
        const ref = pkg.externalRefs.find(
          (r) => r && typeof r === 'object' && (r as Record<string, unknown>).referenceType === 'purl',
        ) as Record<string, unknown> | undefined
        if (ref) purl = String(ref.referenceLocator ?? '')
      }
      components.push({
        name: String(pkg.name ?? 'unnamed'),
        version: String(pkg.versionInfo ?? ''),
        license,
        risk: classifyLicenseRisk(license),
        purl,
        supplier: String(pkg.supplier ?? ''),
      })
    }
  } else {
    throw new Error('Unrecognized SBOM JSON: expected CycloneDX ("bomFormat": "CycloneDX") or SPDX ("spdxVersion")')
  }

  const riskCounts = { permissive: 0, copyleft: 0, unknown: 0 }
  for (const c of components) riskCounts[c.risk]++

  // NTIA / EU CRA minimum elements check (6 checks)
  const ntiaMissing: string[] = []
  if (!timestamp) ntiaMissing.push('Timestamp')
  if (!hasAuthorOrTool) ntiaMissing.push('Author / Tool metadata')
  if (!hasRelationships) ntiaMissing.push('Dependency relationships')
  if (components.some((c) => !c.version)) ntiaMissing.push('Component versions')
  if (components.some((c) => !c.purl)) ntiaMissing.push('Unique identifiers (purl)')
  if (components.some((c) => !c.supplier)) ntiaMissing.push('Supplier names')

  const ntiaScorePct = Math.round(((6 - ntiaMissing.length) / 6) * 100)

  return {
    format,
    specVersion,
    timestamp,
    components,
    riskCounts,
    ntiaScorePct,
    ntiaMissing,
  }
}

export function sbomToCsv(components: SbomComponent[]): string {
  const esc = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  const header = 'name,version,license,risk,purl,supplier'
  const lines = components.map((c) =>
    [c.name, c.version, c.license, c.risk, c.purl, c.supplier].map(esc).join(','),
  )
  return [header, ...lines].join('\n')
}

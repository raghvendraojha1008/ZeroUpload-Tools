/**
 * Pure TypeScript Apple iOS PrivacyInfo.xcprivacy generator, SDK preset library,
 * Required-Reason API validator, and multi-manifest XML merger.
 */

export interface RequiredReasonOption {
  code: string
  summary: string
}

export interface RequiredApiCategory {
  key: string
  label: string
  reasons: RequiredReasonOption[]
}

export const APPLE_REQUIRED_APIS: RequiredApiCategory[] = [
  {
    key: 'NSPrivacyAccessedAPICategoryUserDefaults',
    label: 'User Defaults (NSUserDefaults)',
    reasons: [
      { code: 'CA92.1', summary: 'Access user defaults to read and write info only accessible to the app itself.' },
      { code: '1C8F.1', summary: 'Access user defaults shared within the same App Group.' },
      { code: 'C56D.1', summary: 'SDK accessing user defaults on behalf of host app functionality.' },
    ],
  },
  {
    key: 'NSPrivacyAccessedAPICategoryFileTimestamp',
    label: 'File Timestamp APIs',
    reasons: [
      { code: 'C617.1', summary: 'Access timestamps of files inside the app container or App Group.' },
      { code: 'DDA9.1', summary: 'Display file timestamps directly to the user inside a document browser.' },
      { code: '3B52.1', summary: 'Access timestamps of files/directories selected by the user.' },
    ],
  },
  {
    key: 'NSPrivacyAccessedAPICategorySystemBootTime',
    label: 'System Boot Time APIs',
    reasons: [
      { code: '35F9.1', summary: 'Measure elapsed time between events or enforce timers/rate limits inside the app.' },
      { code: '8FFB.1', summary: 'Calculate absolute timestamps for events within the app without sending off-device.' },
    ],
  },
  {
    key: 'NSPrivacyAccessedAPICategoryDiskSpace',
    label: 'Disk Space APIs',
    reasons: [
      { code: 'E174.1', summary: 'Check available disk space before writing files/downloads to display or manage storage.' },
      { code: '85F4.1', summary: 'Check storage thresholds for caching/eviction inside app container.' },
    ],
  },
  {
    key: 'NSPrivacyAccessedAPICategoryActiveKeyboards',
    label: 'Active Keyboards APIs',
    reasons: [
      { code: '3EC4.1', summary: 'Custom keyboard app checking active keyboards or input layout customization.' },
      { code: '54BD.1', summary: 'Respond to active keyboard settings on behalf of accessibility/input UX.' },
    ],
  },
]

export const COLLECTED_DATA_TYPES: Array<{ key: string; label: string }> = [
  { key: 'NSPrivacyCollectedDataTypeEmailAddress', label: 'Email Address' },
  { key: 'NSPrivacyCollectedDataTypeName', label: 'Name' },
  { key: 'NSPrivacyCollectedDataTypeUserID', label: 'User ID' },
  { key: 'NSPrivacyCollectedDataTypeDeviceID', label: 'Device ID' },
  { key: 'NSPrivacyCollectedDataTypeCrashData', label: 'Crash Data' },
  { key: 'NSPrivacyCollectedDataTypePerformanceData', label: 'Performance Diagnostics' },
  { key: 'NSPrivacyCollectedDataTypePurchaseHistory', label: 'Purchase History' },
]

export interface SdkPreset {
  id: string
  name: string
  apis: Array<{ key: string; reasons: string[] }>
  collectedTypes?: string[]
}

export const SDK_PRESETS: SdkPreset[] = [
  {
    id: 'firebase-core',
    name: 'Firebase Core / Analytics',
    apis: [
      { key: 'NSPrivacyAccessedAPICategoryUserDefaults', reasons: ['CA92.1'] },
      { key: 'NSPrivacyAccessedAPICategoryFileTimestamp', reasons: ['C617.1'] },
      { key: 'NSPrivacyAccessedAPICategorySystemBootTime', reasons: ['35F9.1'] },
    ],
    collectedTypes: ['NSPrivacyCollectedDataTypeDeviceID', 'NSPrivacyCollectedDataTypeCrashData'],
  },
  {
    id: 'sentry',
    name: 'Sentry Crash Reporting',
    apis: [
      { key: 'NSPrivacyAccessedAPICategorySystemBootTime', reasons: ['35F9.1'] },
      { key: 'NSPrivacyAccessedAPICategoryFileTimestamp', reasons: ['C617.1'] },
      { key: 'NSPrivacyAccessedAPICategoryDiskSpace', reasons: ['E174.1'] },
    ],
    collectedTypes: ['NSPrivacyCollectedDataTypeCrashData', 'NSPrivacyCollectedDataTypePerformanceData'],
  },
  {
    id: 'stripe',
    name: 'Stripe iOS SDK',
    apis: [
      { key: 'NSPrivacyAccessedAPICategoryUserDefaults', reasons: ['CA92.1'] },
      { key: 'NSPrivacyAccessedAPICategorySystemBootTime', reasons: ['35F9.1'] },
    ],
    collectedTypes: ['NSPrivacyCollectedDataTypePurchaseHistory'],
  },
  {
    id: 'capacitor-rn',
    name: 'React Native / Capacitor Base',
    apis: [
      { key: 'NSPrivacyAccessedAPICategoryUserDefaults', reasons: ['CA92.1'] },
      { key: 'NSPrivacyAccessedAPICategoryFileTimestamp', reasons: ['C617.1'] },
    ],
  },
]

export interface AccessedApiEntry {
  apiType: string
  reasons: string[]
}

export interface CollectedDataEntry {
  dataType: string
  linked: boolean
  tracking: boolean
  purposes: string[]
}

export interface XcprivacyManifest {
  tracking: boolean
  trackingDomains: string[]
  accessedApis: AccessedApiEntry[]
  collectedData: CollectedDataEntry[]
}

export interface ValidationIssue {
  severity: 'error' | 'warn'
  message: string
}

const VALID_REASON_SET = new Set<string>(
  APPLE_REQUIRED_APIS.flatMap((c) => c.reasons.map((r) => r.code)),
)

const VALID_API_SET = new Set<string>(APPLE_REQUIRED_APIS.map((c) => c.key))

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Generates valid Apple XML Property List formatted for PrivacyInfo.xcprivacy. */
export function serializeXcprivacyXml(manifest: XcprivacyManifest): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    `\t<key>NSPrivacyTracking</key>`,
    `\t<${manifest.tracking ? 'true' : 'false'}/>`,
    `\t<key>NSPrivacyTrackingDomains</key>`,
  ]

  if (manifest.trackingDomains.length === 0) {
    lines.push('\t<array/>')
  } else {
    lines.push('\t<array>')
    manifest.trackingDomains.forEach((d) => lines.push(`\t\t<string>${escapeXml(d)}</string>`))
    lines.push('\t</array>')
  }

  lines.push('\t<key>NSPrivacyAccessedAPITypes</key>')
  if (manifest.accessedApis.length === 0) {
    lines.push('\t<array/>')
  } else {
    lines.push('\t<array>')
    for (const api of manifest.accessedApis) {
      lines.push('\t\t<dict>')
      lines.push('\t\t\t<key>NSPrivacyAccessedAPIType</key>')
      lines.push(`\t\t\t<string>${escapeXml(api.apiType)}</string>`)
      lines.push('\t\t\t<key>NSPrivacyAccessedAPITypeReasons</key>')
      if (api.reasons.length === 0) {
        lines.push('\t\t\t<array/>')
      } else {
        lines.push('\t\t\t<array>')
        api.reasons.forEach((r) => lines.push(`\t\t\t\t<string>${escapeXml(r)}</string>`))
        lines.push('\t\t\t</array>')
      }
      lines.push('\t\t</dict>')
    }
    lines.push('\t</array>')
  }

  lines.push('\t<key>NSPrivacyCollectedDataTypes</key>')
  if (manifest.collectedData.length === 0) {
    lines.push('\t<array/>')
  } else {
    lines.push('\t<array>')
    for (const item of manifest.collectedData) {
      lines.push('\t\t<dict>')
      lines.push('\t\t\t<key>NSPrivacyCollectedDataType</key>')
      lines.push(`\t\t\t<string>${escapeXml(item.dataType)}</string>`)
      lines.push('\t\t\t<key>NSPrivacyCollectedDataTypeLinked</key>')
      lines.push(`\t\t\t<${item.linked ? 'true' : 'false'}/>`)
      lines.push('\t\t\t<key>NSPrivacyCollectedDataTypeTracking</key>')
      lines.push(`\t\t\t<${item.tracking ? 'true' : 'false'}/>`)
      lines.push('\t\t\t<key>NSPrivacyCollectedDataTypePurposes</key>')
      lines.push('\t\t\t<array>')
      const purposes = item.purposes.length > 0 ? item.purposes : ['NSPrivacyCollectedDataTypePurposeAppFunctionality']
      purposes.forEach((p) => lines.push(`\t\t\t\t<string>${escapeXml(p)}</string>`))
      lines.push('\t\t\t</array>')
      lines.push('\t\t</dict>')
    }
    lines.push('\t</array>')
  }

  lines.push('</dict>', '</plist>')
  return lines.join('\n')
}

export function validateXcprivacy(manifest: XcprivacyManifest): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (manifest.tracking && manifest.trackingDomains.length === 0) {
    issues.push({
      severity: 'error',
      message: 'NSPrivacyTracking is true, so NSPrivacyTrackingDomains must contain at least one tracking domain.',
    })
  }
  for (const api of manifest.accessedApis) {
    if (!VALID_API_SET.has(api.apiType)) {
      issues.push({
        severity: 'warn',
        message: `Unrecognized Required Reason API key "${api.apiType}". Verify spelling against Apple docs.`,
      })
    }
    if (api.reasons.length === 0) {
      issues.push({
        severity: 'error',
        message: `${api.apiType} has no reason codes (causes App Store ITMS-91053 rejection).`,
      })
    }
    for (const reason of api.reasons) {
      if (!VALID_REASON_SET.has(reason)) {
        issues.push({
          severity: 'error',
          message: `Invalid reason code "${reason}" under ${api.apiType}.`,
        })
      }
    }
  }
  return issues
}

function extractBalancedBlock(xml: string, keyName: string, tag: 'array' | 'dict'): string | null {
  const keyMatch = new RegExp(`<key>\\s*${keyName}\\s*</key>\\s*<${tag}\\b[^>]*>`, 'i').exec(xml)
  if (!keyMatch) return null
  const start = keyMatch.index + keyMatch[0].length
  const tokenRe = new RegExp(`<(\/?)${tag}\\b[^>]*>`, 'gi')
  tokenRe.lastIndex = start
  let depth = 1
  let m: RegExpExecArray | null
  while ((m = tokenRe.exec(xml)) !== null) {
    if (m[0].endsWith('/>')) continue
    if (m[1] === '/') depth--
    else depth++
    if (depth === 0) {
      return xml.slice(start, m.index)
    }
  }
  return null
}

function splitTopLevelDicts(arrayInner: string): string[] {
  const dicts: string[] = []
  const tokenRe = /<(\/?)dict\b[^>]*>/gi
  let depth = 0
  let start = -1
  let m: RegExpExecArray | null
  while ((m = tokenRe.exec(arrayInner)) !== null) {
    if (m[0].endsWith('/>')) continue
    if (m[1] !== '/') {
      if (depth === 0) start = m.index + m[0].length
      depth++
    } else {
      depth--
      if (depth === 0 && start >= 0) {
        dicts.push(arrayInner.slice(start, m.index))
        start = -1
      }
    }
  }
  return dicts
}

/** Parses PrivacyInfo.xcprivacy XML text cleanly in Node or Browser without DOM dependencies. */
export function parseXcprivacyXml(xml: string): XcprivacyManifest {
  const trackingTrue = /<key>\s*NSPrivacyTracking\s*<\/key>\s*<true\s*\/>/i.test(xml)

  const trackingDomains: string[] = []
  const domainsInner = extractBalancedBlock(xml, 'NSPrivacyTrackingDomains', 'array')
  if (domainsInner) {
    const strRe = /<string>\s*([^<]+?)\s*<\/string>/gi
    let m: RegExpExecArray | null
    while ((m = strRe.exec(domainsInner)) !== null) trackingDomains.push(m[1].trim())
  }

  const accessedApis: AccessedApiEntry[] = []
  const apiInner = extractBalancedBlock(xml, 'NSPrivacyAccessedAPITypes', 'array')
  if (apiInner) {
    for (const inner of splitTopLevelDicts(apiInner)) {
      const typeMatch =
        /<key>\s*NSPrivacyAccessedAPIType\s*<\/key>\s*<string>\s*([^<]+?)\s*<\/string>/i.exec(inner)
      const reasonsInner = extractBalancedBlock(inner, 'NSPrivacyAccessedAPITypeReasons', 'array')
      const reasons: string[] = []
      if (reasonsInner) {
        const sRe = /<string>\s*([^<]+?)\s*<\/string>/gi
        let sm: RegExpExecArray | null
        while ((sm = sRe.exec(reasonsInner)) !== null) reasons.push(sm[1].trim())
      }
      if (typeMatch) {
        accessedApis.push({ apiType: typeMatch[1].trim(), reasons })
      }
    }
  }

  const collectedData: CollectedDataEntry[] = []
  const dataInner = extractBalancedBlock(xml, 'NSPrivacyCollectedDataTypes', 'array')
  if (dataInner) {
    for (const inner of splitTopLevelDicts(dataInner)) {
      const typeMatch =
        /<key>\s*NSPrivacyCollectedDataType\s*<\/key>\s*<string>\s*([^<]+?)\s*<\/string>/i.exec(inner)
      if (!typeMatch) continue
      const linked = /<key>\s*NSPrivacyCollectedDataTypeLinked\s*<\/key>\s*<true\s*\/>/i.test(inner)
      const tracking = /<key>\s*NSPrivacyCollectedDataTypeTracking\s*<\/key>\s*<true\s*\/>/i.test(inner)
      const purposes: string[] = []
      const pInner = extractBalancedBlock(inner, 'NSPrivacyCollectedDataTypePurposes', 'array')
      if (pInner) {
        const sRe = /<string>\s*([^<]+?)\s*<\/string>/gi
        let sm: RegExpExecArray | null
        while ((sm = sRe.exec(pInner)) !== null) purposes.push(sm[1].trim())
      }
      collectedData.push({ dataType: typeMatch[1].trim(), linked, tracking, purposes })
    }
  }

  return {
    tracking: trackingTrue,
    trackingDomains,
    accessedApis,
    collectedData,
  }
}

export function mergeXcprivacyManifests(manifests: XcprivacyManifest[]): XcprivacyManifest {
  const apiMap = new Map<string, Set<string>>()
  const domainSet = new Set<string>()
  const collectedMap = new Map<string, CollectedDataEntry>()
  let tracking = false

  for (const m of manifests) {
    if (m.tracking) tracking = true
    m.trackingDomains.forEach((d) => domainSet.add(d))
    for (const api of m.accessedApis) {
      const existing = apiMap.get(api.apiType) ?? new Set<string>()
      api.reasons.forEach((r) => existing.add(r))
      apiMap.set(api.apiType, existing)
    }
    for (const c of m.collectedData) {
      const existing = collectedMap.get(c.dataType)
      if (!existing) {
        collectedMap.set(c.dataType, { ...c, purposes: [...c.purposes] })
      } else {
        existing.linked = existing.linked || c.linked
        existing.tracking = existing.tracking || c.tracking
        existing.purposes = Array.from(new Set([...existing.purposes, ...c.purposes]))
      }
    }
  }

  return {
    tracking,
    trackingDomains: Array.from(domainSet),
    accessedApis: Array.from(apiMap.entries()).map(([apiType, set]) => ({
      apiType,
      reasons: Array.from(set),
    })),
    collectedData: Array.from(collectedMap.values()),
  }
}

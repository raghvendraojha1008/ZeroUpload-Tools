import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, FileCode2, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/ios-privacy-manifest/content'
import {
  APPLE_REQUIRED_APIS,
  COLLECTED_DATA_TYPES,
  SDK_PRESETS,
  mergeXcprivacyManifests,
  parseXcprivacyXml,
  serializeXcprivacyXml,
  validateXcprivacy,
  type XcprivacyManifest,
} from '../features/ios-privacy-manifest/xcprivacy'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const EMPTY_MANIFEST: XcprivacyManifest = {
  tracking: false,
  trackingDomains: [],
  accessedApis: [],
  collectedData: [],
}

const SAMPLE_MERGE_INPUT = `<!-- SDK 1: Analytics SDK -->
<plist version="1.0"><dict>
  <key>NSPrivacyTracking</key><false/>
  <key>NSPrivacyTrackingDomains</key><array/>
  <key>NSPrivacyAccessedAPITypes</key><array>
    <dict>
      <key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string>
      <key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array>
    </dict>
  </array>
  <key>NSPrivacyCollectedDataTypes</key><array/>
</dict></plist>

<!-- SDK 2: Crash Reporter -->
<plist version="1.0"><dict>
  <key>NSPrivacyTracking</key><false/>
  <key>NSPrivacyTrackingDomains</key><array/>
  <key>NSPrivacyAccessedAPITypes</key><array>
    <dict>
      <key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string>
      <key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string><string>1C8F.1</string></array>
    </dict>
    <dict>
      <key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategorySystemBootTime</string>
      <key>NSPrivacyAccessedAPITypeReasons</key><array><string>35F9.1</string></array>
    </dict>
  </array>
  <key>NSPrivacyCollectedDataTypes</key><array/>
</dict></plist>`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'iOS PrivacyInfo.xcprivacy Manifest Builder & Merger',
  description:
    'Generate, validate, and merge Apple iOS PrivacyInfo.xcprivacy Required-Reason API plists locally to prevent ITMS-91053 rejections.',
  features: [
    'Interactive Apple Required-Reason API checkboxes and SDK presets (Firebase, Sentry, Stripe)',
    'Multi-manifest XML parser and deduplicating SDK merger',
    'Validates ITMS-91053 reason codes and NSPrivacyTrackingDomains rules',
  ],
})

export function IosPrivacyManifest() {
  usePageMeta(PAGE_META.iosPrivacyManifest)

  const [mode, setMode] = useState<'builder' | 'merge'>('builder')
  const [manifest, setManifest] = useState<XcprivacyManifest>(EMPTY_MANIFEST)
  const [domainsText, setDomainsText] = useState('')
  const [mergeText, setMergeText] = useState('')

  const activeManifest = useMemo<XcprivacyManifest>(() => {
    if (mode === 'merge') {
      if (!mergeText.trim()) return EMPTY_MANIFEST
      const chunks = mergeText
        .split(/(?=<plist\b)/i)
        .map((c) => c.trim())
        .filter((c) => /<plist\b/i.test(c))
      if (chunks.length === 0) return EMPTY_MANIFEST
      return mergeXcprivacyManifests(chunks.map(parseXcprivacyXml))
    }
    return {
      ...manifest,
      trackingDomains: domainsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
    }
  }, [mode, manifest, domainsText, mergeText])

  const hasSelection =
    activeManifest.tracking ||
    activeManifest.trackingDomains.length > 0 ||
    activeManifest.accessedApis.length > 0 ||
    activeManifest.collectedData.length > 0 ||
    (mode === 'merge' && mergeText.trim().length > 0)

  const issues = useMemo(() => (hasSelection ? validateXcprivacy(activeManifest) : []), [hasSelection, activeManifest])
  const plistXml = useMemo(() => (hasSelection ? serializeXcprivacyXml(activeManifest) : ''), [hasSelection, activeManifest])

  const toggleReason = (apiType: string, reasonCode: string) => {
    setManifest((prev) => {
      const existing = prev.accessedApis.find((a) => a.apiType === apiType)
      if (!existing) {
        return {
          ...prev,
          accessedApis: [...prev.accessedApis, { apiType, reasons: [reasonCode] }],
        }
      }
      const nextReasons = existing.reasons.includes(reasonCode)
        ? existing.reasons.filter((r) => r !== reasonCode)
        : [...existing.reasons, reasonCode]
      const nextApis =
        nextReasons.length === 0
          ? prev.accessedApis.filter((a) => a.apiType !== apiType)
          : prev.accessedApis.map((a) => (a.apiType === apiType ? { ...a, reasons: nextReasons } : a))
      return { ...prev, accessedApis: nextApis }
    })
  }

  const toggleDataType = (dataType: string) => {
    setManifest((prev) => {
      const exists = prev.collectedData.some((c) => c.dataType === dataType)
      return {
        ...prev,
        collectedData: exists
          ? prev.collectedData.filter((c) => c.dataType !== dataType)
          : [
              ...prev.collectedData,
              {
                dataType,
                linked: false,
                tracking: false,
                purposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
              },
            ],
      }
    })
  }

  const applyPreset = (presetId: string) => {
    const preset = SDK_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    const presetManifest: XcprivacyManifest = {
      tracking: false,
      trackingDomains: [],
      accessedApis: preset.apis.map((a) => ({ apiType: a.key, reasons: a.reasons })),
      collectedData: (preset.collectedTypes ?? []).map((dt) => ({
        dataType: dt,
        linked: false,
        tracking: false,
        purposes: ['NSPrivacyCollectedDataTypePurposeAnalytics'],
      })),
    }
    setManifest((prev) => mergeXcprivacyManifests([prev, presetManifest]))
  }

  const downloadPlist = () => {
    if (!plistXml) return
    const blob = new Blob([plistXml], { type: 'application/xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'PrivacyInfo.xcprivacy'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="ios-privacy-app-schema" data={APP_SCHEMA} />
      <JsonLd id="ios-privacy-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'iOS PrivacyInfo.xcprivacy' }]} />

      <ToolHeader
        title="iOS PrivacyInfo.xcprivacy"
        highlight="& SDK Manifest Merger"
        description="Build Apple Required-Reason API manifests visually or merge multiple third-party SDK .xcprivacy XML files locally to prevent ITMS-91053 rejections."
        badges={[
          { icon: ShieldCheck, label: 'ITMS-91053 compliant' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Pick APIs / presets or paste SDK XMLs', active: !hasSelection, done: hasSelection },
            { label: '2. Validate reason codes', active: hasSelection, done: hasSelection && issues.length === 0 },
            { label: '3. Export PrivacyInfo.xcprivacy', active: Boolean(plistXml), done: false },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('builder')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              mode === 'builder'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Visual Builder + SDK Presets
          </button>
          <button
            type="button"
            onClick={() => setMode('merge')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              mode === 'merge'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Paste & Merge Multiple SDK XMLs
          </button>
        </div>

        {mode === 'builder' ? (
          <Panel
            title="Step 1 · Required-Reason APIs, SDK Presets & Nutrition Data"
            icon={FileCode2}
            action={
              <div className="flex flex-wrap gap-2">
                {SDK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    + {preset.name}
                  </button>
                ))}
                {hasSelection ? (
                  <button
                    type="button"
                    onClick={() => {
                      setManifest(EMPTY_MANIFEST)
                      setDomainsText('')
                    }}
                    className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] text-slate-500 dark:border-slate-700"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            }
          >
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
                <Switch
                  checked={manifest.tracking}
                  onChange={(v) => setManifest((m) => ({ ...m, tracking: v }))}
                  label="NSPrivacyTracking (Does this app track users under ATT?)"
                />
                {manifest.tracking ? (
                  <input
                    value={domainsText}
                    onChange={(e) => setDomainsText(e.target.value)}
                    placeholder="Comma-separated tracking domains (e.g. ads.example.com)"
                    className="w-full rounded border border-slate-200 bg-white px-3 py-1.5 text-xs sm:max-w-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                ) : null}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {APPLE_REQUIRED_APIS.map((cat) => {
                  const selected = manifest.accessedApis.find((a) => a.apiType === cat.key)?.reasons ?? []
                  return (
                    <div
                      key={cat.key}
                      className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {cat.label}
                      </div>
                      <div className="mb-2 font-mono text-[10px] text-slate-400">{cat.key}</div>
                      <div className="space-y-1.5">
                        {cat.reasons.map((r) => (
                          <label key={r.code} className="flex cursor-pointer items-start gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={selected.includes(r.code)}
                              onChange={() => toggleReason(cat.key, r.code)}
                              className="mt-0.5 accent-emerald-600"
                            />
                            <span>
                              <strong className="font-mono text-slate-800 dark:text-slate-200">{r.code}</strong>{' '}
                              <span className="text-slate-500 dark:text-slate-400">— {r.summary}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Collected Data Types (Optional Nutrition Labels)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {COLLECTED_DATA_TYPES.map((dt) => {
                    const active = manifest.collectedData.some((c) => c.dataType === dt.key)
                    return (
                      <button
                        key={dt.key}
                        type="button"
                        onClick={() => toggleDataType(dt.key)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {dt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Panel>
        ) : (
          <Panel
            title="Step 1 · Paste 2+ PrivacyInfo.xcprivacy XML Files to Merge & Deduplicate"
            icon={FileCode2}
            action={
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMergeText(SAMPLE_MERGE_INPUT)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                  Load Sample SDKs
                </button>
                {mergeText ? (
                  <button
                    type="button"
                    onClick={() => setMergeText('')}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            }
          >
            <textarea
              rows={9}
              value={mergeText}
              onChange={(e) => setMergeText(e.target.value)}
              placeholder="Paste multiple <plist>...</plist> XML blocks back-to-back to validate and merge them into a unified PrivacyInfo.xcprivacy..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </Panel>
        )}

        {hasSelection ? (
          <>
            <StatStrip
              items={[
                { label: 'API Categories', value: String(activeManifest.accessedApis.length) },
                { label: 'Data Nutrition Types', value: String(activeManifest.collectedData.length) },
                { label: 'Tracking (ATT)', value: activeManifest.tracking ? 'Yes' : 'False' },
                {
                  label: 'Validator',
                  value: issues.length === 0 ? 'Valid' : `${issues.length} issue(s)`,
                  tone: issues.length === 0 ? 'ok' : 'warn',
                  icon: issues.length === 0 ? CheckCircle2 : AlertTriangle,
                },
              ]}
            />

            {issues.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {issues.map((iss, idx) => (
                  <div key={idx}>• {iss.message}</div>
                ))}
              </div>
            ) : null}

            <Panel
              title="Step 2 & 3 · Validated PrivacyInfo.xcprivacy XML"
              icon={Download}
              action={<CopyButton value={plistXml} label="Copy XML" />}
            >
              <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                {plistXml}
              </pre>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={downloadPlist}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                >
                  <Download className="h-4 w-4" />
                  Download PrivacyInfo.xcprivacy
                </button>
              </div>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Configure AASA & assetlinks.json', to: '/tools/deep-link-manifest', payload: '' },
                { label: 'Inspect Dependency SBOM', to: '/tools/sbom-viewer', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Generate and Merge Apple PrivacyInfo.xcprivacy Manifests"
        howToIntro="Prevent App Store ITMS-91053 rejections by declaring Required-Reason APIs visually or merging third-party SDK plists locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="iOS Privacy Manifest Questions"
        faqIntro="Required Reason APIs, SDK presets, and Xcode placement."
        faqs={FAQ_ITEMS}
        toolId="ios-privacy-manifest"
        category="Dev"
      />
    </div>
  )
}

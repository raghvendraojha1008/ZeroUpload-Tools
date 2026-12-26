import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, Link2, Lock, Sparkles } from 'lucide-react'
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
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/deep-link-manifest/content'
import {
  buildAasaJson,
  buildAssetLinksJson,
  buildServerHeaderSnippets,
  validateDeepLinks,
  type AndroidAppConfig,
  type IosAppRule,
} from '../features/deep-link-manifest/deeplink'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Universal Deep-Link (AASA & assetlinks.json) Builder',
  description:
    'Generate and validate iOS apple-app-site-association and Android assetlinks.json manifests locally with SHA-256 normalizer and CDN header rules.',
  features: [
    'Unified iOS Universal Links (AASA) and Android App Links builder',
    'Automatic 64-hex SHA-256 keystore fingerprint colon normalization',
    'Ready-to-paste Nginx, Vercel, and Cloudflare _headers rules',
  ],
})

export function DeepLinkManifest() {
  usePageMeta(PAGE_META.deepLinkManifest)

  const [iosAppId, setIosAppId] = useState('')
  const [iosPathsText, setIosPathsText] = useState('/app/*, /invite/*')
  const [iosModern, setIosModern] = useState(true)
  const [iosQueryExclude, setIosQueryExclude] = useState('')
  const [includeWebCreds, setIncludeWebCreds] = useState(true)

  const [androidPkg, setAndroidPkg] = useState('')
  const [androidShaText, setAndroidShaText] = useState('')

  const [headerTarget, setHeaderTarget] = useState<'cloudflare' | 'vercel' | 'nginx'>('cloudflare')

  const hasIos = iosAppId.trim().length > 0
  const hasAndroid = androidPkg.trim().length > 0 || androidShaText.trim().length > 0
  const hasAny = hasIos || hasAndroid

  const iosRule: IosAppRule[] = useMemo(
    () =>
      hasIos
        ? [
            {
              appId: iosAppId,
              paths: iosPathsText.split(',').map((s) => s.trim()).filter(Boolean),
              useModernComponents: iosModern,
              queryExclude: iosQueryExclude,
            },
          ]
        : [],
    [hasIos, iosAppId, iosPathsText, iosModern, iosQueryExclude],
  )

  const androidApps: AndroidAppConfig[] = useMemo(
    () =>
      hasAndroid
        ? [
            {
              packageName: androidPkg,
              sha256Fingerprints: androidShaText.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean),
            },
          ]
        : [],
    [hasAndroid, androidPkg, androidShaText],
  )

  const issues = useMemo(
    () => (hasAny ? validateDeepLinks(iosRule, androidApps) : []),
    [hasAny, iosRule, androidApps],
  )

  const aasaOutput = useMemo(
    () => (hasIos ? buildAasaJson(iosRule, includeWebCreds) : ''),
    [hasIos, iosRule, includeWebCreds],
  )
  const assetLinksOutput = useMemo(
    () => (hasAndroid ? buildAssetLinksJson(androidApps) : ''),
    [hasAndroid, androidApps],
  )
  const headerSnippet = useMemo(() => buildServerHeaderSnippets(headerTarget), [headerTarget])

  const loadSample = () => {
    setIosAppId('AB12CD34EF.com.northstar.wallet')
    setIosPathsText('/pay/*, /invite/*, NOT /admin/*')
    setIosModern(true)
    setIosQueryExclude('')
    setAndroidPkg('com.northstar.wallet')
    setAndroidShaText('146d e983 c573 0650 d8ee b995 2f34 fc64 16a0 8342 e61d beaa a88a 0d96 b020 3c4f')
  }

  const clearAll = () => {
    setIosAppId('')
    setIosQueryExclude('')
    setAndroidPkg('')
    setAndroidShaText('')
  }

  const downloadText = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="deeplink-app-schema" data={APP_SCHEMA} />
      <JsonLd id="deeplink-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'AASA & assetlinks.json Builder' }]} />

      <ToolHeader
        title="Universal Deep-Link"
        highlight="AASA & assetlinks Builder"
        description="Build and validate Apple apple-app-site-association (no extension) and Android assetlinks.json files side by side with automatic SHA-256 formatting and CDN header rules."
        badges={[
          { icon: Link2, label: 'iOS + Android unified' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Enter iOS & Android IDs', active: !hasAny, done: hasAny },
            { label: '2. Validate formats & headers', active: hasAny, done: hasAny && issues.length === 0 },
            { label: '3. Download .well-known files', active: hasAny, done: false },
          ]}
        />

        <Panel
          title="Step 1 · iOS Universal Links & Android App Links Configuration"
          icon={Link2}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample App
              </button>
              {hasAny ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                iOS · apple-app-site-association
              </h3>
              <input
                value={iosAppId}
                onChange={(e) => setIosAppId(e.target.value)}
                placeholder="TEAMID1234.com.example.app"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={iosPathsText}
                onChange={(e) => setIosPathsText(e.target.value)}
                placeholder="/app/*, /invite/*"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex flex-wrap gap-4">
                <Switch
                  checked={iosModern}
                  onChange={setIosModern}
                  label="iOS 13+ components syntax"
                />
                <Switch
                  checked={includeWebCreds}
                  onChange={setIncludeWebCreds}
                  label="Include webcredentials"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Android · assetlinks.json
              </h3>
              <input
                value={androidPkg}
                onChange={(e) => setAndroidPkg(e.target.value)}
                placeholder="com.example.app"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <textarea
                rows={3}
                value={androidShaText}
                onChange={(e) => setAndroidShaText(e.target.value)}
                placeholder="Paste 64-hex SHA-256 fingerprint(s) — spaces/colons auto-normalized (one per line for Debug + Play Signing)..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </Panel>

        {hasAny ? (
          <>
            <StatStrip
              items={[
                { label: 'iOS Rules', value: hasIos ? 'Configured' : 'Skipped' },
                { label: 'Android Package', value: hasAndroid ? 'Configured' : 'Skipped' },
                {
                  label: 'Validation',
                  value: issues.length === 0 ? 'All Valid' : `${issues.length} Issue(s)`,
                  tone: issues.length === 0 ? 'ok' : 'warn',
                  icon: issues.length === 0 ? CheckCircle2 : AlertTriangle,
                },
                { label: 'MIME Type Required', value: 'application/json' },
              ]}
            />

            {issues.length > 0 ? (
              <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {issues.map((iss, i) => (
                  <div key={i}>
                    • <strong>[{iss.platform.toUpperCase()}]</strong> {iss.message}
                  </div>
                ))}
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-2">
              {aasaOutput ? (
                <Panel
                  title="Step 2 · /.well-known/apple-app-site-association"
                  action={<CopyButton value={aasaOutput} label="Copy AASA" />}
                >
                  <pre className="max-h-60 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    {aasaOutput}
                  </pre>
                  <button
                    type="button"
                    onClick={() => downloadText(aasaOutput, 'apple-app-site-association')}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    Download (No Extension)
                  </button>
                </Panel>
              ) : null}

              {assetLinksOutput ? (
                <Panel
                  title="Step 2 · /.well-known/assetlinks.json"
                  action={<CopyButton value={assetLinksOutput} label="Copy assetlinks" />}
                >
                  <pre className="max-h-60 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    {assetLinksOutput}
                  </pre>
                  <button
                    type="button"
                    onClick={() => downloadText(assetLinksOutput, 'assetlinks.json')}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    Download assetlinks.json
                  </button>
                </Panel>
              ) : null}
            </div>

            <Panel
              title="Step 3 · Hosting Header Rules (Prevent Redirect & MIME Failures)"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={headerTarget}
                    onChange={(e) => setHeaderTarget(e.target.value as typeof headerTarget)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="cloudflare">Cloudflare Pages (_headers)</option>
                    <option value="vercel">Vercel (vercel.json)</option>
                    <option value="nginx">Nginx Config</option>
                  </select>
                  <CopyButton value={headerSnippet} label="Copy Snippet" />
                </div>
              }
            >
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                {headerSnippet}
              </pre>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Build iOS PrivacyInfo.xcprivacy', to: '/tools/ios-privacy-manifest', payload: '' },
                { label: 'Build CSP Security Header', to: '/tools/csp-generator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Configure Reliable iOS & Android Deep Links"
        howToIntro="Generate valid AASA and Digital Asset Links files alongside exact MIME header rules."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Universal Links & App Links Questions"
        faqIntro="Why extensionless URLs, SHA-256 colons, and HTTP 200 status codes matter."
        faqs={FAQ_ITEMS}
        toolId="deep-link-manifest"
        category="Dev"
      />
    </div>
  )
}

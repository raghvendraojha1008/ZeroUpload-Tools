import { useMemo, useState } from 'react'
import { CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  auditCspHeader,
  buildCspHeader,
  getCspPreset,
  type CspDirectives,
  type CspPresetId,
} from '../features/csp-generator/csp'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/csp-generator/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'CSP Header Builder & Policy Auditor',
  description:
    'Build Content-Security-Policy (CSP) headers with strict presets or audit existing headers for XSS and clickjacking gaps locally.',
  features: [
    'Strict, SPA/Vite, and AdSense-Ready CSP baseline presets',
    'Live static auditor flagging unsafe-inline, unsafe-eval, and wildcards',
    'One-click copy for Cloudflare _headers or Nginx',
  ],
})

const DIRECTIVE_KEYS = [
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

export function CspGenerator() {
  usePageMeta(PAGE_META.cspGenerator)

  const [mode, setMode] = useState<'build' | 'audit'>('build')
  const [preset, setPreset] = useState<CspPresetId>('spa-vite')
  const [directives, setDirectives] = useState<CspDirectives>(() => getCspPreset('spa-vite'))
  const [customHeader, setCustomHeader] = useState('')

  const generatedHeader = useMemo(() => buildCspHeader(directives), [directives])
  const activeHeader = mode === 'build' ? generatedHeader : customHeader
  const findings = useMemo(() => auditCspHeader(activeHeader), [activeHeader])
  const highRisks = findings.filter((f) => f.severity === 'high').length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="csp-generator-app-schema" data={APP_SCHEMA} />
      <JsonLd id="csp-generator-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'CSP Builder & Auditor' }]} />

      <ToolHeader
        title="CSP Header"
        highlight="Builder & Auditor"
        description="Generate strict Content-Security-Policy headers from clean presets or audit an existing policy for unsafe-inline, unsafe-eval, and clickjacking gaps locally."
        badges={[
          { icon: ShieldCheck, label: 'XSS & clickjacking audit' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Choose Preset or Paste CSP', done: Boolean(activeHeader), active: !activeHeader },
              { label: 'Audit Risks', active: Boolean(activeHeader) },
              { label: 'Copy Header', active: Boolean(activeHeader) },
            ]}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('build')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                mode === 'build'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Builder Mode
            </button>
            <button
              type="button"
              onClick={() => setMode('audit')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                mode === 'audit'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Paste &amp; Audit Mode
            </button>
          </div>
        </div>

        {activeHeader && (
          <StatStrip
            items={[
              {
                label: 'High Risk Issues',
                value: String(highRisks),
                icon: highRisks > 0 ? ShieldAlert : CheckCircle2,
                tone: highRisks > 0 ? 'warn' : 'ok',
              },
              { label: 'Total Findings', value: String(findings.length), icon: ShieldCheck },
              { label: 'Header Length', value: `${activeHeader.length} chars`, icon: Lock },
            ]}
          />
        )}

        {mode === 'build' ? (
          <Panel title="1. Presets & Directives" subtitle="Select a baseline and customize any source list">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['strict', 'Strict Zero-Inline'],
                    ['spa-vite', 'SPA / Vite App'],
                    ['adsense-ready', 'AdSense / Analytics Ready'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPreset(id)
                      setDirectives(getCspPreset(id))
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      preset === id
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                {DIRECTIVE_KEYS.map((key) => (
                  <label key={key} className="block">
                    <span className="mb-1 block font-mono font-semibold text-slate-600 dark:text-slate-300">
                      {key}
                    </span>
                    <input
                      type="text"
                      value={directives[key]}
                      onChange={(e) => setDirectives((d) => ({ ...d, [key]: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-950"
                    />
                  </label>
                ))}
              </div>

              <Switch
                checked={directives.upgradeInsecureRequests}
                onChange={(v) => setDirectives((d) => ({ ...d, upgradeInsecureRequests: v }))}
                label="Include upgrade-insecure-requests"
              />
            </div>
          </Panel>
        ) : (
          <Panel title="1. Paste Existing CSP Header" subtitle="Audit any Content-Security-Policy string">
            <textarea
              value={customHeader}
              onChange={(e) => setCustomHeader(e.target.value)}
              rows={4}
              spellCheck={false}
              placeholder="default-src 'self'; script-src 'self' 'unsafe-inline';"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
            />
          </Panel>
        )}

        {activeHeader && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Generated Content-Security-Policy"
              subtitle="Ready for _headers or Nginx"
              action={<CopyButton value={`Content-Security-Policy: ${activeHeader}`} label="Copy Header" />}
            >
              <textarea
                readOnly
                value={`Content-Security-Policy: ${activeHeader}`}
                rows={5}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
              />
            </Panel>

            <Panel title="Security Audit Findings" subtitle="Static XSS & clickjacking check">
              <ul className="space-y-2 text-xs">
                {findings.map((f, idx) => (
                  <li
                    key={idx}
                    className={`rounded-lg px-3 py-2 ${
                      f.severity === 'high'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        : f.severity === 'medium'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    }`}
                  >
                    <span className="font-mono font-semibold">{f.directive}</span>: {f.message}
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        )}
      </div>

      <ToolGuide
        toolId="csp-generator"
        category="Security"
        howToTitle="How to build and audit a CSP header"
        howToIntro="Configure safe Content-Security-Policy directives and catch XSS gaps before deploying."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about CSP directives, unsafe-inline, and Cloudflare _headers."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Lock, MailCheck, ShieldCheck, Sparkles } from 'lucide-react'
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
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/spf-dmarc-builder/content'
import {
  SPF_PROVIDERS,
  auditDmarcRecord,
  auditSpfRecord,
  buildDmarcRecord,
  buildSpfRecord,
  type DmarcConfig,
  type SpfConfig,
} from '../features/spf-dmarc-builder/emailAuth'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_PASTE_SPF =
  'v=spf1 include:_spf.google.com include:spf.protection.outlook.com include:servers.mcsv.net include:sendgrid.net include:amazonses.com include:custom-crm.example.com ptr ~all'
const SAMPLE_PASTE_DMARC = 'v=DMARC1; p=none; sp=none; rua=mailto:dmarc@example.com;'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SPF, DKIM & DMARC Builder + 10-Lookup Auditor',
  description:
    'Generate RFC 7208 SPF and RFC 7489 DMARC DNS records locally while monitoring the 10-DNS-lookup limit and catching duplicate or deprecated mechanisms with zero email gates.',
  features: [
    'Live RFC 7208 10-DNS-lookup budget meter across popular SaaS senders',
    'Audit pasted SPF/DMARC strings for PermError, +all, ptr, and missing mailto: rua tags',
    'Zero corporate email lead-gen gate or monthly dashboard upsell',
  ],
})

export function SpfDmarcBuilder() {
  usePageMeta(PAGE_META.spfDmarcBuilder)

  const [mode, setMode] = useState<'build' | 'audit'>('build')

  const [spfCfg, setSpfCfg] = useState<SpfConfig>({
    selectedProviderIds: [],
    customIncludes: [],
    ipv4s: [],
    ipv6s: [],
    allowMx: false,
    allowA: false,
    allQualifier: '~all',
  })
  const [customIncludesText, setCustomIncludesText] = useState('')
  const [ipv4Text, setIpv4Text] = useState('')

  const [dmarcCfg, setDmarcCfg] = useState<DmarcConfig>({
    policy: 'none',
    subdomainPolicy: 'inherit',
    pct: 100,
    ruaEmails: [],
    rufEmails: [],
    adkim: 'r',
    aspf: 'r',
  })
  const [ruaText, setRuaText] = useState('')
  const [dkimSelector, setDkimSelector] = useState('')
  const [domainName, setDomainName] = useState('')

  const [auditSpfInput, setAuditSpfInput] = useState('')
  const [auditDmarcInput, setAuditDmarcInput] = useState('')

  const hasBuildInput =
    spfCfg.selectedProviderIds.length > 0 ||
    customIncludesText.trim().length > 0 ||
    ipv4Text.trim().length > 0 ||
    spfCfg.allowMx ||
    spfCfg.allowA ||
    ruaText.trim().length > 0 ||
    dkimSelector.trim().length > 0

  const hasAuditInput = auditSpfInput.trim().length > 0 || auditDmarcInput.trim().length > 0
  const hasInput = mode === 'build' ? hasBuildInput : hasAuditInput

  const activeSpfString = useMemo(() => {
    if (mode === 'audit') return auditSpfInput
    if (!hasBuildInput) return ''
    return buildSpfRecord({
      ...spfCfg,
      customIncludes: customIncludesText.split(',').map((s) => s.trim()).filter(Boolean),
      ipv4s: ipv4Text.split(',').map((s) => s.trim()).filter(Boolean),
    })
  }, [mode, auditSpfInput, hasBuildInput, spfCfg, customIncludesText, ipv4Text])

  const activeDmarcString = useMemo(() => {
    if (mode === 'audit') return auditDmarcInput
    if (!hasBuildInput) return ''
    return buildDmarcRecord({
      ...dmarcCfg,
      ruaEmails: ruaText.split(',').map((s) => s.trim()).filter(Boolean),
    })
  }, [mode, auditDmarcInput, hasBuildInput, dmarcCfg, ruaText])

  const spfAudit = useMemo(
    () => (activeSpfString.trim() ? auditSpfRecord(activeSpfString) : null),
    [activeSpfString],
  )
  const dmarcFindings = useMemo(
    () => (activeDmarcString.trim() ? auditDmarcRecord(activeDmarcString) : []),
    [activeDmarcString],
  )

  const toggleProvider = (id: string) => {
    setSpfCfg((prev) => ({
      ...prev,
      selectedProviderIds: prev.selectedProviderIds.includes(id)
        ? prev.selectedProviderIds.filter((x) => x !== id)
        : [...prev.selectedProviderIds, id],
    }))
  }

  const loadSample = () => {
    if (mode === 'audit') {
      setAuditSpfInput(SAMPLE_PASTE_SPF)
      setAuditDmarcInput(SAMPLE_PASTE_DMARC)
    } else {
      setDomainName('example.com')
      setSpfCfg((prev) => ({
        ...prev,
        selectedProviderIds: ['google', 'postmark', 'mailchimp'],
        allowMx: false,
        allowA: false,
        allQualifier: '~all',
      }))
      setRuaText('dmarc-reports@example.com')
      setDkimSelector('google')
    }
  }

  const clearAll = () => {
    setSpfCfg({
      selectedProviderIds: [],
      customIncludes: [],
      ipv4s: [],
      ipv6s: [],
      allowMx: false,
      allowA: false,
      allQualifier: '~all',
    })
    setCustomIncludesText('')
    setIpv4Text('')
    setRuaText('')
    setDkimSelector('')
    setDomainName('')
    setAuditSpfInput('')
    setAuditDmarcInput('')
  }

  const hostSuffix = domainName.trim() ? `.${domainName.trim()}` : ''

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="spf-dmarc-app-schema" data={APP_SCHEMA} />
      <JsonLd id="spf-dmarc-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SPF & DMARC Builder' }]} />

      <ToolHeader
        title="SPF, DKIM & DMARC"
        highlight="Builder + 10-Lookup Auditor"
        description="Build RFC-compliant SPF and DMARC DNS records or audit existing TXT strings locally—with a live 10-DNS-lookup budget meter and zero corporate email lead-gen gates."
        badges={[
          { icon: MailCheck, label: 'RFC 7208 lookup meter' },
          { icon: Lock, label: 'No email gate' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Select mailers or paste DNS TXT', active: !hasInput, done: hasInput },
            {
              label: '2. Check 10-lookup ceiling & DMARC rules',
              active: hasInput,
              done: Boolean(spfAudit && spfAudit.totalEstimatedLookups <= 10 && spfAudit.findings.length === 0),
            },
            { label: '3. Copy TXT records to DNS', active: hasInput, done: false },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('build')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              mode === 'build'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Interactive DNS Builder
          </button>
          <button
            type="button"
            onClick={() => setMode('audit')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              mode === 'audit'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Paste & Audit Existing SPF / DMARC
          </button>
        </div>

        <Panel
          title={mode === 'build' ? 'Step 1 · Select Senders & Policy' : 'Step 1 · Paste Existing DNS TXT Records'}
          icon={ShieldCheck}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                {mode === 'audit' ? 'Load Over-Limit SPF' : 'Load Sample Setup'}
              </button>
              {hasInput ? (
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
          {mode === 'build' ? (
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Authorized Sending Services (shows estimated nested DNS lookups)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SPF_PROVIDERS.map((p) => {
                    const active = spfCfg.selectedProviderIds.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProvider(p.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {p.name} <span className="font-mono text-[10px] opacity-70">({p.estimatedLookups})</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  placeholder="Domain (optional, e.g. acme.com)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={customIncludesText}
                  onChange={(e) => setCustomIncludesText(e.target.value)}
                  placeholder="Extra include domains (comma-sep)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={ipv4Text}
                  onChange={(e) => setIpv4Text(e.target.value)}
                  placeholder="Static IPv4 / CIDR (comma-sep)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={spfCfg.allQualifier}
                  onChange={(e) =>
                    setSpfCfg((c) => ({ ...c, allQualifier: e.target.value as SpfConfig['allQualifier'] }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="~all">~all (SoftFail — safest rollout)</option>
                  <option value="-all">-all (HardFail — strict)</option>
                  <option value="?all">?all (Neutral)</option>
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={dmarcCfg.policy}
                  onChange={(e) =>
                    setDmarcCfg((c) => ({ ...c, policy: e.target.value as DmarcConfig['policy'] }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="none">DMARC p=none (Monitor reports first)</option>
                  <option value="quarantine">DMARC p=quarantine (Send failing to spam)</option>
                  <option value="reject">DMARC p=reject (Block spoofed email)</option>
                </select>
                <select
                  value={dmarcCfg.subdomainPolicy}
                  onChange={(e) =>
                    setDmarcCfg((c) => ({
                      ...c,
                      subdomainPolicy: e.target.value as DmarcConfig['subdomainPolicy'],
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="inherit">Subdomains: inherit p=</option>
                  <option value="reject">Subdomains sp=reject</option>
                  <option value="quarantine">Subdomains sp=quarantine</option>
                  <option value="none">Subdomains sp=none</option>
                </select>
                <input
                  value={ruaText}
                  onChange={(e) => setRuaText(e.target.value)}
                  placeholder="DMARC Aggregate RUA email (dmarc@...)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={dkimSelector}
                  onChange={(e) => setDkimSelector(e.target.value)}
                  placeholder="DKIM Selector (e.g. google, s1)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="flex flex-wrap gap-5">
                <Switch
                  checked={spfCfg.allowMx}
                  onChange={(v) => setSpfCfg((c) => ({ ...c, allowMx: v }))}
                  label="Include `mx` (+1 lookup)"
                />
                <Switch
                  checked={spfCfg.allowA}
                  onChange={(v) => setSpfCfg((c) => ({ ...c, allowA: v }))}
                  label="Include `a` (+1 lookup)"
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              <textarea
                rows={4}
                value={auditSpfInput}
                onChange={(e) => setAuditSpfInput(e.target.value)}
                placeholder="Paste existing SPF TXT string(s) (v=spf1 ...)..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <textarea
                rows={4}
                value={auditDmarcInput}
                onChange={(e) => setAuditDmarcInput(e.target.value)}
                placeholder="Paste existing DMARC TXT string (v=DMARC1; p=...)..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          )}
        </Panel>

        {hasInput ? (
          <>
            {spfAudit ? (
              <StatStrip
                items={[
                  {
                    label: 'SPF DNS Lookups',
                    value: `${spfAudit.totalEstimatedLookups} / 10 max`,
                    tone: spfAudit.totalEstimatedLookups <= 8 ? 'ok' : 'warn',
                    icon: spfAudit.totalEstimatedLookups <= 10 ? CheckCircle2 : AlertTriangle,
                  },
                  { label: 'Direct Mechanisms', value: String(spfAudit.directMechanisms) },
                  { label: 'SPF Length', value: `${spfAudit.lengthBytes} / 255 B` },
                  {
                    label: 'Audit Findings',
                    value: String(spfAudit.findings.length + dmarcFindings.length),
                    tone: spfAudit.findings.length + dmarcFindings.length === 0 ? 'ok' : 'warn',
                  },
                ]}
              />
            ) : null}

            {(spfAudit?.findings.length ?? 0) + dmarcFindings.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {[...(spfAudit?.findings ?? []), ...dmarcFindings].map((f, i) => (
                  <div key={i}>
                    • <strong>[{f.protocol}]</strong> {f.message}
                  </div>
                ))}
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-2">
              {activeSpfString ? (
                <Panel
                  title={`Step 2 & 3 · SPF TXT Record (Host: @${hostSuffix})`}
                  action={<CopyButton value={activeSpfString} label="Copy SPF" />}
                >
                  <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                    {activeSpfString}
                  </pre>
                </Panel>
              ) : null}

              {activeDmarcString ? (
                <Panel
                  title={`Step 2 & 3 · DMARC TXT Record (Host: _dmarc${hostSuffix})`}
                  action={<CopyButton value={activeDmarcString} label="Copy DMARC" />}
                >
                  <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                    {activeDmarcString}
                  </pre>
                  {dkimSelector.trim() ? (
                    <p className="mt-2 font-mono text-[11px] text-slate-500">
                      DKIM host format: <strong>{dkimSelector.trim()}._domainkey{hostSuffix || '.yourdomain.com'}</strong>
                    </p>
                  ) : null}
                </Panel>
              ) : null}
            </div>

            <PipelineBar
              targets={[
                { label: 'Inspect SSL / CSR Keys', to: '/tools/ssl-csr-decoder', payload: '' },
                { label: 'Build CSP Security Header', to: '/tools/csp-generator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Build SPF & DMARC Records Within the 10-Lookup Limit"
        howToIntro="Avoid RFC 7208 PermError delivery outages and configure staged DMARC protection without email gates."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="SPF, DKIM & DMARC Questions"
        faqIntro="DNS lookup limits, multiple TXT records, and safe rollout cadence."
        faqs={FAQ_ITEMS}
        toolId="spf-dmarc-builder"
        category="Security"
      />
    </div>
  )
}

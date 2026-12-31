import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText, Globe, Inbox, Lock, Printer, RotateCcw, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/dpdp-ready/content'
import {
  AUDIT_ITEMS,
  DATA_FIELD_OPTIONS,
  LANG_PACK,
  buildBannerSnippet,
  buildDsrHtmlFile,
  buildNoticeHtmlFile,
  buildNoticeMarkdown,
  type BannerPosition,
  type DpdpTabId,
  type DsrMode,
} from '../features/dpdp-ready/dpdp'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'DPDP Ready — India Compliance Starter Kit',
  description:
    'Free client-side toolkit for India DPDP Act (2023) technical readiness: 10-point self-audit, multilingual consent banner generator, privacy notice generator, and DSR form generator.',
  features: [
    'Interactive 10-point DPDP readiness score & printable PDF report',
    'Multilingual consent banner script (10 Indian languages + Consent Mode v2)',
    'Publish-ready DPDP privacy notice generator (HTML & Markdown)',
    'Standalone data principal request (DSR) form exporter',
  ],
})

const INPUT_CLS =
  'mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

const STORAGE_KEY = 'cdt-dpdp-ready-v1'
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

function getDefaultMonthYear(): string {
  const now = new Date()
  return `${MONTH_NAMES[now.getUTCMonth()]} ${now.getUTCFullYear()}`
}

export function DpdpReady() {
  const toast = useToast()
  usePageMeta(PAGE_META.dpdpReady)

  const [tab, setTab] = useState<DpdpTabId>('audit')
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    const target = new Date('2027-05-13T00:00:00+05:30').getTime()
    setDaysLeft(Math.max(0, Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24))))
  }, [])

  // Audit
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const score = useMemo(
    () => AUDIT_ITEMS.reduce((sum, item) => sum + (checked[item.id] ? item.weight : 0), 0),
    [checked],
  )
  const missingFixes = useMemo(() => AUDIT_ITEMS.filter((i) => !checked[i.id]).slice(0, 4), [checked])

  // Consent Banner
  const [bnBrand, setBnBrand] = useState('Acme Clinic')
  const [bnPolicy, setBnPolicy] = useState('/privacy-policy')
  const [bnLang, setBnLang] = useState('en')
  const [bnPreviewLang, setBnPreviewLang] = useState('en')
  const [bnPos, setBnPos] = useState<BannerPosition>('bottom-right')
  const [bnColor, setBnColor] = useState('#4f46e5')
  const [bnSwitcher, setBnSwitcher] = useState(true)
  const [bnPurposes, setBnPurposes] = useState('analytics, callbacks, and essential site features')
  const [bnLog, setBnLog] = useState(true)

  const bannerSnippet = useMemo(
    () =>
      buildBannerSnippet({
        brand: bnBrand,
        policy: bnPolicy,
        defaultLang: bnLang,
        position: bnPos,
        accent: bnColor,
        switcher: bnSwitcher,
        purposes: bnPurposes,
        saveLog: bnLog,
      }),
    [bnBrand, bnPolicy, bnLang, bnPos, bnColor, bnSwitcher, bnPurposes, bnLog],
  )

  // Privacy Notice
  const [pnCompany, setPnCompany] = useState('Acme Wellness Pvt. Ltd.')
  const [pnDomain, setPnDomain] = useState('https://example.in')
  const [pnEmail, setPnEmail] = useState('privacy@example.in')
  const [pnRetention, setPnRetention] = useState('24 months from last interaction (or as required by law)')
  const [pnAddress, setPnAddress] = useState('Bengaluru, Karnataka, India')
  const [pnPurpose, setPnPurpose] = useState(
    'Responding to customer inquiries, delivering requested services/orders, sending transactional updates, and improving website reliability.',
  )
  const [pnProcessors, setPnProcessors] = useState('Cloudflare, Razorpay, Google Analytics, WhatsApp Business API')
  const [pnDate, setPnDate] = useState(getDefaultMonthYear)
  const [pnFields, setPnFields] = useState<string[]>([
    'Full name',
    'Phone / WhatsApp number',
    'Email address',
    'IP address & browser cookies',
  ])

  const noticeData = useMemo(
    () => ({
      company: pnCompany,
      domain: pnDomain,
      email: pnEmail,
      retention: pnRetention,
      address: pnAddress,
      purpose: pnPurpose,
      processors: pnProcessors,
      fields: pnFields,
      date: pnDate.trim() || getDefaultMonthYear(),
    }),
    [pnCompany, pnDomain, pnEmail, pnRetention, pnAddress, pnPurpose, pnProcessors, pnFields, pnDate],
  )
  const noticeMarkdown = useMemo(() => buildNoticeMarkdown(noticeData), [noticeData])
  const noticeHtml = useMemo(() => buildNoticeHtmlFile(noticeData), [noticeData])

  // DSR Form
  const [dsrBrand, setDsrBrand] = useState('Acme Wellness Pvt. Ltd.')
  const [dsrMode, setDsrMode] = useState<DsrMode>('mailto')
  const [dsrTarget, setDsrTarget] = useState('privacy@example.in')
  const [dsrSla, setDsrSla] = useState('We acknowledge all requests within 48 hours and aim to resolve within 7 business days.')
  const dsrHtml = useMemo(
    () => buildDsrHtmlFile({ brand: dsrBrand, mode: dsrMode, target: dsrTarget, sla: dsrSla }),
    [dsrBrand, dsrMode, dsrTarget, dsrSla],
  )

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const s = JSON.parse(saved)
        if (s.checked && typeof s.checked === 'object') setChecked(s.checked)
        if (typeof s.bnBrand === 'string') setBnBrand(s.bnBrand)
        if (typeof s.bnPolicy === 'string') setBnPolicy(s.bnPolicy)
        if (typeof s.bnLang === 'string') {
          setBnLang(s.bnLang)
          setBnPreviewLang(s.bnLang)
        }
        if (s.bnPos === 'bottom' || s.bnPos === 'bottom-right') setBnPos(s.bnPos)
        if (typeof s.bnColor === 'string') setBnColor(s.bnColor)
        if (typeof s.bnSwitcher === 'boolean') setBnSwitcher(s.bnSwitcher)
        if (typeof s.bnPurposes === 'string') setBnPurposes(s.bnPurposes)
        if (typeof s.bnLog === 'boolean') setBnLog(s.bnLog)
        if (typeof s.pnCompany === 'string') setPnCompany(s.pnCompany)
        if (typeof s.pnDomain === 'string') setPnDomain(s.pnDomain)
        if (typeof s.pnEmail === 'string') setPnEmail(s.pnEmail)
        if (typeof s.pnRetention === 'string') setPnRetention(s.pnRetention)
        if (typeof s.pnAddress === 'string') setPnAddress(s.pnAddress)
        if (typeof s.pnPurpose === 'string') setPnPurpose(s.pnPurpose)
        if (typeof s.pnProcessors === 'string') setPnProcessors(s.pnProcessors)
        if (typeof s.pnDate === 'string') setPnDate(s.pnDate)
        if (Array.isArray(s.pnFields)) setPnFields(s.pnFields)
        if (typeof s.dsrBrand === 'string') setDsrBrand(s.dsrBrand)
        if (s.dsrMode === 'mailto' || s.dsrMode === 'whatsapp' || s.dsrMode === 'webhook') setDsrMode(s.dsrMode)
        if (typeof s.dsrTarget === 'string') setDsrTarget(s.dsrTarget)
        if (typeof s.dsrSla === 'string') setDsrSla(s.dsrSla)
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          checked,
          bnBrand,
          bnPolicy,
          bnLang,
          bnPos,
          bnColor,
          bnSwitcher,
          bnPurposes,
          bnLog,
          pnCompany,
          pnDomain,
          pnEmail,
          pnRetention,
          pnAddress,
          pnPurpose,
          pnProcessors,
          pnDate,
          pnFields,
          dsrBrand,
          dsrMode,
          dsrTarget,
          dsrSla,
        }),
      )
    } catch {
      // Ignore storage errors
    }
  }, [
    hydrated,
    checked,
    bnBrand,
    bnPolicy,
    bnLang,
    bnPos,
    bnColor,
    bnSwitcher,
    bnPurposes,
    bnLog,
    pnCompany,
    pnDomain,
    pnEmail,
    pnRetention,
    pnAddress,
    pnPurpose,
    pnProcessors,
    pnDate,
    pnFields,
    dsrBrand,
    dsrMode,
    dsrTarget,
    dsrSla,
  ])

  const pvLang = LANG_PACK[bnPreviewLang] || LANG_PACK.en

  const tabs: Array<{ id: DpdpTabId; label: string }> = [
    { id: 'audit', label: '1. Readiness Checker' },
    { id: 'banner', label: '2. Consent Banner' },
    { id: 'notice', label: '3. Privacy Notice' },
    { id: 'dsr', label: '4. Data Request Form' },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="dpdp-ready-app-schema" data={APP_SCHEMA} />
      <JsonLd id="dpdp-ready-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'DPDP Ready Kit' }]} />

      <ToolHeader
        title="DPDP Ready —"
        highlight="India Compliance Kit"
        description="Prepare technical readiness artifacts for India's DPDP Act (May 13, 2027 deadline): run a 10-point audit, generate a multilingual consent banner script, publish a privacy notice, and export a customer data request form."
        badges={[
          { icon: ShieldCheck, label: '10 Indian languages' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Readiness Score', value: `${score} / 100`, icon: ShieldCheck, tone: score >= 80 ? 'ok' : undefined },
            { label: 'DPDP Deadline', value: daysLeft !== null ? `${daysLeft} days left` : 'May 13, 2027', icon: Globe },
            { label: 'Privacy', value: 'Zero Uploads', icon: Lock, tone: 'ok' },
          ]}
        />

        <StepRoadmap
          steps={[
            { label: '10-Point Readiness Audit', done: Object.values(checked).some(Boolean), active: tab === 'audit' },
            { label: 'Consent Banner & Notice', done: tab === 'dsr', active: tab === 'banner' || tab === 'notice' },
            { label: 'Export DSR Form', done: false, active: tab === 'dsr' },
          ]}
        />

        <PipelineBar
          targets={[
            { label: 'PII Shield Redactor', to: '/tools/pii-shield', payload: noticeMarkdown },
            { label: 'Markdown to Clean PDF', to: '/tools/markdown-to-pdf', payload: noticeMarkdown },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                tab === t.id
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: AUDIT */}
        {tab === 'audit' && (
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Panel
                title="10-Point DPDP Readiness Self-Audit"
                icon={ShieldCheck}
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setChecked({})
                      toast('Checklist reset')
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    <RotateCcw className="size-3" /> Reset
                  </button>
                }
              >
                <div className="space-y-2">
                  {AUDIT_ITEMS.map((item) => {
                    const isOn = Boolean(checked[item.id])
                    return (
                      <label
                        key={item.id}
                        className={cn(
                          'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors',
                          isOn
                            ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isOn}
                          onChange={(e) => setChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))}
                          className="mt-0.5 accent-indigo-600"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                            <span>{item.title}</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {item.weight} pts
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </Panel>
            </div>

            <div className="lg:col-span-5">
              <Panel title="Score & Priority Fixes" icon={FileText}>
                <div className="space-y-4 text-xs">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{score} / 100</div>
                    <div className="mt-1 font-semibold text-slate-700 dark:text-slate-300">
                      {score >= 80 ? 'Strong Foundation' : score >= 45 ? 'Partially Ready' : 'Needs Immediate Setup'}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Recommended Next Fixes</div>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      {missingFixes.length > 0 ? (
                        missingFixes.map((f) => <li key={f.id}>• {f.fix}</li>)
                      ) : (
                        <li className="font-semibold text-emerald-600 dark:text-emerald-400">All 10 technical safeguards checked.</li>
                      )}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                    >
                      <Printer className="size-3.5" /> Print PDF Report
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('banner')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      Generate Banner →
                    </button>
                  </div>
                </div>
              </Panel>
            </div>
          </div>
        )}

        {/* TAB 2: CONSENT BANNER */}
        {tab === 'banner' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Banner Configuration" icon={Globe}>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Business / Site Name</label>
                    <input value={bnBrand} onChange={(e) => setBnBrand(e.target.value)} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Privacy Notice URL</label>
                    <input value={bnPolicy} onChange={(e) => setBnPolicy(e.target.value)} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Default Language</label>
                    <select
                      value={bnLang}
                      onChange={(e) => {
                        setBnLang(e.target.value)
                        setBnPreviewLang(e.target.value)
                      }}
                      className={INPUT_CLS}
                    >
                      {Object.entries(LANG_PACK).map(([code, obj]) => (
                        <option key={code} value={code}>
                          {obj.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Position</label>
                    <select value={bnPos} onChange={(e) => setBnPos(e.target.value as BannerPosition)} className={INPUT_CLS}>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom">Bottom Full Width</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Accent Color</label>
                    <div className="mt-1 flex items-center gap-2 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
                      <input type="color" value={bnColor} onChange={(e) => setBnColor(e.target.value)} className="h-5 w-6 cursor-pointer border-0 bg-transparent" />
                      <span className="font-mono text-[11px]">{bnColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Language Switcher</label>
                    <select value={bnSwitcher ? 'yes' : 'no'} onChange={(e) => setBnSwitcher(e.target.value === 'yes')} className={INPUT_CLS}>
                      <option value="yes">Show selector</option>
                      <option value="no">Single language</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Purposes Disclosed</label>
                  <input value={bnPurposes} onChange={(e) => setBnPurposes(e.target.value)} className={INPUT_CLS} />
                </div>
                <label className="flex items-center gap-2 pt-1 text-slate-600 dark:text-slate-300">
                  <input type="checkbox" checked={bnLog} onChange={(e) => setBnLog(e.target.checked)} className="accent-indigo-600" />
                  Save timestamped receipt in <code>localStorage</code> (<code>dpdp_consent_v1</code>)
                </label>
              </div>
            </Panel>

            <Panel
              title="Live Preview & Embed Code"
              icon={FileText}
              action={<CopyButton value={bannerSnippet} label="Copy Script" variant="solid" />}
            >
              <div className="space-y-3">
                <div className="relative min-h-[180px] overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                  <div className="space-y-2 opacity-40">
                    <div className="h-4 w-32 rounded bg-slate-300 dark:bg-slate-700" />
                    <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <div
                    className={cn(
                      'absolute border border-slate-300 bg-white p-3 text-[11px] text-slate-900 shadow-lg',
                      bnPos === 'bottom' ? 'bottom-0 left-0 right-0 flex flex-wrap items-center justify-between gap-2' : 'bottom-2.5 right-2.5 left-2.5 sm:left-auto sm:w-[320px] rounded-lg',
                    )}
                  >
                    <div className="flex-1 min-w-[160px]">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <strong>{pvLang.title}</strong>
                        {bnSwitcher && (
                          <select value={bnPreviewLang} onChange={(e) => setBnPreviewLang(e.target.value)} className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] text-slate-900">
                            {Object.entries(LANG_PACK).map(([code, obj]) => (
                              <option key={code} value={code}>
                                {obj.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                      <p className="text-[10.5px] leading-snug text-slate-700">
                        {pvLang.body.replace('{brand}', bnBrand || 'Our Website').replace('{purposes}', bnPurposes || 'essential features')}{' '}
                        <span className="font-semibold underline" style={{ color: bnColor }}>
                          {pvLang.link}
                        </span>
                        .
                      </p>
                    </div>
                    <div className={cn('flex gap-1.5', bnPos === 'bottom' ? '' : 'mt-2')}>
                      <button type="button" onClick={() => toast(`Preview: essential only (${bnPreviewLang})`)} className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[10px] font-semibold">
                        {pvLang.reject}
                      </button>
                      <button type="button" onClick={() => toast(`Preview: accepted (${bnPreviewLang})`)} className="rounded px-2 py-1 text-[10px] font-semibold text-white" style={{ backgroundColor: bnColor }}>
                        {pvLang.accept}
                      </button>
                    </div>
                  </div>
                </div>
                <textarea readOnly value={bannerSnippet} rows={10} className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-900/60" />
              </div>
            </Panel>
          </div>
        )}

        {/* TAB 3: PRIVACY NOTICE */}
        {tab === 'notice' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Business Details" icon={FileText}>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Legal / Business Name</label>
                    <input value={pnCompany} onChange={(e) => setPnCompany(e.target.value)} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Website URL</label>
                    <input value={pnDomain} onChange={(e) => setPnDomain(e.target.value)} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Grievance Email</label>
                    <input type="email" value={pnEmail} onChange={(e) => setPnEmail(e.target.value)} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Retention Period</label>
                    <input value={pnRetention} onChange={(e) => setPnRetention(e.target.value)} className={INPUT_CLS} />
                  </div>
                </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Business Address / City</label>
                      <input value={pnAddress} onChange={(e) => setPnAddress(e.target.value)} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Effective Date</label>
                      <input value={pnDate} onChange={(e) => setPnDate(e.target.value)} className={INPUT_CLS} />
                    </div>
                  </div>
                <div>
                  <div className="text-[10px] font-medium uppercase text-slate-500">Personal Data Collected</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {DATA_FIELD_OPTIONS.map((opt) => {
                      const active = pnFields.includes(opt)
                      return (
                        <label key={opt} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900">
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => setPnFields((prev) => (active ? prev.filter((x) => x !== opt) : [...prev, opt]))}
                            className="accent-indigo-600"
                          />
                          {opt}
                        </label>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Purpose of Processing</label>
                  <textarea rows={2} value={pnPurpose} onChange={(e) => setPnPurpose(e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Third-Party Processors</label>
                  <input value={pnProcessors} onChange={(e) => setPnProcessors(e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </Panel>

            <Panel
              title="Generated Privacy Notice"
              icon={FileText}
              action={
                <div className="flex items-center gap-2">
                  <CopyButton value={noticeMarkdown} label="Copy MD" variant="solid" />
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(noticeHtml, 'privacy-policy.html', 'text/html;charset=utf-8')
                      toast('Downloaded privacy-policy.html')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="size-3.5" /> HTML
                  </button>
                </div>
              }
            >
              <textarea readOnly value={noticeMarkdown} rows={18} className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-[11px] leading-relaxed dark:border-slate-800 dark:bg-slate-900/60" />
            </Panel>
          </div>
        )}

        {/* TAB 4: DSR FORM */}
        {tab === 'dsr' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Data Principal Request (DSR) Form" icon={Inbox}>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Business Name</label>
                  <input value={dsrBrand} onChange={(e) => setDsrBrand(e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Routing Method</label>
                  <select value={dsrMode} onChange={(e) => setDsrMode(e.target.value as DsrMode)} className={INPUT_CLS}>
                    <option value="mailto">Pre-Filled Email (Zero Backend)</option>
                    <option value="whatsapp">Send via WhatsApp</option>
                    <option value="webhook">POST to Webhook / Form Endpoint</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">
                    {dsrMode === 'mailto' ? 'Privacy / Grievance Email' : dsrMode === 'whatsapp' ? 'WhatsApp Number (with country code)' : 'Webhook Endpoint URL'}
                  </label>
                  <input value={dsrTarget} onChange={(e) => setDsrTarget(e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Response SLA</label>
                  <textarea rows={2} value={dsrSla} onChange={(e) => setDsrSla(e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </Panel>

            <Panel
              title="Standalone data-request.html"
              icon={FileText}
              action={
                <div className="flex items-center gap-2">
                  <CopyButton value={dsrHtml} label="Copy HTML" variant="solid" />
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(dsrHtml, 'data-request.html', 'text/html;charset=utf-8')
                      toast('Downloaded data-request.html')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="size-3.5" /> Download
                  </button>
                </div>
              }
            >
              <textarea readOnly value={dsrHtml} rows={16} className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-[11px] leading-relaxed dark:border-slate-800 dark:bg-slate-900/60" />
            </Panel>
          </div>
        )}

        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          <strong>Need to scrub sensitive files too?</strong> Use{' '}
          <Link to="/tools/pii-shield" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
            PII Shield Compliance Redactor
          </Link>{' '}
          to mask Aadhaar, PAN, GSTIN, UPI, cards, and phone numbers 100% locally with SHA-256 proof.
        </p>

        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          <strong>Disclaimer:</strong> DPDP Ready provides technical readiness starter templates only — it does not constitute legal advice or guarantee statutory compliance under India&apos;s DPDP Act (2023).
        </p>
      </div>

      <ToolGuide
        howToTitle="How to prepare your DPDP readiness kit"
        howToIntro="Audit your gaps and generate consent, notice, and DSR artifacts locally in minutes."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Key facts about India's DPDP Act (2023) technical readiness toolkit."
        faqs={FAQ_ITEMS}
        toolId="dpdp-ready"
        category="Security"
      />
    </div>
  )
}

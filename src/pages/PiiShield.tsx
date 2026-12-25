import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Download,
  FileCheck2,
  Image,
  Lock,
  Printer,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pii-shield/content'
import {
  DEFAULT_ENABLED_DETECTORS,
  DEMO_SAMPLE,
  DETECTORS,
  RAZORPAY_PAYMENT_URL,
  scrubComplianceText,
  sha256Hex,
  type RedactionStyle,
  type ScrubReport,
  type ShieldTabId,
} from '../features/pii-shield/shield'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'PII Shield — Zero-Upload Compliance Redactor',
  description:
    'Free 100% local PII redaction portal for India & global compliance. Detect and scrub Aadhaar, PAN, GSTIN, IFSC, UPI, cards, phones, and emails with SHA-256 redaction proof.',
  features: [
    'Auto-detect Aadhaar, PAN, GSTIN, IFSC, UPI, Luhn-checked cards, phones, emails & IPv4',
    'Three redaction modes: [LABEL], Partial Mask, and Solid Block',
    'Cryptographic SHA-256 Redaction Proof Certificate (printable PDF & JSON)',
    'Custom client/patient term masking with zero server uploads',
  ],
})

const INPUT_CLS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

export function PiiShield() {
  const toast = useToast()
  usePageMeta(PAGE_META.piiShield)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff

  const [tab, setTab] = useState<ShieldTabId>('scrubber')
  const [rawText, setRawText] = useState(() => handoff ?? '')
  const [isDragOver, setIsDragOver] = useState(false)
  const [sourceFile, setSourceFile] = useState(() => (handoff ? 'Pipeline Handoff' : 'Pasted Text'))
  const [customTerms, setCustomTerms] = useState('')
  const [style, setStyle] = useState<RedactionStyle>('label')
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => ({
    ...DEFAULT_ENABLED_DETECTORS,
  }))
  const [bulkFiles, setBulkFiles] = useState<Array<{ name: string; size: number }>>([])
  const [paymentNote, setPaymentNote] = useState('')
  const [report, setReport] = useState<ScrubReport>({
    sanitized: '',
    total: 0,
    counts: {},
    hashIn: '',
    hashOut: '',
    timestamp: '',
    sourceFile: 'Pasted Text',
    style: 'label',
  })

  const scrubResult = useMemo(
    () => scrubComplianceText(rawText, { enabled, style, customTerms }),
    [rawText, enabled, style, customTerms],
  )

  useEffect(() => {
    let cancelled = false
    if (!rawText.trim()) {
      setReport({
        sanitized: '',
        total: 0,
        counts: {},
        hashIn: '',
        hashOut: '',
        timestamp: '',
        sourceFile,
        style,
      })
      return
    }
    const timer = window.setTimeout(() => {
      Promise.all([sha256Hex(rawText), sha256Hex(scrubResult.sanitized)]).then(([hashIn, hashOut]) => {
        if (cancelled) return
        setReport({
          sanitized: scrubResult.sanitized,
          total: scrubResult.total,
          counts: scrubResult.counts,
          hashIn,
          hashOut,
          timestamp: new Date().toISOString(),
          sourceFile,
          style,
        })
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [rawText, scrubResult, sourceFile, style])

  const activeDetectorCount = useMemo(
    () => Object.values(enabled).filter(Boolean).length,
    [enabled],
  )

  function handleReset() {
    setRawText('')
    setCustomTerms('')
    setSourceFile('Pasted Text')
    setStyle('label')
    setEnabled({ ...DEFAULT_ENABLED_DETECTORS })
  }

  function handleFileUpload(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setSourceFile(file.name)
      setRawText(String(reader.result ?? ''))
      toast(`Loaded ${file.name} locally`)
    }
    reader.readAsText(file)
  }

  function handleDownloadScrubbed() {
    if (!scrubResult.sanitized) return
    const base = sourceFile.replace(/\.[^.]+$/, '') || 'document'
    triggerDownload(scrubResult.sanitized, `${base}_REDACTED.txt`, 'text/plain;charset=utf-8')
    toast(`Downloaded ${base}_REDACTED.txt`)
  }

  async function handleShareTool() {
    const shareUrl = 'https://cleandevtools.com/tools/pii-shield'
    const shareData = {
      title: 'PII Shield — Zero-Upload Aadhaar, PAN & DPDP Redactor',
      text: 'Free local-first tool to redact Aadhaar, PAN, GSTIN, UPI, cards, phones & emails right in your browser (0 bytes uploaded).',
      url: shareUrl,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareUrl)
        toast('Link copied — share PII Shield with your team!')
      }
    } catch {
      // User cancelled share sheet
    }
  }

  function handleRazorpayClick() {
    if (RAZORPAY_PAYMENT_URL) {
      window.open(RAZORPAY_PAYMENT_URL, '_blank', 'noopener,noreferrer')
      setPaymentNote('Opening Razorpay checkout in a new tab…')
    } else {
      setPaymentNote(
        'Owner setup: paste your live Razorpay Payment Page URL into RAZORPAY_PAYMENT_URL in src/features/pii-shield/shield.ts.',
      )
    }
  }

  const tabs: Array<{ id: ShieldTabId; label: string; icon: typeof ShieldCheck }> = [
    { id: 'scrubber', label: 'Document Scrubber', icon: ShieldCheck },
    { id: 'certificate', label: 'Proof Certificate', icon: FileCheck2 },
    { id: 'pro', label: 'Bulk & Pro Early Access', icon: Sparkles },
  ]

  const countEntries = Object.entries(scrubResult.counts)

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pii-shield-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pii-shield-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs
        items={[
          { label: 'Tools', to: '/' },
          { label: 'Security', to: '/tools/security' },
          { label: 'PII Shield' },
        ]}
      />

      <ToolHeader
        title="PII Shield —"
        highlight="Compliance Redactor"
        description="Auto-detect and redact Aadhaar, PAN, GSTIN, IFSC, UPI IDs, cards, phone numbers, emails, and custom terms 100% locally in your browser with SHA-256 redaction proof."
        badges={[
          { icon: ShieldCheck, label: 'India + Global PII' },
          { icon: Lock, label: '0 bytes uploaded' },
        ]}
      />

      <StatStrip
        items={[
          { label: 'Items Redacted', value: String(scrubResult.total), icon: ShieldCheck, tone: scrubResult.total > 0 ? 'ok' : undefined },
          { label: 'Active Detectors', value: `${activeDetectorCount} / ${DETECTORS.length}`, icon: FileCheck2 },
          { label: 'Privacy', value: 'Zero Uploads', icon: Lock, tone: 'ok' },
          { label: 'Source', value: sourceFile },
        ]}
      />

      {/* Step Roadmap + Companion Links + Organic Share */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StepRoadmap
          steps={[
            { label: 'Paste or Drop File', done: rawText.trim().length > 0, active: !rawText.trim() },
            { label: 'Review Clean Output', done: scrubResult.total > 0 && tab !== 'scrubber', active: rawText.trim().length > 0 && tab === 'scrubber' },
            { label: 'Export Proof Certificate', done: tab === 'certificate' && report.total > 0, active: tab === 'certificate' },
          ]}
        />
        <button
          type="button"
          onClick={handleShareTool}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500"
        >
          <Share2 className="size-3.5" /> Share Free Tool
        </button>
      </div>

      {/* Cross-links to companion tools in CleanDevTools */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span className="font-medium text-slate-500 dark:text-slate-400">Companion tools:</span>
        <Link
          to="/tools/image-redactor"
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
        >
          <Image className="size-3" /> Screenshot &amp; ID Redactor
        </Link>
        <Link
          to="/tools/dpdp-ready"
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
        >
          <ShieldCheck className="size-3" /> DPDP Ready Kit
        </Link>
        <Link
          to="/tools/prompt-pii-vault"
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
        >
          <Lock className="size-3" /> Reversible Prompt Vault
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
                active
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300',
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: DOCUMENT SCRUBBER */}
      {tab === 'scrubber' && (
        <div className="space-y-4">
          <Panel title="Redaction Controls" icon={ShieldCheck}>
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Style
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                    {(
                      [
                        ['label', '[LABEL]'],
                        ['mask', 'Partial Mask'],
                        ['block', '██████'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStyle(id)}
                        className={cn(
                          'rounded-md px-2.5 py-1 text-xs font-semibold transition',
                          style === id
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="min-w-[220px] flex-1">
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Custom Terms to Hide (comma-separated)
                  </label>
                  <input
                    value={customTerms}
                    onChange={(e) => setCustomTerms(e.target.value)}
                    placeholder="e.g. Apex Diagnostics Pvt Ltd, Patient #402"
                    className={INPUT_CLS}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSourceFile('demo_clinic_handoff.txt')
                    setRawText(DEMO_SAMPLE)
                    setCustomTerms('Apex Diagnostics Pvt Ltd')
                    toast('Loaded fake demo data')
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Demo Data
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DETECTORS.map((d) => {
                  const on = Boolean(enabled[d.id])
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setEnabled((prev) => ({ ...prev, [d.id]: !prev[d.id] }))}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                        on
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
                      )}
                    >
                      {on && <Check className="size-3" />}
                      {d.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Input Text or File"
              action={
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <Upload className="size-3.5" /> Upload File
                  <input
                    type="file"
                    accept=".txt,.csv,.json,.md,.log,.xml,.html"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  />
                </label>
              }
            >
              <div
                onDragEnter={(e) => {
                  e.preventDefault()
                  setIsDragOver(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragOver(true)
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragOver(false)
                  handleFileUpload(e.dataTransfer.files?.[0])
                }}
                className={cn(
                  'rounded-lg border transition-colors',
                  isDragOver
                    ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                    : 'border-transparent',
                )}
              >
                <textarea
                  value={rawText}
                  onChange={(e) => {
                    setSourceFile('Pasted Text')
                    setRawText(e.target.value)
                  }}
                  rows={14}
                  placeholder={'Paste client notes, CSV rows, invoices, or logs here — or drag & drop a file…\n\nTip: Click "Load Demo Data" above to test with fake Aadhaar, PAN, UPI, phone, email, and card numbers.'}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
                />
              </div>
            </Panel>

            <Panel
              title="Scrubbed Output"
              action={
                <div className="flex items-center gap-2">
                  <CopyButton value={scrubResult.sanitized} label="Copy" variant="solid" />
                  <button
                    type="button"
                    onClick={handleDownloadScrubbed}
                    disabled={!scrubResult.sanitized}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="size-3.5" /> Download
                  </button>
                </div>
              }
            >
              <textarea
                readOnly
                value={scrubResult.sanitized}
                rows={14}
                placeholder="Your safely redacted output will appear here automatically."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
              />
              {countEntries.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {countEntries.map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      >
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('certificate')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Open Proof Certificate <ArrowRight className="size-3" />
                  </button>
                </div>
              )}
            </Panel>
          </div>
        </div>
      )}

      {/* TAB 2: PROOF CERTIFICATE */}
      {tab === 'certificate' && (
        <Panel
          title="Redaction Proof Certificate (Zero Raw PII)"
          icon={FileCheck2}
          action={
            <div className="flex items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="size-3.5" /> Print / PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  const safeLog = {
                    app: 'CleanDevTools PII Shield',
                    version: '1.0',
                    verifyUrl: 'https://cleandevtools.com/tools/pii-shield',
                    sourceFile: report.sourceFile,
                    style: report.style,
                    totalRedactions: report.total,
                    counts: report.counts,
                    hashInSha256: report.hashIn,
                    hashOutSha256: report.hashOut,
                    timestamp: report.timestamp,
                  }
                  triggerDownload(
                    JSON.stringify(safeLog, null, 2),
                    `redaction_proof_${Date.now()}.json`,
                    'application/json',
                  )
                  toast('Downloaded proof log JSON')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Download className="size-3.5" /> JSON Log
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Total Redactions', String(report.total)],
                ['Source File', report.sourceFile],
                ['Style', report.style === 'label' ? 'Label' : report.style === 'mask' ? 'Partial Mask' : 'Block'],
                ['Timestamp', report.timestamp ? new Date(report.timestamp).toLocaleString() : '—'],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                    {val}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-900/60">
              <div>
                <span className="block font-sans text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Original Input SHA-256
                </span>
                <span className="break-all text-indigo-700 dark:text-indigo-300">
                  {report.hashIn || 'Run a redaction in Document Scrubber to generate hash…'}
                </span>
              </div>
              <div>
                <span className="block font-sans text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Scrubbed Output SHA-256
                </span>
                <span className="break-all text-emerald-700 dark:text-emerald-300">
                  {report.hashOut || 'Run a redaction in Document Scrubber to generate hash…'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(report.counts).length > 0 ? (
                Object.entries(report.counts).map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    {k}: {v}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  No redactions recorded yet. Paste text or click <strong>Load Demo Data</strong> in the Document Scrubber tab.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-800">
              <span>Verified locally with <strong>PII Shield</strong> — cleandevtools.com/tools/pii-shield</span>
              <button
                type="button"
                onClick={handleShareTool}
                className="print:hidden inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <Share2 className="size-3" /> Share link
              </button>
            </div>
          </div>
        </Panel>
      )}

      {/* TAB 3: BULK & PRO EARLY ACCESS */}
      {tab === 'pro' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel title="Why Upgrade to PII Shield Pro?" icon={Sparkles} className="lg:col-span-3">
              <p className="mb-3 text-xs text-slate-600 dark:text-slate-400">
                Single-file scrubbing and proof certificates stay <strong>free forever</strong>. Upgrade once for heavy CA firm, clinic, HR, and agency workflows:
              </p>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {[
                  'Bulk Folder & ZIP Mode — scrub 500+ CSV, TXT, and JSON files in one click',
                  'Saved Custom Rule Packs — reusable templates per client or department',
                  'White-Label Proof Certificates — add your firm or agency logo on PDF exports',
                  'Paired with DPDP Ready Agency Pack updates at founding pricing',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Founding Early Access" icon={Lock} className="lg:col-span-2">
              <div className="space-y-3">
                <div className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Limited Founding Batch
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">₹1,499</span>
                  <span className="text-xs text-slate-500">one-time early access</span>
                </div>
                <button
                  type="button"
                  onClick={handleRazorpayClick}
                  className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  Unlock Pro via Razorpay
                </button>
                {paymentNote && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{paymentNote}</p>
                )}
                <p className="text-[11px] text-slate-500">
                  UPI / Cards / NetBanking via Razorpay · Zero data ever uploaded.
                </p>
              </div>
            </Panel>
          </div>

          <Panel
            title="Bulk Multi-File Preview (Free Local Count)"
            action={
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="size-3.5" /> Select Multiple Files
                <input
                  type="file"
                  multiple
                  accept=".txt,.csv,.json,.md,.log"
                  className="hidden"
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []).map((f) => ({
                      name: f.name,
                      size: f.size,
                    }))
                    setBulkFiles(list)
                  }}
                />
              </label>
            }
          >
            {bulkFiles.length === 0 ? (
              <p className="text-xs text-slate-500">Drop or select multiple files to preview batch size locally.</p>
            ) : (
              <div className="space-y-1.5">
                {bulkFiles.map((f) => (
                  <div
                    key={`${f.name}-${f.size}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <span className="font-mono text-slate-800 dark:text-slate-200">{f.name}</span>
                    <span className="text-slate-500">{(f.size / 1024).toFixed(1)} KB</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <strong>Disclaimer:</strong> PII Shield is a client-side technical redaction utility and does not constitute legal advice or guarantee statutory compliance under India&apos;s DPDP Act (2023).
      </p>

      <ToolGuide
        howToTitle="How to redact sensitive documents locally"
        howToIntro="Scrub Aadhaar, PAN, GSTIN, UPI, cards, and contact info without sending a single byte to the cloud."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about zero-upload compliance redaction."
        faqs={FAQ_ITEMS}
        toolId="pii-shield"
        category="Security"
      />
    </div>
  )
}

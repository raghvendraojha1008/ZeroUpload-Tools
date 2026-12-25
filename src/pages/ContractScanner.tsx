import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Download, FileText, Lock, Share2, ShieldAlert, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/contract-scanner/content'
import {
  SAMPLE_CONTRACT,
  buildRiskMarkdownReport,
  scanContractRisks,
  type RiskLevel,
} from '../features/contract-scanner/scanner'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Zero-Upload NDA & Contract Risk Scanner',
  description:
    'Scan NDAs, freelance contracts, and vendor agreements 100% locally in your browser to flag unlimited liability, non-competes, broad IP transfer, auto-renewals, and Net 90 payment traps.',
  features: [
    '9 high-stakes commercial clause risk rules with plain-English fixes',
    'Instant 0–100 risk score and filterable High/Medium/Low findings',
    'One-click Markdown report and negotiation checklist export',
    '100% browser-local — confidential contracts never leave your device',
  ],
})

export function ContractScanner() {
  const toast = useToast()
  usePageMeta(PAGE_META.contractScanner)

  const [text, setText] = useState('')
  const [filter, setFilter] = useState<'all' | RiskLevel>('all')

  const result = useMemo(() => scanContractRisks(text), [text])
  const visibleFindings = useMemo(
    () => (filter === 'all' ? result.findings : result.findings.filter((f) => f.level === filter)),
    [result.findings, filter],
  )
  const markdownReport = useMemo(() => buildRiskMarkdownReport(result), [result])

  function handleFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setText(String(reader.result ?? ''))
      toast(`Scanned ${file.name} locally`)
    }
    reader.readAsText(file)
  }

  async function handleShare() {
    const url = 'https://cleandevtools.com/tools/contract-scanner'
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Zero-Upload NDA & Contract Risk Scanner', url })
      } else {
        await navigator.clipboard.writeText(url)
        toast('Link copied!')
      }
    } catch {
      // cancelled
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="contract-scanner-app-schema" data={APP_SCHEMA} />
      <JsonLd id="contract-scanner-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs
        items={[
          { label: 'Tools', to: '/' },
          { label: 'Security', to: '/tools/security' },
          { label: 'NDA & Contract Risk Scanner' },
        ]}
      />

      <ToolHeader
        title="NDA & Contract"
        highlight="Risk Scanner"
        description="Check NDAs, freelance agreements, and vendor contracts for hidden traps — unlimited liability, non-competes, broad IP transfer, auto-renewals, and Net 90 payment terms — 100% locally in your browser."
        badges={[
          { icon: ShieldAlert, label: 'Plain-English redlines' },
          { icon: Lock, label: '0 bytes uploaded' },
        ]}
      />

      <StatStrip
        items={[
          { label: 'Risk Score', value: `${result.score} / 100`, icon: AlertTriangle, tone: result.score === 0 ? undefined : result.score < 25 ? 'ok' : undefined },
          { label: 'Verdict', value: text.trim() ? result.verdict : 'Waiting', icon: ShieldAlert },
          { label: 'Clauses Flagged', value: String(result.findings.length), icon: FileText },
          { label: 'Privacy', value: 'Zero Uploads', icon: Lock, tone: 'ok' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <StepRoadmap
          steps={[
            { label: 'Paste Contract or NDA', done: text.trim().length > 0, active: !text.trim() },
            { label: 'Inspect Flagged Clauses', done: result.findings.length > 0, active: text.trim().length > 0 },
            { label: 'Copy Redline Checklist', active: result.findings.length > 0 },
          ]}
        />
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Share2 className="size-3.5" /> Share Free Tool
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Panel
            title="Contract / NDA Text"
            icon={FileText}
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setText(SAMPLE_CONTRACT)
                    toast('Loaded sample freelance contract')
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Sample
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <Upload className="size-3.5" /> Upload
                  <input type="file" accept=".txt,.md" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
                </label>
              </div>
            }
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={18}
              placeholder="Paste your NDA, freelance agreement, or vendor contract text here — nothing leaves your browser."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </Panel>
        </div>

        <div className="lg:col-span-7">
          <Panel
            title="Flagged Clauses & Negotiation Fixes"
            icon={ShieldAlert}
            action={
              result.findings.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton value={result.negotiationChecklist.join('\n')} label="Copy Checklist" variant="solid" />
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(markdownReport, 'contract-risk-report.md', 'text/markdown;charset=utf-8')
                      toast('Downloaded contract-risk-report.md')
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="size-3.5" /> Report
                  </button>
                </div>
              ) : undefined
            }
          >
            <div className="mb-3 flex flex-wrap gap-1.5">
              {(['all', 'high', 'medium', 'low'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilter(lvl)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize transition',
                    filter === lvl
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
                  )}
                >
                  {lvl === 'all' ? `All (${result.findings.length})` : lvl}
                </button>
              ))}
            </div>

            {!text.trim() ? (
              <p className="py-10 text-center text-xs text-slate-500">
                Paste a contract or click <strong>Load Sample</strong> to inspect risk scoring and plain-English fixes.
              </p>
            ) : visibleFindings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="size-4 shrink-0" />
                No matching red flags found for this filter. Still review key commercial terms manually before signing.
              </div>
            ) : (
              <div className="space-y-3">
                {visibleFindings.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{f.category}</h3>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                          f.level === 'high'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : f.level === 'medium'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                        )}
                      >
                        {f.level} risk
                      </span>
                    </div>
                    <blockquote className="mt-2 border-l-2 border-slate-300 pl-2.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:text-slate-400">
                      &ldquo;{f.excerpt}&rdquo;
                    </blockquote>
                    <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                      <strong>Why it matters:</strong> {f.whyItMatters}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                      <strong>Suggested fix:</strong> {f.suggestedFix}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <strong>Disclaimer:</strong> Automated pattern-based first pass — not legal advice. Pair with{' '}
        <Link to="/tools/pii-shield" className="font-semibold text-indigo-600 underline dark:text-indigo-400">PII Shield</Link> or{' '}
        <Link to="/tools/pdf-diff" className="font-semibold text-indigo-600 underline dark:text-indigo-400">PDF Diff &amp; Redline</Link> before sharing contracts externally.
      </p>

      <ToolGuide
        howToTitle="How to review contracts privately"
        howToIntro="Spot common high-risk clauses in seconds without uploading confidential agreements."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about local NDA and contract scanning."
        faqs={FAQ_ITEMS}
        toolId="contract-scanner"
        category="Security"
      />
    </div>
  )
}

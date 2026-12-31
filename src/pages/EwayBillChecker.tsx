import { useMemo } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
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
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/eway-bill-checker/content'
import {
  SAMPLE_EWB_BATCH,
  auditEwayBillBatch,
  exportSafeEwbCsv,
} from '../features/eway-bill-checker/ewb'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: '14-Digit E-Way Bill & 11-Digit cEWB Batch Checker',
  description:
    'Audit E-Way Bill (14-digit & 12-digit) and Consolidated EWB (11-digit & 10-digit) batches locally, detect Excel scientific-notation damage, and export text-safe CSVs.',
  features: [
    'Classifies 14-digit EWB, legacy 12-digit EWB, 11-digit cEWB, and 10-digit cEWB batches',
    'Detects Excel E+13 scientific notation corruption before ERP import',
    'Generates transition-ready Regex, SQL VARCHAR(20), and Excel text-protected CSV exports',
  ],
})

const ERP_SNIPPETS = `-- SQL migration for 14-digit EWB & 11-digit cEWB
ALTER TABLE dispatch_docs MODIFY COLUMN ewb_no VARCHAR(20);
ALTER TABLE dispatch_docs MODIFY COLUMN cewb_no VARCHAR(20);

// Regex accepting both legacy & 2026+ EWB formats
const EWB_REGEX = /^\\d{12}(\\d{2})?$/;   // 12 or 14 digits
const CEWB_REGEX = /^\\d{10,11}$/;       // 10 or 11 digits`

export function EwayBillChecker() {
  const toast = useToast()
  usePageMeta(PAGE_META.ewayBillChecker)

  const [rawInput, setRawInput] = usePersistedState('cdt-ewb-checker-v1', '')

  const audit = useMemo(() => auditEwayBillBatch(rawInput), [rawInput])
  const hasRows = audit.rows.length > 0
  const safeCsv = useMemo(() => (hasRows ? exportSafeEwbCsv(audit.rows) : ''), [hasRows, audit.rows])

  function handleFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setRawInput(String(reader.result ?? ''))
      toast(`Loaded ${file.name} locally`)
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="eway-bill-app-schema" data={APP_SCHEMA} />
      <JsonLd id="eway-bill-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Finance', to: '/tools/finance' }, { label: 'E-Way Bill Checker' }]} />

      <ToolHeader
        title="14-Digit E-Way Bill &"
        highlight="11-Digit cEWB Checker"
        description="Validate 14-digit EWB and 11-digit Consolidated EWB batches locally, catch Excel E+13 rounding corruption, and export safe CSVs with zero uploads."
        badges={[
          { icon: ShieldCheck, label: '12/14-digit EWB & 10/11 cEWB' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Total IDs', value: String(audit.rows.length), icon: FileCode2 },
            { label: '14-Digit EWB', value: String(audit.counts.ewb14), icon: CheckCircle2, tone: audit.counts.ewb14 > 0 ? 'ok' : undefined },
            { label: '11-Digit cEWB', value: String(audit.counts.cewb11), icon: CheckCircle2, tone: audit.counts.cewb11 > 0 ? 'ok' : undefined },
            {
              label: 'Corrupted / Invalid',
              value: String(audit.counts.excelDamaged + audit.counts.invalid),
              icon: AlertTriangle,
              tone: audit.counts.excelDamaged + audit.counts.invalid > 0 ? 'warn' : undefined,
            },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Paste IDs or Upload CSV', done: hasRows, active: !hasRows },
              { label: 'Review 14-Digit & Excel Flags', done: hasRows, active: hasRows },
              { label: 'Export Text-Safe CSV / Regex', done: hasRows, active: hasRows },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRawInput(SAMPLE_EWB_BATCH)
                toast('Loaded sample EWB & cEWB batch')
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
            >
              <Sparkles className="size-3.5" /> Load Sample Batch
            </button>
            {rawInput.trim() && (
              <button
                type="button"
                onClick={() => {
                  setRawInput('')
                  toast('Cleared EWB batch')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="size-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Panel
              title="Paste EWB / cEWB Numbers"
              icon={FileCode2}
              action={
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <Upload className="size-3.5" /> File
                  <input
                    type="file"
                    accept=".txt,.csv"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
              }
            >
              <textarea
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                rows={11}
                placeholder={'Paste E-Way Bill or cEWB numbers one per line or comma-separated…\n\nTip: Click "Load Sample Batch" above to see 14-digit, legacy 12-digit, 11-digit cEWB, and Excel E+13 detection.'}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </Panel>
          </div>

          <div className="lg:col-span-7">
            <Panel
              title="ERP Regex & SQL Migration Guardrails"
              icon={ShieldCheck}
              action={<CopyButton value={ERP_SNIPPETS} label="Copy Snippets" variant="solid" />}
            >
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                {ERP_SNIPPETS}
              </pre>
            </Panel>
          </div>
        </div>

        {hasRows && (
          <Panel
            title="Batch Audit Results"
            icon={CheckCircle2}
            action={
              <button
                type="button"
                onClick={() => {
                  triggerDownload(safeCsv, 'eway-bill-audit.csv', 'text/csv;charset=utf-8')
                  toast('Downloaded Excel-safe eway-bill-audit.csv')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
              >
                <Download className="size-3.5" /> Export Excel-Safe CSV
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-3">Input</th>
                    <th className="py-2 pr-3">Normalized</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {audit.rows.map((row, idx) => (
                    <tr key={`${row.raw}-${idx}`}>
                      <td className="py-2 pr-3 font-mono text-slate-900 dark:text-slate-100">{row.raw}</td>
                      <td className="py-2 pr-3 font-mono text-slate-600 dark:text-slate-300">{row.normalized || '—'}</td>
                      <td className="py-2 pr-3">
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            row.status === 'excel_scientific' || row.status === 'invalid'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                              : row.status === 'legacy_ewb_12' || row.status === 'legacy_cewb_10'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
                          )}
                        >
                          {row.label}
                        </span>
                      </td>
                      <td className="py-2 text-slate-600 dark:text-slate-400">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        <PipelineBar
          targets={[
            { label: 'Clean Exported CSV', to: '/tools/csv-column-cleaner', payload: safeCsv },
            { label: 'Debug Related e-Invoice JSON', to: '/tools/gst-irp-debugger', payload: '' },
          ]}
        />
      </div>

      <ToolGuide
        howToTitle="How to validate 14-digit EWB & 11-digit cEWB batches"
        howToIntro="Prevent ERP rejection and Excel scientific-notation corruption in three steps."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Key facts about NIC 14-digit E-Way Bill and 11-digit cEWB expansion."
        faqs={FAQ_ITEMS}
        toolId="eway-bill-checker"
        category="Finance"
      />
    </div>
  )
}

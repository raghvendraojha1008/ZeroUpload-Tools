import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  FileCode2,
  Lock,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/gst-irp-debugger/content'
import {
  IRP_ERROR_CATALOG,
  SAMPLE_BROKEN_IRP_JSON,
  diagnoseIrpJson,
} from '../features/gst-irp-debugger/irpCodes'
import { cn } from '../lib/cn'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'GST IRP e-Invoice Rejection Error-Code Debugger',
  description:
    'Look up NIC GST IRP error codes (2150, 2172, 2174, 2211, 2240, 2265, 3028, 3043) and audit e-Invoice JSON payloads locally in your browser before API submission.',
  features: [
    'Instant dictionary of NIC IRP e-Invoice error codes and exact JSON fields to fix',
    'Browser-local payload inspector flagging GSTIN/state mismatches, IGST/CGST splits & total math drift',
    'Includes Schema v1.2 URP self-invoice checks',
  ],
})

export function GstIrpDebugger() {
  const toast = useToast()
  usePageMeta(PAGE_META.gstIrpDebugger)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff

  const [codeQuery, setCodeQuery] = useState('')
  const [rawJson, setRawJson] = usePersistedState('cdt-gst-irp-json-v1', handoff ?? '')

  const filteredCatalog = useMemo(() => {
    const q = codeQuery.trim().toLowerCase()
    if (!q) return IRP_ERROR_CATALOG
    return IRP_ERROR_CATALOG.filter((e) =>
      [e.code, e.title, e.category, e.cause, ...e.jsonFields].join(' ').toLowerCase().includes(q),
    )
  }, [codeQuery])

  const diagnosis = useMemo(
    () => (rawJson.trim() ? diagnoseIrpJson(rawJson) : null),
    [rawJson],
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="gst-irp-app-schema" data={APP_SCHEMA} />
      <JsonLd id="gst-irp-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Finance', to: '/tools/finance' }, { label: 'GST IRP Debugger' }]} />

      <ToolHeader
        title="GST IRP Rejection"
        highlight="Error Debugger"
        description="Look up NIC e-Invoice error codes (2150, 2172, 2211, 2265, 3028, 3043) and audit raw JSON payloads 100% locally to find broken fields before submitting."
        badges={[
          { icon: ShieldCheck, label: `${IRP_ERROR_CATALOG.length} IRP codes` },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Cataloged Error Codes', value: String(IRP_ERROR_CATALOG.length), icon: Search },
            {
              label: 'Payload Status',
              value: diagnosis
                ? !diagnosis.parsedOk
                  ? 'Syntax Error'
                  : diagnosis.findings.length === 0
                    ? '0 Structural Flaws'
                    : `${diagnosis.findings.length} Trigger Risk${diagnosis.findings.length === 1 ? '' : 's'}`
                : 'No JSON Loaded',
              icon: diagnosis && diagnosis.findings.length === 0 && diagnosis.parsedOk ? CheckCircle2 : AlertTriangle,
              tone: diagnosis ? (diagnosis.parsedOk && diagnosis.findings.length === 0 ? 'ok' : 'warn') : undefined,
            },
            { label: 'Privacy', value: 'Zero Uploads', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Search Error Code or Paste JSON', done: Boolean(codeQuery.trim() || rawJson.trim()), active: !rawJson.trim() },
              { label: 'Inspect Flagged IRP Fields', done: Boolean(diagnosis), active: Boolean(diagnosis && diagnosis.findings.length > 0) },
              { label: 'Fix & Export Clean JSON', done: Boolean(diagnosis?.parsedOk && diagnosis.findings.length === 0), active: Boolean(diagnosis?.parsedOk && diagnosis.findings.length === 0) },
            ]}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setRawJson(SAMPLE_BROKEN_IRP_JSON)
                toast('Loaded broken sample JSON')
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
            >
              <Sparkles className="size-3.5" /> Load Broken Sample
            </button>
            {rawJson.trim() && (
              <button
                type="button"
                onClick={() => {
                  setRawJson('')
                  toast('Cleared payload')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="size-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <Panel title="Local e-Invoice JSON Inspector" icon={FileCode2}>
              <textarea
                value={rawJson}
                onChange={(e) => setRawJson(e.target.value)}
                rows={13}
                placeholder='Paste your failing ERP e-Invoice JSON payload here — or click "Load Broken Sample" above to test IRP checks…'
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </Panel>

            {diagnosis && (
              <Panel title="Detected IRP Triggers" icon={AlertTriangle}>
                {!diagnosis.parsedOk ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    JSON syntax error: {diagnosis.parseError}
                  </p>
                ) : diagnosis.findings.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" /> No local GSTIN, state-code, tax-split, or item math discrepancies detected.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {diagnosis.findings.map((f, i) => (
                      <div
                        key={`${f.code}-${f.field}-${i}`}
                        className={cn(
                          'rounded-lg border p-3 text-xs',
                          f.severity === 'error'
                            ? 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/30'
                            : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/30',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-slate-900 dark:text-slate-100">
                          <span>IRP {f.code} · {f.field}</span>
                          <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                            {f.severity}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{f.summary}</p>
                        <p className="mt-1 font-medium text-emerald-700 dark:text-emerald-400">Fix: {f.fix}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            )}
          </div>

          <div className="lg:col-span-6">
            <Panel title="NIC IRP Error Code Lookup" icon={Search}>
              <div className="space-y-3">
                <input
                  value={codeQuery}
                  onChange={(e) => setCodeQuery(e.target.value)}
                  placeholder="Filter by code or symptom (e.g. 2265, IGST, duplicate, URP)..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                <div className="max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
                  {filteredCatalog.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          <span className="mr-1.5 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[11px] text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {item.code}
                          </span>
                          {item.title}
                        </div>
                        <span className="text-[10px] font-medium uppercase text-slate-500">{item.category}</span>
                      </div>
                      <p className="mt-1.5 text-slate-600 dark:text-slate-300">{item.cause}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.jsonFields.map((fld) => (
                          <code
                            key={fld}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {fld}
                          </code>
                        ))}
                      </div>
                      <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-slate-600 dark:text-slate-400">
                        {item.fixSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {filteredCatalog.length === 0 && (
                    <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      No IRP codes match &ldquo;{codeQuery}&rdquo;.
                    </p>
                  )}
                </div>
              </div>
            </Panel>
          </div>
        </div>

        <PipelineBar
          targets={[
            { label: 'Validate in RCM v1.2 Checker', to: '/tools/gst-rcm-self-invoice', payload: rawJson },
            { label: 'Extract Line Items to CSV', to: '/tools/json-to-csv', payload: rawJson },
          ]}
        />
      </div>

      <ToolGuide
        howToTitle="How to debug GST IRP rejections faster"
        howToIntro="Identify failing JSON fields before hitting rate limits on the IRP API."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common e-Invoice validation traps across B2B and Schema v1.2 flows."
        faqs={FAQ_ITEMS}
        toolId="gst-irp-debugger"
        category="Finance"
      />
    </div>
  )
}

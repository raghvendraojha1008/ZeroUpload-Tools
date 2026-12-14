import { useMemo, useState } from 'react'
import { AlertCircle, Download, FileJson2, Lock, ShieldCheck, Table2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { FileDropZone } from '../components/FileDropZone'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/jsonl-to-csv/content'
import { jsonlToCsv, parseJsonl } from '../features/jsonl-to-csv/jsonl'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const SAMPLE_JSONL = `{"id": "batch_1", "model": "gpt-4o", "usage": {"prompt_tokens": 120, "completion_tokens": 45}, "status": "ok"}
{"id": "batch_2", "model": "claude-3-5", "usage": {"prompt_tokens": 310, "completion_tokens": 88}, "status": "ok", "cached": true}
{"id": "batch_3", "model": "gemini-2.5", "usage": {"prompt_tokens": 95, "completion_tokens": 60}, "status": "ok"}`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'JSONL / NDJSON to CSV & JSON Converter',
  description:
    'Convert newline-delimited JSONL and NDJSON files into flattened Excel-ready CSV or JSON arrays in your browser.',
  features: [
    'Line-by-line JSONL / NDJSON parsing with error isolation',
    'Auto-flattens nested objects and collects all unique columns',
    'Excel UTF-8 BOM option and JSON array export',
    'Drag-and-drop local file support with zero uploads',
  ],
})

export function JsonlToCsv() {
  const toast = useToast()
  usePageMeta(PAGE_META.jsonlToCsv)

  const [input, setInput] = usePersistedState('cdt-jsonl-input', SAMPLE_JSONL)
  const [fileName, setFileName] = useState<string | null>(null)
  const [flattenNested, setFlattenNested] = useState(true)
  const [includeBom, setIncludeBom] = useState(true)
  const [shape, setShape] = useState<'csv' | 'json'>('csv')

  const parsed = useMemo(() => parseJsonl(input, flattenNested), [input, flattenNested])
  const output = useMemo(() => {
    if (shape === 'json') {
      return parsed.rows.length > 0 ? JSON.stringify(parsed.rows, null, 2) : ''
    }
    return jsonlToCsv(parsed, { includeBom })
  }, [parsed, shape, includeBom])

  function handleFile(file: File) {
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setInput(e.target.result)
        toast(`Loaded ${file.name}`)
      }
    }
    reader.readAsText(file)
  }

  function downloadFile() {
    if (!output) return
    const ext = shape === 'json' ? 'json' : 'csv'
    const mime = shape === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8'
    const name = `export.${ext}`
    triggerDownload(output, name, mime)
    toast(`Downloaded ${name}`)
  }

  const stats = [
    { label: 'Valid Rows', value: String(parsed.rows.length), icon: Table2, tone: 'ok' as const },
    { label: 'Columns', value: String(parsed.columns.length), icon: FileJson2 },
    {
      label: 'Skipped Errors',
      value: String(parsed.errors.length),
      icon: AlertCircle,
      tone: (parsed.errors.length > 0 ? 'warn' : 'default') as 'warn' | 'default',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="jsonl-to-csv-app-schema" data={APP_SCHEMA} />
      <JsonLd id="jsonl-to-csv-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'JSONL to CSV' }]} />

      <ToolHeader
        title="JSONL / NDJSON"
        highlight="to CSV & JSON"
        description="Convert newline-delimited JSONL logs and OpenAI/AI batch exports into flattened, Excel-ready CSV or JSON arrays — resilient to malformed lines."
        badges={[
          { icon: ShieldCheck, label: 'Skips broken lines' },
          { icon: Lock, label: 'Runs in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip items={stats} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="JSONL / NDJSON Input"
            icon={FileJson2}
            subtitle={`${parsed.totalLines} lines`}
            action={
              <button
                type="button"
                onClick={() => {
                  setInput(SAMPLE_JSONL)
                  setFileName(null)
                }}
                className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400 dark:hover:text-cyan-300"
              >
                Reset sample
              </button>
            }
          >
            <div className="space-y-4">
              <FileDropZone
                accept=".jsonl,.ndjson,.json,.log,.txt"
                fileName={fileName}
                onFile={handleFile}
                title="Drop a .jsonl or .ndjson file"
                hint="Read locally in your browser — never uploaded"
              />

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='{"id": 1}&#10;{"id": 2}'
                rows={11}
                spellCheck={false}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                <Switch checked={flattenNested} onChange={setFlattenNested} label="Flatten nested objects" />
                {shape === 'csv' && (
                  <Switch checked={includeBom} onChange={setIncludeBom} label="Excel UTF-8 BOM" />
                )}
              </div>

              {parsed.errors.length > 0 && (
                <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-800 dark:border-rose-950/60 dark:bg-rose-950/30 dark:text-rose-300">
                  <p className="font-semibold">Skipped {parsed.errors.length} malformed line(s):</p>
                  <ul className="mt-1 space-y-0.5 font-mono text-[11px]">
                    {parsed.errors.slice(0, 3).map((err) => (
                      <li key={err.line}>Line {err.line}: {err.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title={shape === 'csv' ? 'CSV Output' : 'JSON Array Output'}
            icon={Table2}
            action={
              <div role="group" aria-label="Output format" className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {(['csv', 'json'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setShape(s)}
                    aria-pressed={shape === s}
                    className={cn(
                      'rounded-md px-2.5 py-0.5 text-[11px] font-medium uppercase transition',
                      shape === s
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-4">
              <textarea
                readOnly
                value={output}
                rows={16}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              {output && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <CopyButton value={output} label={`Copy ${shape.toUpperCase()}`} variant="solid" />
                  <button
                    type="button"
                    onClick={downloadFile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Download className="size-3.5" />
                    <span>Download .{shape}</span>
                  </button>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to convert JSONL / NDJSON to CSV"
        howToIntro="Parse newline-delimited JSON files, auto-flatten nested objects, skip broken lines, and export clean Excel-ready spreadsheets."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Why standard JSON tools fail on JSONL, handling heterogeneous keys, and AI batch logs."
        faqs={FAQ_ITEMS}
        toolId="jsonl-to-csv"
        category="Data"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Database, Download, Lock, RefreshCw, Share2, ShieldCheck, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import {
  DEFAULT_ANON_OPTIONS,
  SAMPLE_JSON,
  SAMPLE_SQL,
  anonymizeDump,
  type AnonymizeOptions,
} from '../features/db-anonymizer/anonymize'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/db-anonymizer/content'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Local DB Dump Anonymizer (SQL, JSON & CSV)',
  description:
    'Anonymize SQL INSERT dumps, JSON arrays, and CSV exports locally while preserving foreign keys using deterministic seed hashing.',
  features: [
    'Consistent fake replacements across all tables via custom seed',
    'Detects emails, phones, PAN, Aadhaar, cards, IPv4, and custom terms',
    'RFC 2606 @example.test emails to prevent accidental sends',
    '100% browser-local with zero uploads',
  ],
})

const FIELD_TOGGLES: Array<{ key: keyof Pick<AnonymizeOptions, 'emails' | 'phones' | 'ips' | 'cards' | 'aadhaar' | 'pan'>; label: string }> = [
  { key: 'emails', label: 'Emails' },
  { key: 'phones', label: 'Phones' },
  { key: 'ips', label: 'IPv4' },
  { key: 'cards', label: 'Cards' },
  { key: 'aadhaar', label: 'Aadhaar' },
  { key: 'pan', label: 'PAN' },
]

export function DbAnonymizer() {
  const toast = useToast()
  usePageMeta(PAGE_META.dbAnonymizer)

  const [input, setInput] = useState('')
  const [sourceName, setSourceName] = useState('Pasted Dump')
  const [options, setOptions] = useState<AnonymizeOptions>({ ...DEFAULT_ANON_OPTIONS })
  const [isDragOver, setIsDragOver] = useState(false)

  const result = useMemo(() => anonymizeDump(input, options), [input, options])

  function handleFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setSourceName(file.name)
      setInput(String(reader.result ?? ''))
      toast(`Loaded ${file.name} locally`)
    }
    reader.readAsText(file)
  }

  function handleDownload() {
    if (!result.output) return
    const ext = sourceName.includes('.') ? sourceName.split('.').pop() : 'sql'
    const base = sourceName.replace(/\.[^.]+$/, '') || 'staging_dump'
    triggerDownload(result.output, `${base}_ANON.${ext}`, 'text/plain;charset=utf-8')
    toast(`Downloaded ${base}_ANON.${ext}`)
  }

  async function handleShare() {
    const url = 'https://cleandevtools.com/tools/db-anonymizer'
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Local DB Dump Anonymizer', url })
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
      <JsonLd id="db-anonymizer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="db-anonymizer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs
        items={[
          { label: 'Tools', to: '/' },
          { label: 'Security', to: '/tools/security' },
          { label: 'DB Dump Anonymizer' },
        ]}
      />

      <ToolHeader
        title="Local DB Dump"
        highlight="Anonymizer"
        description="Replace real emails, phones, PAN, Aadhaar, cards, and IPs in SQL, JSON, or CSV dumps with consistent fake values — preserving foreign keys across tables with zero uploads."
        badges={[
          { icon: Database, label: 'Keeps FK joins intact' },
          { icon: Lock, label: '0 bytes uploaded' },
        ]}
      />

      <StatStrip
        items={[
          { label: 'Replacements', value: String(result.replacements), icon: ShieldCheck, tone: result.replacements > 0 ? 'ok' : undefined },
          { label: 'Unique Mapped', value: String(result.uniqueValuesMapped), icon: Database },
          { label: 'Seed', value: options.seed || 'default', icon: RefreshCw },
          { label: 'Privacy', value: 'Zero Uploads', icon: Lock, tone: 'ok' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <StepRoadmap
          steps={[
            { label: 'Paste or Drop SQL/JSON/CSV', done: input.trim().length > 0, active: !input.trim() },
            { label: 'Set Seed & Field Rules', done: result.replacements > 0, active: input.trim().length > 0 && result.replacements === 0 },
            { label: 'Export Safe Staging Dump', active: result.replacements > 0 },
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

      <Panel title="Anonymization Rules & Consistency Seed" icon={RefreshCw}>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-48">
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Consistency Seed
              </label>
              <input
                value={options.seed}
                onChange={(e) => setOptions((o) => ({ ...o, seed: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="min-w-[220px] flex-1">
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Custom Names / Terms (comma-separated)
              </label>
              <input
                value={options.customColumns}
                onChange={(e) => setOptions((o) => ({ ...o, customColumns: e.target.value }))}
                placeholder="e.g. Riya Mehta, Arjun Nair, Acme Corp"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSourceName('sample_dump.sql')
                  setInput(SAMPLE_SQL)
                  setOptions((o) => ({ ...o, customColumns: 'Riya Mehta, Arjun Nair' }))
                  toast('Loaded SQL sample')
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Sample SQL
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceName('sample_users.json')
                  setInput(SAMPLE_JSON)
                  toast('Loaded JSON sample')
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Sample JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('')
                  setSourceName('Pasted Dump')
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FIELD_TOGGLES.map((f) => {
              const on = options[f.key]
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, [f.key]: !o[f.key] }))}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                    on
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
                  )}
                >
                  {on ? '✓ ' : ''}{f.label}
                </button>
              )
            })}
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Input SQL / JSON / CSV Dump"
          action={
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <Upload className="size-3.5" /> Upload File
              <input type="file" accept=".sql,.json,.jsonl,.csv,.txt" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            </label>
          }
        >
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragOver(false); handleFile(e.dataTransfer.files?.[0]) }}
            className={cn('rounded-lg border', isDragOver ? 'border-indigo-500' : 'border-transparent')}
          >
            <textarea
              value={input}
              onChange={(e) => { setSourceName('Pasted Dump'); setInput(e.target.value) }}
              rows={14}
              placeholder="Paste SQL INSERT statements, JSON arrays, or CSV rows — or click Sample SQL / Sample JSON above."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>
        </Panel>

        <Panel
          title="Anonymized Staging Output"
          action={
            <div className="flex items-center gap-2">
              <CopyButton value={result.output} label="Copy" variant="solid" />
              <button
                type="button"
                onClick={handleDownload}
                disabled={!result.output}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="size-3.5" /> Download
              </button>
            </div>
          }
        >
          <textarea
            readOnly
            value={result.output}
            rows={14}
            placeholder="Your safe, relationship-preserving staging dump appears here."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
          />
        </Panel>
      </div>

      {result.mappingPreview.length > 0 && (
        <Panel title="Safe Mapping Preview (First 20 Unique Values)">
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {result.mappingPreview.map((row, idx) => (
              <div
                key={`${row.type}-${row.fake}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-900/60"
              >
                <span className="truncate text-slate-500">{row.type}: {row.originalMasked}</span>
                <span className="shrink-0 font-semibold text-emerald-700 dark:text-emerald-400">→ {row.fake}</span>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <strong>Pair with:</strong>{' '}
        <Link to="/tools/pii-shield" className="font-semibold text-indigo-600 underline dark:text-indigo-400">PII Shield</Link> for document proof certificates or{' '}
        <Link to="/tools/sql-to-json-csv" className="font-semibold text-indigo-600 underline dark:text-indigo-400">SQL to JSON / CSV</Link> for format conversion.
      </p>

      <ToolGuide
        howToTitle="How to anonymize database dumps safely"
        howToIntro="Sanitize SQL, JSON, and CSV exports locally before sharing them with staging, QA, or contractors."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about deterministic local anonymization."
        faqs={FAQ_ITEMS}
        toolId="db-anonymizer"
        category="Security"
      />
    </div>
  )
}

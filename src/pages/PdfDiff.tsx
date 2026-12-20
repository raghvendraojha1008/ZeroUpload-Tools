import { useMemo, useState } from 'react'
import { AlertCircle, FileDiff, Lock, Minus, Plus, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pdf-diff/content'
import {
  DEFAULT_PDF_DIFF_OPTIONS,
  diffLineArrays,
  type PdfDiffOptions,
} from '../features/pdf-diff/diff'
import { clusterRowsFromItems, extractTextItemsFromPdfBytes } from '../features/pdf-table-to-csv/tableExtractor'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_LEFT = `Service Agreement v1
Payment due within 30 days of invoice.
Page 1 of 2
Late fee: 1.5% per month.
Jurisdiction: Delaware.`

const SAMPLE_RIGHT = `Service Agreement v2
Payment due within 15 days of invoice.
Page 1 of 3
Late fee: 1.5% per month.
Jurisdiction: California.
Arbitration clause applies.`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Local PDF Side-by-Side Diff & Redline Checker',
  description:
    'Compare two PDF documents or text drafts locally in your browser with whitespace, case, and page-number filtering controls.',
  features: [
    'Local PDF text extraction and line-by-line LCS diffing',
    'Controls to ignore whitespace, case, and shifting page numbers',
    'Changed-only filter and one-click redline copy',
  ],
})

export function PdfDiff() {
  usePageMeta(PAGE_META.pdfDiff)

  const [leftText, setLeftText] = useState('')
  const [rightText, setRightText] = useState('')
  const [options, setOptions] = useState<PdfDiffOptions>(DEFAULT_PDF_DIFF_OPTIONS)
  const [changesOnly, setChangesOnly] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const hasInput = leftText.trim().length > 0 || rightText.trim().length > 0
  const diff = useMemo(
    () =>
      hasInput
        ? diffLineArrays(leftText.split(/\r?\n/), rightText.split(/\r?\n/), options)
        : { lines: [], added: 0, removed: 0, unchanged: 0 },
    [hasInput, leftText, rightText, options],
  )

  const visibleLines = useMemo(
    () => (changesOnly ? diff.lines.filter((l) => l.type !== 'same') : diff.lines),
    [diff.lines, changesOnly],
  )

  const redlineText = useMemo(
    () =>
      visibleLines
        .map((l) => `${l.type === 'added' ? '+' : l.type === 'removed' ? '-' : ' '} ${l.text}`)
        .join('\n'),
    [visibleLines],
  )

  const loadPdfSide = async (file: File | undefined, side: 'left' | 'right') => {
    if (!file) return
    setError(null)
    try {
      const items = await extractTextItemsFromPdfBytes(new Uint8Array(await file.arrayBuffer()))
      const table = clusterRowsFromItems(items, 4, 8)
      const lines = table.rows.map((r) => r.filter(Boolean).join(' ').trim()).filter(Boolean)
      if (lines.length === 0) {
        setError(`No embedded text found in ${file.name} (image-only scans require OCR).`)
        return
      }
      if (side === 'left') setLeftText(lines.join('\n'))
      else setRightText(lines.join('\n'))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to extract text from PDF')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-diff-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-diff-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Diff & Redline' }]} />

      <ToolHeader
        title="Local PDF Diff &"
        highlight="Redline Checker"
        description="Compare two PDF versions or contract drafts line by line in your browser. Filter out shifting page numbers and whitespace noise to spot every real wording change."
        badges={[
          { icon: FileDiff, label: 'Fine-grained diff controls' },
          { icon: Lock, label: 'Zero uploads' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Load v1 & v2 PDFs or Text', done: hasInput, active: !hasInput },
              { label: 'Filter Noise & Compare', active: hasInput },
              { label: 'Copy Redline', active: diff.lines.length > 0 },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setLeftText(SAMPLE_LEFT)
                setRightText(SAMPLE_RIGHT)
                setError(null)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample
            </button>
            {hasInput && (
              <button
                type="button"
                onClick={() => {
                  setLeftText('')
                  setRightText('')
                  setError(null)
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Original (v1)"
            subtitle="Load PDF or paste text"
            action={
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Load PDF
                <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => loadPdfSide(e.target.files?.[0], 'left')} />
              </label>
            }
          >
            <textarea
              value={leftText}
              onChange={(e) => setLeftText(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
            />
          </Panel>

          <Panel
            title="Revised (v2)"
            subtitle="Load PDF or paste text"
            action={
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Load PDF
                <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => loadPdfSide(e.target.files?.[0], 'right')} />
              </label>
            }
          >
            <textarea
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
            />
          </Panel>
        </div>

        {hasInput && (
          <>
            <StatStrip
              items={[
                { label: 'Added Lines', value: `+${diff.added}`, icon: Plus, tone: diff.added > 0 ? 'ok' : 'default' },
                { label: 'Removed Lines', value: `-${diff.removed}`, icon: Minus, tone: diff.removed > 0 ? 'warn' : 'default' },
                { label: 'Unchanged Lines', value: String(diff.unchanged), icon: FileDiff },
              ]}
            />

            <Panel title="Comparison Controls" subtitle="Filter out formatting noise so only real edits remain">
              <div className="flex flex-wrap items-center gap-5">
                <Switch
                  checked={options.ignoreWhitespace}
                  onChange={(v) => setOptions((o) => ({ ...o, ignoreWhitespace: v }))}
                  label="Ignore extra whitespace"
                />
                <Switch
                  checked={options.ignoreCase}
                  onChange={(v) => setOptions((o) => ({ ...o, ignoreCase: v }))}
                  label="Ignore case"
                />
                <Switch
                  checked={options.ignorePageNumbers}
                  onChange={(v) => setOptions((o) => ({ ...o, ignorePageNumbers: v }))}
                  label="Ignore page numbers"
                />
                <Switch checked={changesOnly} onChange={setChangesOnly} label="Show changes only" />
              </div>
            </Panel>

            <Panel
              title="Redline Diff Output"
              subtitle={`${visibleLines.length} lines shown`}
              action={<CopyButton value={redlineText} label="Copy Redline" />}
            >
              <div className="max-h-96 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                {visibleLines.map((line, idx) => (
                  <div
                    key={idx}
                    className={`rounded px-2 py-0.5 ${
                      line.type === 'added'
                        ? 'bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : line.type === 'removed'
                          ? 'bg-rose-100/80 text-rose-900 line-through dark:bg-rose-950/60 dark:text-rose-200'
                          : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="mr-2 select-none font-bold">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                    </span>
                    {line.text}
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </div>

      <ToolGuide
        toolId="pdf-diff"
        category="Data"
        howToTitle="How to compare two PDFs locally"
        howToIntro="Spot exact additions and deletions between contract or document revisions without uploading."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about PDF line diffing and noise filtering."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

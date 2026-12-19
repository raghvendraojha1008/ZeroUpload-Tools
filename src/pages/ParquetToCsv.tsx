import { useState } from 'react'
import { AlertCircle, Columns3, Database, Download, Lock, Table2, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/parquet-to-csv/content'
import {
  parquetRowsToCsv,
  parseParquetBuffer,
  type ParquetInspectResult,
} from '../features/parquet-to-csv/parquet'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Local Parquet Viewer & CSV/JSON Converter',
  description:
    'Inspect Apache Parquet schemas, preview rows, and export full CSV or JSON 100% locally in your browser with zero file size paywalls.',
  features: [
    'Reads Apache Parquet schema and row groups directly in browser memory',
    'Zero 5 MB or 10 MB upload limits',
    'Exports full dataset to CSV or JSON locally',
  ],
})

export function ParquetToCsv() {
  usePageMeta(PAGE_META.parquetToCsv)

  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null)
  const [fileName, setFileName] = useState('dataset')
  const [info, setInfo] = useState<ParquetInspectResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const buf = await file.arrayBuffer()
      const parsed = await parseParquetBuffer(buf, 500)
      setBuffer(buf)
      setFileName(file.name.replace(/\.parquet$/i, ''))
      setInfo(parsed)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to parse Parquet file')
      setInfo(null)
    } finally {
      setBusy(false)
    }
  }

  const handleExport = async (kind: 'csv' | 'json') => {
    if (!buffer || !info) return
    setBusy(true)
    setError(null)
    try {
      const full = info.truncatedPreview ? await parseParquetBuffer(buffer, 0) : info
      const colNames = full.columns.map((c) => c.name)
      const content =
        kind === 'csv' ? parquetRowsToCsv(full.rows, colNames) : JSON.stringify(full.rows, null, 2)
      const blob = new Blob([content], {
        type: kind === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${fileName}.${kind}`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : `Failed to export ${kind.toUpperCase()}`)
    } finally {
      setBusy(false)
    }
  }

  const colNames = info?.columns.map((c) => c.name) ?? []

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="parquet-to-csv-app-schema" data={APP_SCHEMA} />
      <JsonLd id="parquet-to-csv-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Parquet Viewer & Converter' }]} />

      <ToolHeader
        title="Local Parquet Viewer &"
        highlight="CSV/JSON Converter"
        description="Inspect Apache Parquet schemas, preview rows, and export full CSV or JSON datasets locally in your browser — zero file size paywalls and zero server uploads."
        badges={[
          { icon: Database, label: 'No file size cap' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Total Rows', value: info ? info.numRows.toLocaleString() : '—', icon: Table2, tone: info ? 'ok' : 'default' },
            { label: 'Columns', value: info ? String(info.columns.length) : '—', icon: Columns3 },
            { label: 'Row Groups', value: info ? String(info.rowGroups) : '—', icon: Database },
          ]}
        />

        <Panel
          title="Open Apache Parquet File (.parquet)"
          subtitle="Processed directly in browser memory via hyparquet"
          action={
            info && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleExport('csv')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Full CSV
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleExport('json')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Full JSON
                </button>
              </div>
            )
          }
        >
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-950/60">
            <Upload className="mb-2 h-6 w-6 text-emerald-500" />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {busy ? 'Reading Parquet file…' : 'Click or drop a .parquet file here'}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              DuckDB, Polars, Snowflake, Spark, or HuggingFace datasets — never uploaded
            </span>
            <input
              type="file"
              accept=".parquet"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </Panel>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            <Panel title="Schema" subtitle={`${info.columns.length} columns`}>
              <div className="max-h-96 space-y-1.5 overflow-y-auto text-xs">
                {info.columns.map((col) => (
                  <div
                    key={col.name}
                    className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <span className="truncate font-mono font-medium text-slate-900 dark:text-slate-100">
                      {col.name}
                    </span>
                    <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {col.type}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel
              title="Row Preview"
              subtitle={
                info.truncatedPreview
                  ? `Showing first ${info.rows.length.toLocaleString()} of ${info.numRows.toLocaleString()} rows (Export includes all rows)`
                  : `Showing all ${info.rows.length.toLocaleString()} rows`
              }
            >
              <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900">
                    <tr>
                      {colNames.map((name) => (
                        <th key={name} className="border-b border-slate-200 px-3 py-2 font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200">
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {info.rows.map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/60">
                        {colNames.map((col) => {
                          const val = row[col]
                          const display =
                            val === null || val === undefined
                              ? 'null'
                              : typeof val === 'object'
                                ? JSON.stringify(val)
                                : String(val)
                          return (
                            <td key={col} className="max-w-xs truncate px-3 py-1.5 text-slate-700 dark:text-slate-300">
                              {display}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        )}
      </div>

      <ToolGuide
        toolId="parquet-to-csv"
        category="Data"
        howToTitle="How to inspect and convert Parquet files locally"
        howToIntro="Read schemas and export full CSV or JSON datasets without uploading to a server."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about browser-based Parquet parsing and file size support."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

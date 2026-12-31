import { useMemo, useState } from 'react'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import { AlertCircle, Columns3, Download, FileSpreadsheet, Lock, Table2, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pdf-table-to-csv/content'
import {
  clusterRowsFromItems,
  extractTextItemsFromPdfBytes,
  tableRowsToCsv,
  tableRowsToJson,
  type PositionedTextItem,
} from '../features/pdf-table-to-csv/tableExtractor'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'PDF Bank Statement & Table to CSV Converter',
  description:
    'Extract tables from multi-page digital PDFs and bank statements into Excel-ready CSV or JSON 100% locally in your browser with zero page limits.',
  features: [
    'Coordinate-based row and column clustering across unlimited PDF pages',
    'Zero 1-to-5 page free caps or monthly paywalls',
    'Exports UTF-8 BOM CSV for Excel and structured JSON',
  ],
})

async function buildSampleStatementPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)

  const today = new Date()
  const fmt = (offsetDays: number) =>
    new Date(today.getTime() - offsetDays * 86_400_000).toISOString().slice(0, 10)
  const rows = [
    ['Date', 'Description', 'Category', 'Amount', 'Balance'],
    [fmt(7), 'STRIPE PAYOUT #8492', 'Income', '+2450.00', '8450.00'],
    [fmt(5), 'CLOUDFLARE WORKERS', 'Hosting', '-25.00', '8425.00'],
    [fmt(3), 'FIGMA PRO PLAN', 'Software', '-15.00', '8410.00'],
    [fmt(1), 'CLIENT RETAINER WIRE', 'Income', '+1800.00', '10210.00'],
  ]
  const xs = [48, 130, 320, 420, 505]
  rows.forEach((cols, rIdx) => {
    const y = 700 - rIdx * 24
    cols.forEach((text, cIdx) => {
      page.drawText(text, { x: xs[cIdx], y, size: 10, font: rIdx === 0 ? bold : font })
    })
  })
  return doc.save()
}

export function PdfTableToCsv() {
  usePageMeta(PAGE_META.pdfTableToCsv)

  const [items, setItems] = useState<PositionedTextItem[]>([])
  const [fileName, setFileName] = useState('statement')
  const [yTolerance, setYTolerance] = useState(3.5)
  const [minColGap, setMinColGap] = useState(14)
  const [includeBom, setIncludeBom] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const extracted = useMemo(
    () => clusterRowsFromItems(items, yTolerance, minColGap),
    [items, yTolerance, minColGap],
  )

  const csvOutput = useMemo(
    () => tableRowsToCsv(extracted.rows, includeBom),
    [extracted.rows, includeBom],
  )
  const jsonOutput = useMemo(() => tableRowsToJson(extracted.rows), [extracted.rows])

  const loadBytes = async (bytes: Uint8Array, name: string) => {
    setBusy(true)
    setError(null)
    try {
      const extractedItems = await extractTextItemsFromPdfBytes(bytes)
      if (extractedItems.length === 0) {
        setError('No embedded text found in this PDF (scanned image-only PDFs require OCR).')
      }
      setItems(extractedItems)
      setFileName(name.replace(/\.pdf$/i, ''))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to extract tables from PDF')
    } finally {
      setBusy(false)
    }
  }

  const handleDownload = (kind: 'csv' | 'json') => {
    const content = kind === 'csv' ? csvOutput : jsonOutput
    const blob = new Blob([content], {
      type: kind === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${fileName}.${kind}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-table-csv-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-table-csv-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Bank Statement & Table to CSV' }]} />

      <ToolHeader
        title="PDF Bank Statement &"
        highlight="Table to CSV"
        description="Extract tables from unlimited multi-page PDFs and bank statements into Excel-ready CSV or JSON directly in your browser — zero page caps, zero subscriptions, and zero uploads."
        badges={[
          { icon: FileSpreadsheet, label: 'Unlimited PDF pages' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Pages Parsed', value: String(extracted.pageCount), icon: FileSpreadsheet, tone: extracted.pageCount > 0 ? 'ok' : 'default' },
            { label: 'Rows Extracted', value: extracted.rows.length.toLocaleString(), icon: Table2, tone: extracted.rows.length > 0 ? 'ok' : 'default' },
            { label: 'Columns Detected', value: String(extracted.columnCount), icon: Columns3 },
          ]}
        />

        <Panel
          title="Load PDF Statement or Table"
          subtitle="Never uploaded — safe for bank statements, invoices, and ledgers"
          action={
            <button
              type="button"
              disabled={busy}
              onClick={async () => loadBytes(await buildSampleStatementPdf(), 'sample-bank-statement')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample Statement
            </button>
          }
        >
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-7 text-center transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-950/60">
              <Upload className="mb-2 h-6 w-6 text-emerald-500" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {busy ? 'Extracting PDF coordinates…' : 'Click or drop any digital .pdf file'}
              </span>
              <span className="mt-1 text-xs text-slate-500">Unlimited pages — runs locally via pdf-lib</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) await loadBytes(new Uint8Array(await f.arrayBuffer()), f.name)
                }}
              />
            </label>

            <div className="flex flex-wrap items-center gap-5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                Row Y-tolerance:
                <input
                  type="number"
                  step={0.5}
                  min={1}
                  max={15}
                  value={yTolerance}
                  onChange={(e) => setYTolerance(Number(e.target.value) || 3.5)}
                  className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                Min Column Gap:
                <input
                  type="number"
                  step={2}
                  min={4}
                  max={60}
                  value={minColGap}
                  onChange={(e) => setMinColGap(Number(e.target.value) || 14)}
                  className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <Switch checked={includeBom} onChange={setIncludeBom} label="Excel UTF-8 BOM" />
            </div>
          </div>
        </Panel>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {extracted.rows.length > 0 && (
          <div className="space-y-3">
            <PipelineBar
              targets={[
                { label: 'Clean & Filter CSV', to: '/tools/csv-column-cleaner', payload: csvOutput },
              ]}
            />
            <Panel
            title="Extracted Table Preview"
            subtitle={`Showing ${Math.min(200, extracted.rows.length)} of ${extracted.rows.length} rows`}
            action={
              <div className="flex flex-wrap gap-2">
                <CopyButton value={csvOutput} label="Copy CSV" />
                <button
                  type="button"
                  onClick={() => handleDownload('csv')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .csv
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('json')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  .json
                </button>
              </div>
            }
          >
            <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <tbody>
                  {extracted.rows.slice(0, 200).map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={
                        rIdx === 0
                          ? 'bg-slate-100 font-semibold dark:bg-slate-900'
                          : 'border-t border-slate-100 dark:border-slate-800/60'
                      }
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 text-slate-800 dark:text-slate-200">
                          {cell}
                        </td>
                      ))}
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
        toolId="pdf-table-to-csv"
        category="Data"
        howToTitle="How to extract PDF bank statements to CSV"
        howToIntro="Convert digital multi-page financial PDFs into spreadsheets without uploading sensitive records."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about PDF table extraction, Excel BOM encoding, and page limits."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

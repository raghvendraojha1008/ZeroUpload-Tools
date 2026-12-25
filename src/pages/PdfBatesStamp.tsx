import { useState } from 'react'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import { AlertCircle, Download, FileDigit, Hash, Lock, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  DEFAULT_BATES_OPTIONS,
  formatStampLabel,
  stampPdfNumbers,
  type BatesStampOptions,
  type NumberFormatMode,
  type StampPosition,
} from '../features/pdf-bates-stamp/bates'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pdf-bates-stamp/content'
import { inspectPdfPages } from '../features/pdf-signer/signer'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'PDF Page Number & Bates Stamper',
  description:
    'Add sequential page numbers, legal Bates numbers (EX-0001), or custom headers/footers to multi-page PDFs locally with zero watermarks.',
  features: [
    'Page X of Y, plain page number, and zero-padded Bates numbering',
    '6 placement positions, custom prefix/suffix, color, and cover-page skip',
    'Unlimited pages, zero watermarks, 100% client-side',
  ],
})

async function buildSampleMultiPagePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  for (let i = 1; i <= 3; i++) {
    const page = doc.addPage([612, 792])
    page.drawText(`Sample Exhibit Document — Section ${i}`, { x: 64, y: 700, size: 15, font })
    page.drawText('Drop your own multi-page PDF to stamp page or Bates numbers locally.', {
      x: 64,
      y: 668,
      size: 11,
      font,
    })
  }
  return doc.save()
}

export function PdfBatesStamp() {
  usePageMeta(PAGE_META.pdfBatesStamp)

  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [fileName, setFileName] = useState('numbered-document.pdf')
  const [options, setOptions] = useState<BatesStampOptions>(DEFAULT_BATES_OPTIONS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPdf = async (bytes: Uint8Array, name: string) => {
    setError(null)
    try {
      const info = await inspectPdfPages(bytes)
      setPdfBytes(bytes)
      setPageCount(info.length)
      setFileName(name.replace(/\.pdf$/i, '') + '-numbered.pdf')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to read PDF file')
    }
  }

  const handleExport = async () => {
    if (!pdfBytes) return
    setBusy(true)
    setError(null)
    try {
      const stamped = await stampPdfNumbers(pdfBytes, options)
      const blob = new Blob([stamped.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to stamp PDF')
    } finally {
      setBusy(false)
    }
  }

  const samplePreview = pageCount > 0 ? formatStampLabel(0, pageCount, options) : '—'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-bates-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-bates-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Page & Bates Stamper' }]} />

      <ToolHeader
        title="PDF Page Number &"
        highlight="Bates Stamper"
        description="Add Page X of Y, sequential page numbers, or legal Bates numbering (EX-0001) to multi-page PDFs locally — zero watermarks, zero page limits."
        badges={[
          { icon: FileDigit, label: 'Page & Bates stamps' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Load PDF', done: Boolean(pdfBytes), active: !pdfBytes },
            { label: 'Configure Stamp Style', active: Boolean(pdfBytes) },
            { label: 'Download Numbered PDF', active: Boolean(pdfBytes) },
          ]}
        />

        {pdfBytes && (
          <StatStrip
            items={[
              { label: 'Pages Loaded', value: String(pageCount), icon: FileDigit, tone: 'ok' },
              { label: 'First Stamp Preview', value: samplePreview, icon: Hash, tone: 'ok' },
              { label: 'Position', value: options.position, icon: FileDigit },
            ]}
          />
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Panel title="1. Load PDF Document" subtitle="Unlimited pages, zero uploads">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
              <Upload className="h-3.5 w-3.5" />
              {pdfBytes ? 'Replace PDF' : 'Choose PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) await loadPdf(new Uint8Array(await f.arrayBuffer()), f.name)
                }}
              />
            </label>
            <button
              type="button"
              onClick={async () => loadPdf(await buildSampleMultiPagePdf(), 'sample-exhibit.pdf')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample 3-Page PDF
            </button>
          </div>
        </Panel>

        {pdfBytes && (
          <Panel
            title="2. Numbering & Placement Controls"
            subtitle="Customize format, prefix, start number, and corner/center alignment"
            action={
              <button
                type="button"
                disabled={busy}
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy ? 'Stamping…' : 'Download Numbered PDF'}
              </button>
            }
          >
            <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Format Mode</span>
                <select
                  value={options.mode}
                  onChange={(e) => {
                    const mode = e.target.value as NumberFormatMode
                    setOptions((o) => ({
                      ...o,
                      mode,
                      prefix: mode === 'bates' ? 'EX-' : 'Page ',
                    }))
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="page-of-total">Page 1 of N</option>
                  <option value="page-only">Page 1, 2, 3…</option>
                  <option value="bates">Bates (EX-0001)</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Position</span>
                <select
                  value={options.position}
                  onChange={(e) => setOptions((o) => ({ ...o, position: e.target.value as StampPosition }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-center">Top Center</option>
                  <option value="top-left">Top Left</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Prefix</span>
                <input
                  type="text"
                  value={options.prefix}
                  onChange={(e) => setOptions((o) => ({ ...o, prefix: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono dark:border-slate-800 dark:bg-slate-950"
                />
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Start Number</span>
                <input
                  type="number"
                  min={0}
                  value={options.startNumber}
                  onChange={(e) => setOptions((o) => ({ ...o, startNumber: Number(e.target.value) || 1 }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono dark:border-slate-800 dark:bg-slate-950"
                />
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Font Size (pt)</span>
                <input
                  type="number"
                  min={6}
                  max={36}
                  value={options.fontSize}
                  onChange={(e) => setOptions((o) => ({ ...o, fontSize: Number(e.target.value) || 10 }))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono dark:border-slate-800 dark:bg-slate-950"
                />
              </label>

              <div className="flex items-end pb-2">
                <Switch
                  checked={options.skipFirstPage}
                  onChange={(v) => setOptions((o) => ({ ...o, skipFirstPage: v }))}
                  label="Skip first (cover) page"
                />
              </div>
            </div>
          </Panel>
        )}
      </div>

      <ToolGuide
        toolId="pdf-bates-stamp"
        category="Data"
        howToTitle="How to add page or Bates numbers to a PDF"
        howToIntro="Number multi-page contracts, exhibits, and reports locally with zero watermarks."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about Bates numbering, cover page skipping, and page limits."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

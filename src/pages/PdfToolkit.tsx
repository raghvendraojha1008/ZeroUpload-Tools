import { useState } from 'react'
import { ArrowDown, ArrowUp, Download, FileStack, Lock, Scissors, ShieldCheck, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pdf-toolkit/content'
import { inspectPdfFile, mergePdfs, transformPdf, type PdfFileItem } from '../features/pdf-toolkit/pdf'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Private PDF Merge, Split & Page Remover (Unlimited)',
  description:
    'Merge multiple PDFs, split or delete page ranges, rotate pages, and strip PDF metadata locally in your browser with zero daily limits.',
  features: [
    'Unlimited PDF merging with drag-order controls',
    'Extract or delete specific page ranges (e.g. 1-3, 5)',
    'Rotate pages 90, 180, or 270 degrees',
    'Strip PDF author and creator metadata',
    '100% client-side with zero uploads or watermarks',
  ],
})

function downloadUint8(bytes: Uint8Array, filename: string) {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function PdfToolkit() {
  const toast = useToast()
  usePageMeta(PAGE_META.pdfToolkit)

  const [mode, setMode] = useState<'merge' | 'split'>('merge')
  const [files, setFiles] = useState<PdfFileItem[]>([])
  const [pageRange, setPageRange] = useState('1-3')
  const [excludeMode, setExcludeMode] = useState(false)
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0)
  const [stripMetadata, setStripMetadata] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFileInput(list: FileList | null) {
    if (!list?.length) return
    setError(null)
    setBusy(true)
    try {
      const loaded: PdfFileItem[] = []
      for (const file of Array.from(list)) {
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          loaded.push(await inspectPdfFile(file))
        }
      }
      if (loaded.length === 0) {
        setError('Please select valid .pdf files.')
      } else {
        setFiles((prev) => (mode === 'split' ? [loaded[0]] : [...prev, ...loaded]))
        toast(`Loaded ${loaded.length} PDF file(s)`)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to read PDF')
    } finally {
      setBusy(false)
    }
  }

  function moveFile(idx: number, dir: -1 | 1) {
    const next = [...files]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setFiles(next)
  }

  async function runExport() {
    if (files.length === 0) return
    setBusy(true)
    setError(null)
    try {
      if (mode === 'merge') {
        const bytes = await mergePdfs(files, { stripMetadata })
        downloadUint8(bytes, 'merged-clean.pdf')
        toast('Downloaded merged-clean.pdf')
      } else {
        const res = await transformPdf(files[0], {
          pageRange,
          excludeMode,
          rotateDeg,
          stripMetadata,
        })
        downloadUint8(res.bytes, `edited-${files[0].name}`)
        toast(`Exported ${res.pageCount} page(s)`)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'PDF export failed')
    } finally {
      setBusy(false)
    }
  }

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-toolkit-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-toolkit-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Toolkit' }]} />

      <ToolHeader
        title="Private PDF"
        highlight="Merge, Split & Cleaner"
        description="Merge multiple PDFs, extract or delete pages, rotate sheets, and strip hidden metadata locally — with zero daily limits and zero watermarks."
        badges={[
          { icon: ShieldCheck, label: 'No daily limits' },
          { icon: Lock, label: '0 bytes uploaded' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Loaded PDFs', value: String(files.length), icon: FileStack },
            { label: 'Total Pages', value: String(totalPages), icon: Scissors },
            { label: 'Privacy', value: '100% Local', icon: Lock, tone: 'ok' },
          ]}
        />

        <Panel
          title="PDF Workspace"
          icon={FileStack}
          action={
            <div role="group" aria-label="PDF operation" className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
              {([
                { id: 'merge', label: 'Merge PDFs' },
                { id: 'split', label: 'Split / Delete / Rotate' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    'rounded-md px-3 py-1 text-[11px] font-medium transition',
                    mode === m.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          }
        >
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-indigo-500">
              <FileStack className="size-7 text-indigo-500" />
              <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {mode === 'merge' ? 'Select or drop multiple PDFs to merge' : 'Select or drop a PDF to edit pages'}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Processed locally in your browser — never uploaded
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                multiple={mode === 'merge'}
                className="sr-only"
                onChange={(e) => {
                  handleFileInput(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>

            {error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </p>
            )}

            {files.length > 0 && (
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {files.map((f, idx) => (
                  <div key={f.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900 dark:text-slate-100">{f.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {f.pageCount} page{f.pageCount === 1 ? '' : 's'} · {(f.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {mode === 'merge' && (
                        <>
                          <button type="button" onClick={() => moveFile(idx, -1)} aria-label="Move up" className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <ArrowUp className="size-3.5" />
                          </button>
                          <button type="button" onClick={() => moveFile(idx, 1)} aria-label="Move down" className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <ArrowDown className="size-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setFiles((prev) => prev.filter((item) => item.id !== f.id))}
                        aria-label="Remove file"
                        className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {mode === 'split' && files.length > 0 && (
              <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/40">
                <div>
                  <label htmlFor="pdf-range" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Page Range (e.g. 1-3, 5)
                  </label>
                  <input
                    id="pdf-range"
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="All pages"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="pdf-rotate" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Rotate Pages
                  </label>
                  <select
                    id="pdf-rotate"
                    value={rotateDeg}
                    onChange={(e) => setRotateDeg(Number(e.target.value) as 0 | 90 | 180 | 270)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={0}>No rotation (0°)</option>
                    <option value={90}>90° clockwise</option>
                    <option value={180}>180°</option>
                    <option value={270}>270° clockwise</option>
                  </select>
                </div>
                <Switch checked={excludeMode} onChange={setExcludeMode} label="Delete listed pages instead of keeping them" />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Switch checked={stripMetadata} onChange={setStripMetadata} label="Strip PDF Author & Creator metadata" />
              <button
                type="button"
                disabled={files.length === 0 || busy}
                onClick={runExport}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-40 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                <Download className="size-3.5" />
                {busy ? 'Processing…' : mode === 'merge' ? 'Merge & Download PDF' : 'Export Edited PDF'}
              </button>
            </div>
          </div>
        </Panel>
      </div>

      <ToolGuide
        howToTitle="How to merge, split, and clean PDFs privately"
        howToIntro="Combine or edit PDF pages directly on your device without Smallpdf/iLovePDF daily caps or cloud uploads."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Unlimited usage, zero watermarks, and local page deletion."
        faqs={FAQ_ITEMS}
        toolId="pdf-toolkit"
        category="Data"
      />
    </div>
  )
}

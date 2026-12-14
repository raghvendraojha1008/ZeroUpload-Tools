import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Download,
  Lock,
  RotateCw,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/scan-enhancer/content'
import {
  applyScanEnhancement,
  exportMultiPageScanPdf,
  exportScanJpegUnderKb,
  type ScanPreset,
} from '../features/scan-enhancer/enhance'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

interface ScanPageItem {
  id: string
  name: string
  img: HTMLImageElement
}

const PRESETS: Array<{ id: ScanPreset; label: string }> = [
  { id: 'document-bw', label: 'Document B&W' },
  { id: 'magic-color', label: 'Magic Color' },
  { id: 'high-contrast', label: 'High Contrast' },
  { id: 'original', label: 'Original' },
]

const KB_TARGETS = [
  { label: 'No size limit (Max quality)', value: 0 },
  { label: 'Under 100 KB (Govt / Portal)', value: 100 },
  { label: 'Under 200 KB (Visa / Job)', value: 200 },
  { label: 'Under 500 KB', value: 500 },
  { label: 'Under 1 MB (1024 KB)', value: 1024 },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Multi-Page Document & Receipt Scan Enhancer (No Watermark)',
  description:
    'Combine multiple document photos into one enhanced, straightened, watermark-free PDF — with automatic under-100KB/200KB portal compression locally.',
  features: [
    'Multi-page scan queue to single combined PDF',
    'Document B&W and Magic Color shadow removal',
    '90-degree rotate and fine straighten (-15 to +15 deg)',
    'Automatic Target Max KB compression for portals',
    '100% client-side with zero uploads or watermarks',
  ],
})

export function ScanEnhancer() {
  const toast = useToast()
  usePageMeta(PAGE_META.scanEnhancer)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pages, setPages] = useState<ScanPageItem[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [preset, setPreset] = useState<ScanPreset>('document-bw')
  const [brightness, setBrightness] = useState(0)
  const [contrast, setContrast] = useState(0)
  const [sharpen, setSharpen] = useState(true)
  const [rotate90, setRotate90] = useState<0 | 90 | 180 | 270>(0)
  const [straightenDeg, setStraightenDeg] = useState(0)
  const [targetKb, setTargetKb] = useState(0)
  const [exporting, setExporting] = useState(false)

  const activePage = pages[activeIdx] ?? pages[0] ?? null

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    const loaded: ScanPageItem[] = []
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue
      const url = URL.createObjectURL(file)
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image()
          el.onload = () => resolve(el)
          el.onerror = reject
          el.src = url
        })
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          img,
        })
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    if (loaded.length > 0) {
      setPages((prev) => [...prev, ...loaded])
      toast(`Added ${loaded.length} scan page(s)`)
    }
  }

  useEffect(() => {
    if (!activePage || !canvasRef.current) return
    applyScanEnhancement(activePage.img, canvasRef.current, {
      preset,
      brightness,
      contrast,
      sharpen,
      rotate90,
      straightenDeg,
    })
  }, [activePage, preset, brightness, contrast, sharpen, rotate90, straightenDeg])

  function movePage(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir
    if (nextIdx < 0 || nextIdx >= pages.length) return
    const copy = [...pages]
    ;[copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]]
    setPages(copy)
    setActiveIdx(nextIdx)
  }

  function downloadActivePng() {
    if (!canvasRef.current || !activePage) return
    const link = document.createElement('a')
    link.download = `scan-${activePage.name.replace(/\.[^.]+$/, '')}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
    toast('Downloaded clean PNG scan')
  }

  async function downloadActiveJpeg() {
    if (!activePage) return
    setExporting(true)
    try {
      const { blob, sizeKb } = await exportScanJpegUnderKb(
        activePage.img,
        { preset, brightness, contrast, sharpen, rotate90, straightenDeg },
        targetKb,
      )
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.download = `scan-${activePage.name.replace(/\.[^.]+$/, '')}.jpg`
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast(`Downloaded JPEG (${sizeKb} KB)`)
    } finally {
      setExporting(false)
    }
  }

  async function downloadCombinedPdf() {
    if (pages.length === 0) return
    setExporting(true)
    try {
      const pdfBytes = await exportMultiPageScanPdf(
        pages.map((p) => p.img),
        { preset, brightness, contrast, sharpen, rotate90, straightenDeg },
        targetKb,
      )
      const copy = new Uint8Array(pdfBytes.byteLength)
      copy.set(pdfBytes)
      const blob = new Blob([copy], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `scanned-document-${pages.length}p.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast(`Exported ${pages.length}-page PDF (${(pdfBytes.byteLength / 1024).toFixed(1)} KB)`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="scan-enhancer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="scan-enhancer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Document Scan Enhancer' }]} />

      <ToolHeader
        title="Multi-Page Document"
        highlight="Scan Enhancer"
        description="Turn smartphone photos of receipts, IDs, and multi-page contracts into crisp, straightened PDFs under exact KB portal limits — zero watermarks or uploads."
        badges={[
          { icon: ShieldCheck, label: 'Multi-page & KB fit' },
          { icon: Lock, label: 'Processed locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Scan Queue', value: `${pages.length} page${pages.length === 1 ? '' : 's'}`, icon: ScanLine },
            { label: 'Size Target', value: targetKb ? `< ${targetKb} KB` : 'Max Quality', icon: SlidersHorizontal, tone: targetKb ? 'ok' : 'default' },
            { label: 'Privacy', value: '0 Uploads', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Scan Queue & Controls" icon={SlidersHorizontal}>
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/40">
                <ScanLine className="size-6 text-indigo-500" />
                <span className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Add 1 or more document photos
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500">
                  Combine multiple pages into one clean PDF
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    handleFiles(e.target.files)
                    e.target.value = ''
                  }}
                />
              </label>

              {pages.length > 0 && (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {pages.map((p, idx) => (
                    <div
                      key={p.id}
                      className={cn(
                        'flex items-center justify-between gap-2 px-2.5 py-2 text-xs cursor-pointer',
                        idx === activeIdx ? 'bg-indigo-50/70 dark:bg-indigo-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-900/40',
                      )}
                      onClick={() => setActiveIdx(idx)}
                    >
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {idx + 1}. {p.name}
                      </span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => movePage(idx, -1)} aria-label="Move up" className="rounded p-1 text-slate-500 hover:bg-slate-200/60">
                          <ArrowUp className="size-3" />
                        </button>
                        <button type="button" onClick={() => movePage(idx, 1)} aria-label="Move down" className="rounded p-1 text-slate-500 hover:bg-slate-200/60">
                          <ArrowDown className="size-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPages((prev) => prev.filter((item) => item.id !== p.id))
                            setActiveIdx((i) => Math.max(0, i - 1))
                          }}
                          aria-label="Remove page"
                          className="rounded p-1 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Scan Preset</span>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreset(p.id)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
                        preset === p.id
                          ? 'border-indigo-500 bg-indigo-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Rotate ({rotate90}°)
                  </span>
                  <button
                    type="button"
                    onClick={() => setRotate90((r) => ((r + 90) % 360) as 0 | 90 | 180 | 270)}
                    className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <RotateCw className="size-3.5" /> Rotate 90°
                  </button>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Straighten ({straightenDeg}°)
                  </label>
                  <input type="range" min={-15} max={15} step={0.5} value={straightenDeg} onChange={(e) => setStraightenDeg(Number(e.target.value))} className="mt-2.5 h-1.5 w-full accent-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Brightness ({brightness})
                  </label>
                  <input type="range" min={-60} max={60} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-1.5 h-1.5 w-full accent-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                    Contrast ({contrast})
                  </label>
                  <input type="range" min={-60} max={60} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="mt-1.5 h-1.5 w-full accent-indigo-500" />
                </div>
              </div>

              <Switch checked={sharpen} onChange={setSharpen} label="Crisp text sharpen" />

              <div>
                <label htmlFor="scan-kb-limit" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Target PDF Max Size (Portal Limit)
                </label>
                <select
                  id="scan-kb-limit"
                  value={targetKb}
                  onChange={(e) => setTargetKb(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  {KB_TARGETS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              {pages.length > 0 && (
                <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={downloadCombinedPdf}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40 dark:bg-white dark:text-slate-900"
                  >
                    <Download className="size-3.5" />
                    {exporting ? 'Compressing PDF…' : `Export ${pages.length}-Page Clean PDF`}
                  </button>
                  <button type="button" onClick={downloadActivePng} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Download className="size-3.5" /> Download Current Page PNG
                  </button>
                  <button type="button" disabled={exporting} onClick={downloadActiveJpeg} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Download className="size-3.5" /> {targetKb ? `Download JPEG (< ${targetKb} KB)` : 'Download Current Page JPEG'}
                  </button>
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title="Enhanced Preview"
            icon={ScanLine}
            subtitle={activePage ? `Page ${activeIdx + 1} of ${pages.length} · ${activePage.name}` : undefined}
            className="lg:col-span-2"
          >
            {activePage ? (
              <div className="overflow-auto rounded-lg border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950">
                <canvas ref={canvasRef} className="mx-auto max-h-[560px] w-auto rounded shadow-sm" />
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
                Add one or more document photos on the left to preview, straighten, and export to PDF.
              </div>
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to enhance multi-page scanned documents privately"
        howToIntro="Whiten shadows, straighten crooked photos, and export portal-ready PDFs under exact KB limits without watermarks."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Multi-page PDF scanning, Target Max KB compression, and watermark-free exports."
        faqs={FAQ_ITEMS}
        toolId="scan-enhancer"
        category="Data"
      />
    </div>
  )
}

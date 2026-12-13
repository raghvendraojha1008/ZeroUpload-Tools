import { useState } from 'react'
import { Download, Image as ImageIcon, Lock, ShieldCheck, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/image-optimizer/content'
import { optimizeImageFile, type ImageTargetFormat, type OptimizedImageResult } from '../features/image-optimizer/optimize'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Batch Image Optimizer, WebP Converter & EXIF GPS Stripper',
  description:
    'Convert PNG/JPEG images to WebP, resize dimensions, and strip EXIF/GPS metadata locally in your browser with no file limits.',
  features: [
    'Batch convert images to WebP, JPEG, or PNG',
    'Automatically strips all EXIF and GPS location metadata',
    'Optional max-width resizing and quality slider',
    '100% client-side HTML5 Canvas compression with zero uploads',
  ],
})

export function ImageOptimizer() {
  const toast = useToast()
  usePageMeta(PAGE_META.imageOptimizer)

  const [format, setFormat] = useState<ImageTargetFormat>('image/webp')
  const [quality, setQuality] = useState(82)
  const [maxWidth, setMaxWidth] = useState('')
  const [results, setResults] = useState<OptimizedImageResult[]>([])
  const [busy, setBusy] = useState(false)

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    setBusy(true)
    const parsedWidth = parseInt(maxWidth, 10)
    const next: OptimizedImageResult[] = []
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue
      try {
        next.push(
          await optimizeImageFile(file, {
            format,
            quality: quality / 100,
            maxWidth: !isNaN(parsedWidth) && parsedWidth > 0 ? parsedWidth : undefined,
          }),
        )
      } catch {
        // skip unsupported file
      }
    }
    setResults((prev) => [...prev, ...next])
    setBusy(false)
    if (next.length > 0) toast(`Optimized ${next.length} image(s) & stripped EXIF`)
  }

  const totalBefore = results.reduce((s, r) => s + r.originalSize, 0)
  const totalAfter = results.reduce((s, r) => s + r.optimizedSize, 0)
  const savedPct = totalBefore > 0 ? Math.round(((totalBefore - totalAfter) / totalBefore) * 100) : 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="image-optimizer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="image-optimizer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Image Optimizer' }]} />

      <ToolHeader
        title="Batch Image Optimizer &"
        highlight="EXIF GPS Stripper"
        description="Convert unlimited images to WebP, JPEG, or PNG, resize dimensions, and strip hidden GPS/EXIF metadata locally — no 20-image caps or uploads."
        badges={[
          { icon: ShieldCheck, label: 'Strips EXIF & GPS' },
          { icon: Lock, label: 'Unlimited batch' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Images Processed', value: String(results.length), icon: ImageIcon },
            { label: 'Size Saved', value: totalBefore ? `${savedPct}%` : '—', icon: ShieldCheck, tone: savedPct > 0 ? 'ok' : 'default' },
            { label: 'EXIF / GPS', value: 'Stripped', icon: Lock, tone: 'ok' },
          ]}
        />

        <Panel title="Compression & Privacy Settings" icon={ImageIcon}>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="img-format" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Target Format
                </label>
                <select
                  id="img-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ImageTargetFormat)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="image/webp">WebP (Smallest)</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>
              <div>
                <label htmlFor="img-quality" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Quality ({quality}%)
                </label>
                <input
                  id="img-quality"
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2.5 h-1.5 w-full cursor-pointer accent-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="img-width" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Max Width (px, optional)
                </label>
                <input
                  id="img-width"
                  type="number"
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(e.target.value)}
                  placeholder="Keep original"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/40">
              <ImageIcon className="size-7 text-indigo-500" />
              <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {busy ? 'Optimizing images…' : 'Select or drop multiple PNG, JPEG, or WebP files'}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Redraws locally via Canvas — removes all GPS & camera EXIF data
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

            {results.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setResults([])}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="size-3.5" />
                    Clear list
                  </button>
                </div>
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {results.map((r) => {
                    const diff = Math.round(((r.originalSize - r.optimizedSize) / r.originalSize) * 100)
                    return (
                      <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={r.previewUrl} alt={r.outputName} className="size-10 rounded object-cover border border-slate-200 dark:border-slate-700" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-slate-100">{r.outputName}</p>
                            <p className="text-[11px] text-slate-500">
                              {r.width}×{r.height} · {(r.originalSize / 1024).toFixed(1)} KB → {(r.optimizedSize / 1024).toFixed(1)} KB ({diff >= 0 ? `-${diff}%` : `+${Math.abs(diff)}%`})
                            </p>
                          </div>
                        </div>
                        <a
                          href={r.previewUrl}
                          download={r.outputName}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          <Download className="size-3.5" />
                          Download
                        </a>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </Panel>
      </div>

      <ToolGuide
        howToTitle="How to compress images and strip GPS metadata"
        howToIntro="Optimize batches of images for the web while wiping sensitive EXIF camera and location tags locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="WebP savings, automatic EXIF/GPS removal, and unlimited batch sizes."
        faqs={FAQ_ITEMS}
        toolId="image-optimizer"
        category="Data"
      />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Download, Lock, ScanLine, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { FileDropZone } from '../components/FileDropZone'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/scan-enhancer/content'
import { applyScanEnhancement, type ScanPreset } from '../features/scan-enhancer/enhance'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const PRESETS: Array<{ id: ScanPreset; label: string }> = [
  { id: 'document-bw', label: 'Document B&W' },
  { id: 'magic-color', label: 'Magic Color' },
  { id: 'high-contrast', label: 'High Contrast' },
  { id: 'original', label: 'Original' },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Document & Receipt Scan Enhancer (No Watermark)',
  description:
    'Clean up smartphone photos of documents, receipts, and IDs locally with shadow whitening, B&W scan mode, and watermark-free PDF/PNG export.',
  features: [
    'Document B&W and Magic Color scan presets',
    'Brightness, contrast, and sharpen controls',
    'Clean PNG and PDF export with zero watermarks',
    '100% client-side with zero uploads',
  ],
})

export function ScanEnhancer() {
  const toast = useToast()
  usePageMeta(PAGE_META.scanEnhancer)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [preset, setPreset] = useState<ScanPreset>('document-bw')
  const [brightness, setBrightness] = useState(0)
  const [contrast, setContrast] = useState(0)
  const [sharpen, setSharpen] = useState(true)

  function handleFile(file: File) {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setImgEl(img)
      setFileName(file.name)
      URL.revokeObjectURL(url)
      toast(`Loaded ${file.name}`)
    }
    img.src = url
  }

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return
    applyScanEnhancement(imgEl, canvasRef.current, { preset, brightness, contrast, sharpen })
  }, [imgEl, preset, brightness, contrast, sharpen])

  function downloadPng() {
    if (!canvasRef.current) return
    const link = document.createElement('a')
    link.download = `scan-${fileName?.replace(/\.[^.]+$/, '') || 'document'}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
    toast('Downloaded clean PNG scan')
  }

  async function downloadPdf() {
    if (!canvasRef.current) return
    const pngDataUrl = canvasRef.current.toDataURL('image/png')
    const res = await fetch(pngDataUrl)
    const pngBytes = await res.arrayBuffer()
    const pdfDoc = await PDFDocument.create()
    const pngImage = await pdfDoc.embedPng(pngBytes)
    const page = pdfDoc.addPage([pngImage.width, pngImage.height])
    page.drawImage(pngImage, { x: 0, y: 0, width: pngImage.width, height: pngImage.height })
    const pdfBytes = await pdfDoc.save()
    const copy = new Uint8Array(pdfBytes.byteLength)
    copy.set(pdfBytes)
    const blob = new Blob([copy], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scan-${fileName?.replace(/\.[^.]+$/, '') || 'document'}.pdf`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Downloaded clean PDF scan')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="scan-enhancer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="scan-enhancer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Document Scan Enhancer' }]} />

      <ToolHeader
        title="Document & Receipt"
        highlight="Scan Enhancer"
        description="Turn dim smartphone photos of receipts, IDs, and notes into crisp white-background scans and clean PDFs — zero CamScanner watermarks or uploads."
        badges={[
          { icon: ShieldCheck, label: 'Zero watermarks' },
          { icon: Lock, label: 'Processed locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Mode', value: PRESETS.find((p) => p.id === preset)?.label ?? 'Scan', icon: ScanLine },
            { label: 'Dimensions', value: imgEl ? `${imgEl.naturalWidth}×${imgEl.naturalHeight}` : 'Waiting', icon: SlidersHorizontal },
            { label: 'Privacy', value: '0 Uploads', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Enhancement Controls" icon={SlidersHorizontal}>
            <div className="space-y-4">
              <FileDropZone
                accept="image/*"
                fileName={fileName}
                onFile={handleFile}
                title="Drop a receipt, document, or note photo"
                hint="Processed 100% locally in Canvas"
              />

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

              <Switch checked={sharpen} onChange={setSharpen} label="Crisp text sharpen" />

              {imgEl && (
                <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button type="button" onClick={downloadPdf} className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900">
                    <Download className="size-3.5" /> Export Clean PDF
                  </button>
                  <button type="button" onClick={downloadPng} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Download className="size-3.5" /> Download PNG
                  </button>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Enhanced Preview" icon={ScanLine} className="lg:col-span-2">
            {imgEl ? (
              <div className="overflow-auto rounded-lg border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950">
                <canvas ref={canvasRef} className="mx-auto max-h-[540px] w-auto rounded shadow-sm" />
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
                Drop a document or receipt photo on the left to preview the enhanced scan.
              </div>
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to enhance scanned documents privately"
        howToIntro="Whiten shadows and export clean PDFs without CamScanner watermarks or cloud uploads."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Watermark-free exports and local browser processing."
        faqs={FAQ_ITEMS}
        toolId="scan-enhancer"
        category="Data"
      />
    </div>
  )
}

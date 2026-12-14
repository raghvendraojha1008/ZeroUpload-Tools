import { useEffect, useRef, useState } from 'react'
import { Download, Eraser, Lock, ShieldCheck, Trash2, Undo2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { FileDropZone } from '../components/FileDropZone'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/image-redactor/content'
import { renderRedactedCanvas, type RedactBox, type RedactStyle } from '../features/image-redactor/redact'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Screenshot & PII Redactor (Blur, Pixelate & Blackout)',
  description:
    'Blur, pixelate, or black out sensitive emails, API keys, faces, and personal data on screenshots locally in your browser.',
  features: [
    'Pixelate, Blur, and Solid Black redaction modes',
    'Permanent pixel overwrite + EXIF stripping',
    'Undo and clear controls',
    '100% client-side with zero uploads',
  ],
})

export function ImageRedactor() {
  const toast = useToast()
  usePageMeta(PAGE_META.imageRedactor)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [style, setStyle] = useState<RedactStyle>('pixelate')
  const [boxes, setBoxes] = useState<RedactBox[]>([])
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [draftBox, setDraftBox] = useState<RedactBox | null>(null)

  function handleFile(file: File) {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setImgEl(img)
      setFileName(file.name)
      setBoxes([])
      URL.revokeObjectURL(url)
      toast(`Loaded ${file.name}`)
    }
    img.src = url
  }

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return
    renderRedactedCanvas(imgEl, canvasRef.current, boxes, draftBox)
  }, [imgEl, boxes, draftBox])

  function getNormalizedPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    }
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragStart(getNormalizedPoint(e))
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragStart) return
    const cur = getNormalizedPoint(e)
    setDraftBox({
      id: 'draft',
      x: Math.min(dragStart.x, cur.x),
      y: Math.min(dragStart.y, cur.y),
      w: Math.abs(cur.x - dragStart.x),
      h: Math.abs(cur.y - dragStart.y),
      style,
    })
  }

  function onPointerUp() {
    if (draftBox && draftBox.w > 0.005 && draftBox.h > 0.005) {
      setBoxes((prev) => [...prev, { ...draftBox, id: String(Date.now()) }])
    }
    setDragStart(null)
    setDraftBox(null)
  }

  function downloadPng() {
    if (!canvasRef.current) return
    const a = document.createElement('a')
    a.download = `redacted-${fileName?.replace(/\.[^.]+$/, '') || 'image'}.png`
    a.href = canvasRef.current.toDataURL('image/png')
    a.click()
    toast('Downloaded redacted PNG (EXIF stripped)')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="image-redactor-app-schema" data={APP_SCHEMA} />
      <JsonLd id="image-redactor-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Screenshot & PII Redactor' }]} />

      <ToolHeader
        title="Screenshot & PII"
        highlight="Redactor"
        description="Drag to pixelate, blur, or black out sensitive emails, API keys, balances, and faces on any screenshot locally — never upload private images."
        badges={[
          { icon: ShieldCheck, label: 'Permanent pixel scrub' },
          { icon: Lock, label: '0 network uploads' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Redaction Mode', value: style, icon: Eraser },
            { label: 'Redacted Areas', value: String(boxes.length), icon: ShieldCheck, tone: boxes.length > 0 ? 'ok' : 'default' },
            { label: 'EXIF / GPS', value: 'Stripped', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Redaction Tools" icon={Eraser}>
            <div className="space-y-4">
              <FileDropZone
                accept="image/*"
                fileName={fileName}
                onFile={handleFile}
                title="Drop a screenshot or ID photo"
                hint="Click & drag on the preview to redact"
              />

              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Brush Style</span>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(['pixelate', 'blur', 'solid'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(s)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-xs font-medium capitalize transition',
                        style === s
                          ? 'border-indigo-500 bg-indigo-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Undo2 className="size-3.5" /> Undo
                </button>
                <button
                  type="button"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes([])}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
                >
                  <Trash2 className="size-3.5" /> Clear
                </button>
              </div>

              {imgEl && (
                <button
                  type="button"
                  onClick={downloadPng}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                >
                  <Download className="size-3.5" /> Download Redacted PNG
                </button>
              )}
            </div>
          </Panel>

          <Panel title="Interactive Redaction Canvas" icon={ShieldCheck} subtitle="Click & drag boxes over sensitive text" className="lg:col-span-2">
            {imgEl ? (
              <div className="overflow-auto rounded-lg border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950">
                <canvas
                  ref={canvasRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  className="mx-auto max-h-[540px] w-auto cursor-crosshair touch-none rounded shadow-sm"
                />
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
                Drop a screenshot on the left, then drag rectangles over sensitive areas.
              </div>
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to redact screenshots without uploading them"
        howToIntro="Permanently blur, pixelate, or black out sensitive details in your browser."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Irreversible pixel flattening and choosing the right redaction style."
        faqs={FAQ_ITEMS}
        toolId="image-redactor"
        category="Security"
      />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Download, Frame, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { FileDropZone } from '../components/FileDropZone'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/screenshot-beautifier/content'
import {
  GRADIENT_PRESETS,
  renderBeautifiedScreenshot,
} from '../features/screenshot-beautifier/beautify'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Screenshot Beautifier & Mockup Studio (No Watermark)',
  description:
    'Wrap raw screenshots in macOS window frames, gradient backgrounds, rounded corners, and drop shadows locally — zero watermarks.',
  features: [
    'Curated gradient presets and macOS window chrome',
    'Adjustable padding, corner radius, and drop shadow',
    'Full-resolution PNG & WebP export with zero watermarks',
    '100% client-side HTML5 Canvas rendering',
  ],
})

export function ScreenshotBeautifier() {
  const toast = useToast()
  usePageMeta(PAGE_META.screenshotBeautifier)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [gradientId, setGradientId] = useState('indigo')
  const [padding, setPadding] = useState(56)
  const [radius, setRadius] = useState(14)
  const [shadow, setShadow] = useState(true)
  const [windowChrome, setWindowChrome] = useState(true)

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
    renderBeautifiedScreenshot(imgEl, canvasRef.current, {
      gradientId,
      padding,
      radius,
      shadow,
      windowChrome,
    })
  }, [imgEl, gradientId, padding, radius, shadow, windowChrome])

  function download(format: 'image/png' | 'image/webp') {
    if (!canvasRef.current) return
    const ext = format === 'image/webp' ? 'webp' : 'png'
    const a = document.createElement('a')
    a.download = `mockup-${fileName?.replace(/\.[^.]+$/, '') || 'screenshot'}.${ext}`
    a.href = canvasRef.current.toDataURL(format, 0.94)
    a.click()
    toast(`Downloaded ${ext.toUpperCase()} mockup`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="beautifier-app-schema" data={APP_SCHEMA} />
      <JsonLd id="beautifier-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Screenshot Beautifier' }]} />

      <ToolHeader
        title="Screenshot Beautifier &"
        highlight="Mockup Studio"
        description="Wrap product screenshots in macOS window frames, gradient backgrounds, and soft shadows — export full-res PNG/WebP with zero watermarks."
        badges={[
          { icon: ShieldCheck, label: 'No Shots/Xnapper watermark' },
          { icon: Lock, label: 'Rendered locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Background', value: GRADIENT_PRESETS.find((g) => g.id === gradientId)?.label ?? 'Gradient', icon: Sparkles },
            { label: 'Frame', value: windowChrome ? 'macOS Window' : 'Clean Frame', icon: Frame },
            { label: 'Watermark', value: 'None (0%)', icon: ShieldCheck, tone: 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Frame & Gradient" icon={Frame}>
            <div className="space-y-4">
              <FileDropZone
                accept="image/*"
                fileName={fileName}
                onFile={handleFile}
                title="Drop a product screenshot"
                hint="PNG, JPEG, or WebP — stays in browser"
              />

              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Gradient Preset</span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {GRADIENT_PRESETS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGradientId(g.id)}
                      aria-label={g.label}
                      style={{ backgroundImage: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                      className={cn(
                        'size-8 rounded-lg border-2 transition',
                        gradientId === g.id ? 'border-slate-900 scale-110 dark:border-white' : 'border-transparent opacity-80 hover:opacity-100',
                      )}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Padding ({padding}px)
                </label>
                <input type="range" min={16} max={120} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="mt-1.5 h-1.5 w-full accent-indigo-500" />
              </div>

              <div>
                <label className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Corner Radius ({radius}px)
                </label>
                <input type="range" min={0} max={28} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-1.5 h-1.5 w-full accent-indigo-500" />
              </div>

              <div className="space-y-2.5">
                <Switch checked={windowChrome} onChange={setWindowChrome} label="macOS window header" />
                <Switch checked={shadow} onChange={setShadow} label="Drop shadow" />
              </div>

              {imgEl && (
                <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button type="button" onClick={() => download('image/png')} className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900">
                    <Download className="size-3.5" /> Download PNG
                  </button>
                  <button type="button" onClick={() => download('image/webp')} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Download className="size-3.5" /> Download WebP
                  </button>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Mockup Preview" icon={Sparkles} className="lg:col-span-2">
            {imgEl ? (
              <div className="overflow-auto rounded-lg border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950">
                <canvas ref={canvasRef} className="mx-auto max-h-[540px] w-auto rounded shadow-sm" />
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
                Drop a screenshot on the left to wrap it in a clean social-ready frame.
              </div>
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to beautify screenshots without watermarks"
        howToIntro="Create clean product mockups for Twitter/X, LinkedIn, and docs in seconds."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Resolution and watermark-free exports."
        faqs={FAQ_ITEMS}
        toolId="screenshot-beautifier"
        category="Dev"
      />
    </div>
  )
}

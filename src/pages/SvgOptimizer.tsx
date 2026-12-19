import { useMemo, useState } from 'react'
import { AlertCircle, Download, FileImage, Lock, Minimize2, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/svg-optimizer/content'
import {
  DEFAULT_SVG_OPTIONS,
  buildIcoFromPngs,
  optimizeSvg,
  type SvgOptimizeOptions,
} from '../features/svg-optimizer/optimize'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Exported from Design Tool -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 64 64" width="64" height="64">
  <metadata>Created for CleanDevTools</metadata>
  <g id="Layer_1" data-name="Layer 1">
    <rect x="4.0000" y="4.0000" width="56.0000" height="56.0000" rx="14.0000" fill="#10b981" />
    <path d="M22.0000 32.5000 L29.0000 39.5000 L43.0000 24.5000" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
  </g>
  <g></g>
</svg>`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SVG Optimizer & Favicon Pack Generator',
  description:
    'Minify SVGs locally by stripping XML metadata and rounding path coordinates, and export PNG + favicon.ico icon packs in your browser.',
  features: [
    'Strips XML prolog, comments, metadata, and editor attributes',
    'Configurable path coordinate decimal rounding (0-4)',
    'Generates 16x16, 32x32, 180x180, 192x192 PNGs and favicon.ico locally',
  ],
})

async function renderSvgToPngBytes(svgText: string, size: number): Promise<Uint8Array> {
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Failed to render SVG onto canvas'))
      el.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    ctx.clearRect(0, 0, size, size)
    ctx.drawImage(img, 0, 0, size, size)
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png')
    })
    return new Uint8Array(await pngBlob.arrayBuffer())
  } finally {
    URL.revokeObjectURL(url)
  }
}

function triggerDownload(bytes: BlobPart, filename: string, mime: string) {
  const blob = new Blob([bytes], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function SvgOptimizer() {
  usePageMeta(PAGE_META.svgOptimizer)

  const [input, setInput] = useState(SAMPLE_SVG)
  const [options, setOptions] = useState<SvgOptimizeOptions>(DEFAULT_SVG_OPTIONS)
  const [faviconBusy, setFaviconBusy] = useState(false)
  const [faviconError, setFaviconError] = useState<string | null>(null)

  const { result, error } = useMemo(() => {
    try {
      return { result: optimizeSvg(input, options), error: null }
    } catch (err: unknown) {
      return {
        result: { optimized: '', originalBytes: 0, optimizedBytes: 0, savingsBytes: 0, savingsPct: 0, viewBox: null },
        error: err instanceof Error ? err.message : 'Invalid SVG input',
      }
    }
  }, [input, options])

  const previewDataUri = useMemo(() => {
    if (!result.optimized) return ''
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.optimized)}`
  }, [result.optimized])

  const handleDownloadIco = async () => {
    if (!result.optimized) return
    setFaviconBusy(true)
    setFaviconError(null)
    try {
      const [p16, p32, p48] = await Promise.all([
        renderSvgToPngBytes(result.optimized, 16),
        renderSvgToPngBytes(result.optimized, 32),
        renderSvgToPngBytes(result.optimized, 48),
      ])
      const ico = buildIcoFromPngs([
        { size: 16, pngBytes: p16 },
        { size: 32, pngBytes: p32 },
        { size: 48, pngBytes: p48 },
      ])
      triggerDownload(ico.buffer as ArrayBuffer, 'favicon.ico', 'image/x-icon')
    } catch (err: unknown) {
      setFaviconError(err instanceof Error ? err.message : 'Failed to build favicon.ico')
    } finally {
      setFaviconBusy(false)
    }
  }

  const handleDownloadPng = async (size: number, filename: string) => {
    if (!result.optimized) return
    setFaviconBusy(true)
    setFaviconError(null)
    try {
      const bytes = await renderSvgToPngBytes(result.optimized, size)
      triggerDownload(bytes.buffer as ArrayBuffer, filename, 'image/png')
    } catch (err: unknown) {
      setFaviconError(err instanceof Error ? err.message : `Failed to render ${size}x${size} PNG`)
    } finally {
      setFaviconBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="svg-optimizer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="svg-optimizer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SVG Optimizer & Favicon' }]} />

      <ToolHeader
        title="SVG Optimizer &"
        highlight="Favicon Generator"
        description="Minify SVG files by stripping XML metadata, comments, and excess decimals, then export favicon.ico and Apple/PWA PNG icons locally in your browser."
        badges={[
          { icon: Minimize2, label: 'Pure browser minifier' },
          { icon: Lock, label: 'Zero uploads' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Original Size', value: `${result.originalBytes} B`, icon: FileImage },
            { label: 'Minified Size', value: `${result.optimizedBytes} B`, icon: Sparkles, tone: 'ok' },
            {
              label: 'Saved',
              value: `${result.savingsPct}% (-${result.savingsBytes} B)`,
              icon: Minimize2,
              tone: result.savingsPct > 0 ? 'ok' : 'default',
            },
          ]}
        />

        <Panel title="Optimization Controls" subtitle="Configure cleanup passes and coordinate precision">
          <div className="flex flex-wrap items-center gap-5">
            <Switch
              checked={options.stripComments}
              onChange={(v) => setOptions((o) => ({ ...o, stripComments: v }))}
              label="Strip comments"
            />
            <Switch
              checked={options.stripMetadata}
              onChange={(v) => setOptions((o) => ({ ...o, stripMetadata: v }))}
              label="Strip metadata"
            />
            <Switch
              checked={options.stripEditorAttrs}
              onChange={(v) => setOptions((o) => ({ ...o, stripEditorAttrs: v }))}
              label="Strip editor attrs"
            />
            <Switch
              checked={options.collapseWhitespace}
              onChange={(v) => setOptions((o) => ({ ...o, collapseWhitespace: v }))}
              label="Collapse whitespace"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              Decimals:
              <select
                value={options.roundDecimals}
                onChange={(e) => setOptions((o) => ({ ...o, roundDecimals: Number(e.target.value) }))}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={2}>2 (recommended)</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </label>
          </div>
        </Panel>

        {(error || faviconError) && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error ?? faviconError}</span>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Raw SVG Input" subtitle="Paste SVG markup or upload an .svg file">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={13}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          <Panel
            title="Minified SVG Output"
            subtitle={result.viewBox ? `viewBox="${result.viewBox}"` : 'Ready to embed'}
            action={
              <div className="flex items-center gap-2">
                <CopyButton value={result.optimized} label="Copy SVG" />
                <button
                  type="button"
                  disabled={!result.optimized}
                  onClick={() => triggerDownload(result.optimized, 'optimized.svg', 'image/svg+xml')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  .svg
                </button>
              </div>
            }
          >
            <textarea
              readOnly
              value={result.optimized}
              rows={13}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
        </div>

        <Panel title="Live Preview & Local Favicon Pack" subtitle="Render PNG icons and multi-size favicon.ico directly on Canvas">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {previewDataUri && (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
                  <img src={previewDataUri} alt="Optimized SVG preview" className="max-h-full max-w-full" />
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <p className="font-medium text-slate-800 dark:text-slate-200">Instant Favicon Exports</p>
                <p>Includes 16×16, 32×32, and 48×48 inside favicon.ico plus Apple/PWA PNGs.</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!result.optimized || faviconBusy}
                onClick={handleDownloadIco}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download favicon.ico
              </button>
              {[
                { size: 32, file: 'favicon-32x32.png' },
                { size: 180, file: 'apple-touch-icon.png' },
                { size: 192, file: 'icon-192.png' },
              ].map((preset) => (
                <button
                  key={preset.file}
                  type="button"
                  disabled={!result.optimized || faviconBusy}
                  onClick={() => handleDownloadPng(preset.size, preset.file)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  {preset.size}×{preset.size} PNG
                </button>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <ToolGuide
        toolId="svg-optimizer"
        category="Dev"
        howToTitle="How to optimize an SVG and export favicons"
        howToIntro="Shrink vector icons and generate browser/mobile favicons without uploading assets."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about SVG coordinate rounding and favicon.ico generation."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

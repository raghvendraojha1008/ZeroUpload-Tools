import { useMemo, useState } from 'react'
import { Download, Layers, Lock, Sparkles, Trash2, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/svg-sprite-bundler/content'
import {
  compileSvgSpriteBundle,
  sanitizeIconId,
  type SvgSourceIcon,
} from '../features/svg-sprite-bundler/sprite'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_ICONS: SvgSourceIcon[] = [
  {
    id: 'spark-badge',
    useCurrentColor: false,
    rawSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><circle cx="12" cy="12" r="10" fill="url(#grad)"/></svg>`,
  },
  {
    id: 'arrow-right',
    useCurrentColor: true,
    rawSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#111827" stroke-width="2"><defs><clipPath id="grad"><rect width="24" height="24"/></clipPath></defs><path clip-path="url(#grad)" d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SVG Icon Sprite Sheet & TypeScript Component Bundler',
  description:
    'Combine multiple SVGs into a collision-free symbol sprite locally with per-icon currentColor control, icons.d.ts union types, and a React <Icon /> wrapper.',
  features: [
    'Automatically namespaces internal linearGradient and clipPath IDs per symbol',
    'Per-icon Keep Colors vs currentColor toggle',
    'Exports sprite.svg, icons.d.ts, and React TSX component wrapper',
  ],
})

export function SvgSpriteBundler() {
  usePageMeta(PAGE_META.svgSpriteBundler)

  const [icons, setIcons] = useState<SvgSourceIcon[]>([])
  const [symbolPrefix, setSymbolPrefix] = useState('icon')
  const [pasteName, setPasteName] = useState('')
  const [pasteSvg, setPasteSvg] = useState('')

  const hasIcons = icons.length > 0

  const compiled = useMemo(
    () => (hasIcons ? compileSvgSpriteBundle(icons, symbolPrefix) : null),
    [hasIcons, icons, symbolPrefix],
  )

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const loaded: SvgSourceIcon[] = []
    for (const f of Array.from(fileList)) {
      const text = await f.text()
      loaded.push({
        id: sanitizeIconId(f.name),
        rawSvg: text,
        useCurrentColor: true,
      })
    }
    setIcons((prev) => [...prev, ...loaded])
  }

  const handleAddPasted = () => {
    if (!pasteSvg.trim()) return
    setIcons((prev) => [
      ...prev,
      {
        id: sanitizeIconId(pasteName || `custom-${prev.length + 1}`),
        rawSvg: pasteSvg.trim(),
        useCurrentColor: true,
      },
    ])
    setPasteName('')
    setPasteSvg('')
  }

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="svg-sprite-app-schema" data={APP_SCHEMA} />
      <JsonLd id="svg-sprite-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SVG Sprite & TS Bundler' }]} />

      <ToolHeader
        title="SVG Icon Sprite"
        highlight="& TypeScript Bundler"
        description="Merge multiple .svg icons into a collision-proof <symbol> sprite with per-icon color toggles, auto-namespaced gradient/clip IDs, icons.d.ts union types, and a React <Icon /> component."
        badges={[
          { icon: Layers, label: 'Zero ID collisions' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Drop or paste 1+ SVG icons', active: !hasIcons, done: hasIcons },
            { label: '2. Toggle currentColor & prefix', active: hasIcons, done: hasIcons },
            { label: '3. Export sprite.svg + TS wrapper', active: Boolean(compiled), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Drop Multiple .svg Files or Paste Markup"
          icon={Upload}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setIcons(SAMPLE_ICONS)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Conflicting-ID Sample
              </button>
              {hasIcons ? (
                <button
                  type="button"
                  onClick={() => setIcons([])}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-6 text-center transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-950/50">
              <Upload className="mb-2 h-5 w-5 text-emerald-600" />
              <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Select multiple `.svg` files from disk
              </span>
              <input
                type="file"
                multiple
                accept=".svg,image/svg+xml"
                onChange={(e) => void handleFilesUpload(e.target.files)}
                className="sr-only"
              />
            </label>

            <div className="grid gap-2 sm:grid-cols-12">
              <input
                value={pasteName}
                onChange={(e) => setPasteName(e.target.value)}
                placeholder="Icon name (e.g. bolt)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={pasteSvg}
                onChange={(e) => setPasteSvg(e.target.value)}
                placeholder="Or paste raw <svg>...</svg> markup..."
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs sm:col-span-7 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                disabled={!pasteSvg.trim()}
                onClick={handleAddPasted}
                className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40 sm:col-span-2 dark:bg-white dark:text-slate-900"
              >
                + Add Icon
              </button>
            </div>
          </div>
        </Panel>

        {compiled ? (
          <>
            <StatStrip
              items={[
                { label: 'Icons Bundled', value: String(compiled.symbolIds.length) },
                { label: 'IDs Safely Namespaced', value: String(compiled.rewrittenIdCount), tone: 'ok' },
                { label: 'Sprite Byte Size', value: `${compiled.spriteSvg.length} B` },
                { label: 'TypeScript Target', value: 'icons.d.ts + TSX' },
              ]}
            />

            <Panel
              title="Step 2 · Per-Icon Color Mode & Prefix"
              action={
                <label className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">Prefix:</span>
                  <input
                    value={symbolPrefix}
                    onChange={(e) => setSymbolPrefix(e.target.value)}
                    className="w-24 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              }
            >
              <div className="space-y-2">
                {icons.map((ic, idx) => (
                  <div
                    key={`${ic.id}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      #{compiled.symbolIds[idx]}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setIcons((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, useCurrentColor: !item.useCurrentColor } : item,
                            ),
                          )
                        }
                        className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                          ic.useCurrentColor
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {ic.useCurrentColor ? 'Mode: currentColor' : 'Mode: Keep Colors'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${ic.id}`}
                        onClick={() => setIcons((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="grid gap-4 lg:grid-cols-2">
              <Panel
                title="Step 3 · sprite.svg Output"
                action={<CopyButton value={compiled.spriteSvg} label="Copy sprite.svg" />}
              >
                <pre className="max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                  {compiled.spriteSvg}
                </pre>
                <button
                  type="button"
                  onClick={() => downloadFile(compiled.spriteSvg, 'sprite.svg', 'image/svg+xml')}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  <Download className="h-4 w-4" />
                  Download sprite.svg
                </button>
              </Panel>

              <Panel
                title="Step 3 · icons.d.ts & React <Icon /> Wrapper"
                action={<CopyButton value={compiled.dtsTypes + '\n' + compiled.reactComponent} label="Copy TS + TSX" />}
              >
                <pre className="max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                  {compiled.dtsTypes + '\n' + compiled.reactComponent}
                </pre>
                <button
                  type="button"
                  onClick={() => downloadFile(compiled.dtsTypes, 'icons.d.ts', 'text/plain')}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <Download className="h-4 w-4" />
                  Download icons.d.ts
                </button>
              </Panel>
            </div>

            <PipelineBar
              targets={[
                { label: 'Optimize Single SVG Coordinates', to: '/tools/svg-optimizer', payload: icons[0]?.rawSvg ?? '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Bundle SVG Icons Without Gradient ID Collisions"
        howToIntro="Scope internal SVG IDs automatically and ship type-safe sprite sheets without Node scripts."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="SVG Sprite Bundler Questions"
        faqIntro="Why ID namespacing and selective currentColor keep multi-tone sprites crisp."
        faqs={FAQ_ITEMS}
        toolId="svg-sprite-bundler"
        category="Dev"
      />
    </div>
  )
}

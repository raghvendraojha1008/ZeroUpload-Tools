import { useMemo, useState } from 'react'
import { LayoutGrid, Lock, Palette, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/tailwind-oklch-generator/content'
import {
  buildBentoGridExports,
  formatTailwindV4Theme,
  generateOklchScale,
  type BentoCell,
} from '../features/tailwind-oklch-generator/designTokens'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_BENTO: BentoCell[] = [
  { id: 'b1', label: 'Hero Metric Card', colSpan: 2, rowSpan: 2 },
  { id: 'b2', label: 'Active Status', colSpan: 2, rowSpan: 1 },
  { id: 'b3', label: 'Latency', colSpan: 1, rowSpan: 1 },
  { id: 'b4', label: 'Deployments', colSpan: 1, rowSpan: 1 },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Tailwind v4 @theme OKLCH & Bento Grid Studio',
  description:
    'Generate perceptual Tailwind v4 @theme OKLCH 50-950 shade scales and responsive Bento CSS Grid layouts cleanly in your browser.',
  features: [
    'CSS-first Tailwind v4 @theme output with native oklch() + sRGB hex fallbacks',
    'Visual Bento Grid span composer emitting Tailwind and CSS Grid templates',
    'Direct handoff into WCAG 2.2 Palette Contrast Matrix',
  ],
})

export function TailwindOklchGenerator() {
  usePageMeta(PAGE_META.tailwindOklchGenerator)

  const [tab, setTab] = useState<'oklch' | 'bento'>('oklch')
  const [tokenName, setTokenName] = useState('')
  const [baseHex, setBaseHex] = useState('')
  const [chromaBoost, setChromaBoost] = useState(1)

  const [bentoCols, setBentoCols] = useState(4)
  const [bentoGapPx, setBentoGapPx] = useState(16)
  const [cells, setCells] = useState<BentoCell[]>([])

  const validHex = /^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(baseHex.trim())
  const hasOklch = Boolean(validHex && (tokenName.trim() || baseHex.trim()))
  const hasBento = cells.length > 0
  const hasInput = tab === 'oklch' ? hasOklch : hasBento

  const normalizedHex = validHex
    ? baseHex.trim().startsWith('#')
      ? baseHex.trim()
      : `#${baseHex.trim()}`
    : '#10b981'

  const steps = useMemo(
    () => (hasOklch ? generateOklchScale(normalizedHex, chromaBoost) : []),
    [hasOklch, normalizedHex, chromaBoost],
  )
  const themeCss = useMemo(
    () => (hasOklch ? formatTailwindV4Theme(tokenName || 'brand', steps) : ''),
    [hasOklch, tokenName, steps],
  )
  const p3Count = steps.filter((s) => !s.inSrgbGamut).length

  const bentoExports = useMemo(
    () => (hasBento ? buildBentoGridExports(cells, bentoCols, bentoGapPx) : null),
    [hasBento, cells, bentoCols, bentoGapPx],
  )

  const loadSample = () => {
    if (tab === 'bento') {
      setCells(SAMPLE_BENTO)
    } else {
      setTokenName('brand')
      setBaseHex('#10b981')
      setChromaBoost(1)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="tw-oklch-app-schema" data={APP_SCHEMA} />
      <JsonLd id="tw-oklch-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Tailwind v4 OKLCH & Bento' }]} />

      <ToolHeader
        title="Tailwind v4 @theme"
        highlight="OKLCH & Bento Grid Studio"
        description="Generate perceptual 50–950 OKLCH shade ramps in Tailwind CSS v4 @theme syntax or visually assemble responsive Bento Grids with zero boilerplate."
        badges={[
          { icon: Palette, label: 'OKLCH 50–950 @theme' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            {
              label: tab === 'oklch' ? '1. Pick brand HEX & token name' : '1. Add Bento grid cards',
              active: !hasInput,
              done: hasInput,
            },
            {
              label: tab === 'oklch' ? '2. Inspect shades & P3 alerts' : '2. Tune col-span & row-span',
              active: hasInput,
              done: hasInput,
            },
            { label: '3. Copy @theme or Bento code', active: hasInput, done: false },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('oklch')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'oklch'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            OKLCH @theme Color Scale
          </button>
          <button
            type="button"
            onClick={() => setTab('bento')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'bento'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Visual Bento CSS Grid
          </button>
        </div>

        {tab === 'oklch' ? (
          <>
            <Panel
              title="Step 1 · Brand Seed Color & Scale Name"
              icon={Palette}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={loadSample}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Brand Sample
                  </button>
                  {hasOklch ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTokenName('')
                        setBaseHex('')
                      }}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Token Prefix (e.g. brand, accent)
                  </span>
                  <input
                    value={tokenName}
                    onChange={(e) => setTokenName(e.target.value)}
                    placeholder="brand"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Seed HEX Color *
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizedHex}
                      onChange={(e) => setBaseHex(e.target.value)}
                      className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                    />
                    <input
                      value={baseHex}
                      onChange={(e) => setBaseHex(e.target.value)}
                      placeholder="#10b981"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Chroma Richness ({chromaBoost.toFixed(2)}×)
                  </span>
                  <input
                    type="range"
                    min={0.2}
                    max={1.5}
                    step={0.05}
                    value={chromaBoost}
                    onChange={(e) => setChromaBoost(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>
              </div>
            </Panel>

            {hasOklch ? (
              <>
                <StatStrip
                  items={[
                    { label: 'Tailwind Steps', value: '11 (50–950)' },
                    { label: 'Hue Angle', value: `${steps[5]?.h.toFixed(1)}°` },
                    { label: 'Wide-Gamut P3 Shades', value: String(p3Count) },
                    { label: 'Output Syntax', value: '@theme CSS' },
                  ]}
                />

                <Panel title="Step 2 · Perceptual 50–950 Ramp">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-6 lg:grid-cols-11">
                    {steps.map((s) => (
                      <div key={s.shade} className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                        <div className="h-14 w-full" style={{ backgroundColor: s.hexFallback }} />
                        <div className="p-2 text-[10px]">
                          <div className="font-bold text-slate-900 dark:text-white">{s.shade}</div>
                          <div className="font-mono text-slate-500">{s.hexFallback}</div>
                          {!s.inSrgbGamut ? (
                            <span className="mt-0.5 inline-block rounded bg-amber-100 px-1 text-[9px] font-semibold text-amber-800">
                              P3
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>

                <Panel
                  title="Step 3 · Copy Tailwind CSS v4 @theme Block"
                  action={<CopyButton value={themeCss} label="Copy @theme CSS" />}
                >
                  <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                    {themeCss}
                  </pre>
                </Panel>

                <PipelineBar
                  targets={[
                    { label: 'Check WCAG Contrast Matrix', to: '/tools/wcag-palette-fixer', payload: '' },
                  ]}
                />
              </>
            ) : null}
          </>
        ) : (
          <>
            <Panel
              title="Step 1 · Bento Box Cards & Grid Columns"
              icon={LayoutGrid}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={loadSample}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Bento Sample
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCells((prev) => [
                        ...prev,
                        { id: `c-${Date.now()}`, label: `Tile ${prev.length + 1}`, colSpan: 1, rowSpan: 1 },
                      ])
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Card
                  </button>
                  {hasBento ? (
                    <button
                      type="button"
                      onClick={() => setCells([])}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Desktop Columns ({bentoCols})
                  </span>
                  <input
                    type="range"
                    min={2}
                    max={6}
                    value={bentoCols}
                    onChange={(e) => setBentoCols(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Grid Gap ({bentoGapPx}px)
                  </span>
                  <input
                    type="range"
                    min={8}
                    max={32}
                    step={4}
                    value={bentoGapPx}
                    onChange={(e) => setBentoGapPx(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>
              </div>

              {cells.length > 0 ? (
                <div className="space-y-2">
                  {cells.map((cell, idx) => (
                    <div
                      key={cell.id}
                      className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <input
                        value={cell.label}
                        onChange={(e) =>
                          setCells((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, label: e.target.value } : c)),
                          )
                        }
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-5 dark:border-slate-700 dark:bg-slate-900"
                      />
                      <select
                        value={cell.colSpan}
                        onChange={(e) =>
                          setCells((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, colSpan: Number(e.target.value) } : c)),
                          )
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            col-span-{n}
                          </option>
                        ))}
                      </select>
                      <select
                        value={cell.rowSpan}
                        onChange={(e) =>
                          setCells((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, rowSpan: Number(e.target.value) } : c)),
                          )
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {[1, 2, 3].map((n) => (
                          <option key={n} value={n}>
                            row-span-{n}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label="Remove card"
                        onClick={() => setCells((prev) => prev.filter((_, i) => i !== idx))}
                        className="flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-rose-600 sm:col-span-1 dark:border-slate-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </Panel>

            {bentoExports ? (
              <>
                <Panel title="Step 2 · Live Bento Preview">
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${bentoCols}, minmax(0, 1fr))`,
                      gap: `${bentoGapPx}px`,
                    }}
                  >
                    {cells.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          gridColumn: `span ${Math.min(bentoCols, c.colSpan)} / span ${Math.min(bentoCols, c.colSpan)}`,
                          gridRow: `span ${c.rowSpan} / span ${c.rowSpan}`,
                        }}
                        className="flex min-h-[76px] items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center text-xs font-semibold text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                      >
                        {c.label}
                      </div>
                    ))}
                  </div>
                </Panel>

                <Panel
                  title="Step 3 · Copy Tailwind HTML & Vanilla CSS Grid"
                  action={<CopyButton value={bentoExports.tailwindHtml} label="Copy Tailwind HTML" />}
                >
                  <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    {bentoExports.tailwindHtml}
                  </pre>
                </Panel>
              </>
            ) : null}
          </>
        )}
      </div>

      <ToolGuide
        howToTitle="How to Generate Tailwind v4 OKLCH Tokens & Bento Layouts"
        howToIntro="Craft uniform OKLCH palettes and modern asymmetric Bento CSS Grid scaffolds offline."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Tailwind v4 & OKLCH Questions"
        faqIntro="Perceptual lightness math, P3 gamut flags, and CSS-first variables."
        faqs={FAQ_ITEMS}
        toolId="tailwind-oklch-generator"
        category="Dev"
      />
    </div>
  )
}

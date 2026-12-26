import { useMemo, useState } from 'react'
import { CheckCircle2, Eye, Lock, Palette, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/wcag-palette-fixer/content'
import {
  autoFixContrast,
  evaluateContrast,
  exportTokensAsCss,
  normalizeHex,
  parseColorListInput,
  simulateCvdHex,
  type PaletteToken,
} from '../features/wcag-palette-fixer/palette'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_TOKENS: PaletteToken[] = [
  { id: 't1', name: 'surface', hex: '#ffffff' },
  { id: 't2', name: 'ink', hex: '#0f172a' },
  { id: 't3', name: 'muted', hex: '#94a3b8' },
  { id: 't4', name: 'brand', hex: '#10b981' },
  { id: 't5', name: 'accent', hex: '#f97316' },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'WCAG 2.2 Color Palette Matrix & Auto-Fixer',
  description:
    'Evaluate N x N WCAG 2.2 contrast ratios and APCA scores simultaneously, simulate color blindness, and auto-fix failing brand colors cleanly using OKLCH math.',
  features: [
    'Simultaneous N x N contrast grid for AA, AAA, and APCA Lc',
    '1-click hue-preserving OKLCH lightness auto-fixer',
    'Protanopia, Deuteranopia, and Tritanopia simulation + CSS variable export',
  ],
})

export function WcagPaletteFixer() {
  usePageMeta(PAGE_META.wcagPaletteFixer)

  const [tokens, setTokens] = useState<PaletteToken[]>([])
  const [importText, setImportText] = useState('')
  const [targetRatio, setTargetRatio] = useState<4.5 | 7>(4.5)
  const [cvdMode, setCvdMode] = useState<'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'>('none')
  const [surfaceId, setSurfaceId] = useState<string>('')

  const hasTokens = tokens.length >= 2

  const surfaceToken = useMemo(
    () => tokens.find((t) => t.id === surfaceId) ?? tokens[0] ?? null,
    [tokens, surfaceId],
  )

  const matrixStats = useMemo(() => {
    if (!hasTokens) return { pairs: 0, aaPass: 0, aaaPass: 0, failing: 0 }
    let pairs = 0
    let aaPass = 0
    let aaaPass = 0
    let failing = 0
    for (let i = 0; i < tokens.length; i++) {
      for (let j = 0; j < tokens.length; j++) {
        if (i === j) continue
        pairs++
        const cell = evaluateContrast(tokens[i].hex, tokens[j].hex)
        if (cell.wcagRatio >= 7) aaaPass++
        if (cell.wcagRatio >= 4.5) aaPass++
        else failing++
      }
    }
    return { pairs, aaPass, aaaPass, failing }
  }, [hasTokens, tokens])

  const cssOutput = useMemo(() => (tokens.length > 0 ? exportTokensAsCss(tokens) : ''), [tokens])

  const handleImportText = () => {
    const parsed = parseColorListInput(importText)
    if (parsed.length > 0) {
      setTokens(parsed.slice(0, 12))
      setSurfaceId(parsed[0].id)
      setImportText('')
    }
  }

  const handleAutoFixPair = (fgId: string, bgHex: string) => {
    setTokens((prev) =>
      prev.map((tok) => (tok.id === fgId ? { ...tok, hex: autoFixContrast(tok.hex, bgHex, targetRatio) } : tok)),
    )
  }

  const handleAutoFixAllAgainstSurface = () => {
    if (!surfaceToken) return
    setTokens((prev) =>
      prev.map((tok) =>
        tok.id === surfaceToken.id
          ? tok
          : { ...tok, hex: autoFixContrast(tok.hex, surfaceToken.hex, targetRatio) },
      ),
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="wcag-matrix-app-schema" data={APP_SCHEMA} />
      <JsonLd id="wcag-matrix-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'WCAG 2.2 Palette Matrix' }]} />

      <ToolHeader
        title="WCAG 2.2 Palette"
        highlight="Matrix & Auto-Fixer"
        description="Check every color pair in your design system at once, preview color blindness, and auto-snap failing colors to exact AA (4.5:1) or AAA (7.0:1) contrast via hue-preserving OKLCH math."
        badges={[
          { icon: Palette, label: 'Hue-preserving OKLCH' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Add 2+ palette colors', active: !hasTokens, done: hasTokens },
            { label: '2. Inspect N×N matrix & click Auto-Fix', active: hasTokens, done: matrixStats.aaPass > 0 },
            { label: '3. Export CSS variables', active: hasTokens, done: false },
          ]}
        />

        <Panel
          title="Step 1 · Palette Tokens (or Paste CSS Variables)"
          icon={Palette}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setTokens(SAMPLE_TOKENS)
                  setSurfaceId(SAMPLE_TOKENS[0].id)
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Brand Sample
              </button>
              <button
                type="button"
                onClick={() =>
                  setTokens((prev) => [
                    ...prev,
                    { id: `tok-${Date.now()}`, name: `color-${prev.length + 1}`, hex: '#3b82f6' },
                  ])
                }
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Color
              </button>
              {tokens.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setTokens([])
                    setSurfaceId('')
                  }}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          {tokens.length > 0 ? (
            <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {tokens.map((tok) => (
                <div
                  key={tok.id}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <input
                    type="color"
                    value={tok.hex}
                    onChange={(e) =>
                      setTokens((prev) =>
                        prev.map((item) => (item.id === tok.id ? { ...item, hex: e.target.value } : item)),
                      )
                    }
                    className="h-8 w-9 shrink-0 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                  />
                  <input
                    value={tok.name}
                    onChange={(e) =>
                      setTokens((prev) =>
                        prev.map((item) => (item.id === tok.id ? { ...item, name: e.target.value } : item)),
                      )
                    }
                    className="w-24 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    value={tok.hex}
                    onChange={(e) => {
                      const norm = normalizeHex(e.target.value)
                      if (norm) {
                        setTokens((prev) =>
                          prev.map((item) => (item.id === tok.id ? { ...item, hex: norm } : item)),
                        )
                      }
                    }}
                    className="w-20 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${tok.name}`}
                    onClick={() => setTokens((prev) => prev.filter((item) => item.id !== tok.id))}
                    className="ml-auto rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <textarea
              rows={2}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Or paste lines like:&#10;--color-surface: #ffffff;  --color-brand: #10b981;  --color-muted: #94a3b8;"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="button"
              disabled={!importText.trim()}
              onClick={handleImportText}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-slate-900"
            >
              Parse Colors
            </button>
          </div>
        </Panel>

        {hasTokens ? (
          <>
            <StatStrip
              items={[
                { label: 'Pairs Evaluated', value: String(matrixStats.pairs) },
                { label: 'AA Passing (>=4.5)', value: String(matrixStats.aaPass), tone: 'ok', icon: CheckCircle2 },
                { label: 'AAA Passing (>=7.0)', value: String(matrixStats.aaaPass) },
                { label: 'Below AA', value: String(matrixStats.failing) },
              ]}
            />

            <Panel
              title="Step 2 · N × N WCAG 2.2 + APCA Contrast Matrix"
              icon={Eye}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={targetRatio}
                    onChange={(e) => setTargetRatio(Number(e.target.value) as 4.5 | 7)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={4.5}>Auto-Fix Target: AA (4.5:1)</option>
                    <option value={7}>Auto-Fix Target: AAA (7.0:1)</option>
                  </select>
                  <select
                    value={cvdMode}
                    onChange={(e) => setCvdMode(e.target.value as typeof cvdMode)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="none">Vision: Trichromatic</option>
                    <option value="protanopia">Sim: Protanopia (Red-Weak)</option>
                    <option value="deuteranopia">Sim: Deuteranopia (Green-Weak)</option>
                    <option value="tritanopia">Sim: Tritanopia (Blue-Weak)</option>
                  </select>
                  {surfaceToken ? (
                    <button
                      type="button"
                      onClick={handleAutoFixAllAgainstSurface}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Auto-Fix vs "{surfaceToken.name}"
                    </button>
                  ) : null}
                </div>
              }
            >
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span>Primary Surface Background:</span>
                {tokens.map((tok) => (
                  <button
                    key={tok.id}
                    type="button"
                    onClick={() => setSurfaceId(tok.id)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      surfaceToken?.id === tok.id
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {tok.name}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr>
                      <th className="border border-slate-200 bg-slate-50 p-2 text-left font-medium dark:border-slate-800 dark:bg-slate-950">
                        FG \ BG
                      </th>
                      {tokens.map((bg) => (
                        <th
                          key={bg.id}
                          className="border border-slate-200 bg-slate-50 p-2 text-center font-medium dark:border-slate-800 dark:bg-slate-950"
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-block h-3 w-3 rounded border border-slate-300"
                              style={{ backgroundColor: simulateCvdHex(bg.hex, cvdMode) }}
                            />
                            <span>{bg.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tokens.map((fg) => (
                      <tr key={fg.id}>
                        <th className="border border-slate-200 bg-slate-50 p-2 text-left font-medium dark:border-slate-800 dark:bg-slate-950">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-3 w-3 rounded border border-slate-300"
                              style={{ backgroundColor: simulateCvdHex(fg.hex, cvdMode) }}
                            />
                            <span>{fg.name}</span>
                          </div>
                        </th>
                        {tokens.map((bg) => {
                          if (fg.id === bg.id) {
                            return (
                              <td
                                key={bg.id}
                                className="border border-slate-200 bg-slate-100 p-2 text-center text-[11px] text-slate-400 dark:border-slate-800 dark:bg-slate-900"
                              >
                                —
                              </td>
                            )
                          }
                          const cell = evaluateContrast(fg.hex, bg.hex)
                          const needsFix = cell.wcagRatio < targetRatio
                          return (
                            <td
                              key={bg.id}
                              className="border border-slate-200 p-2 text-center align-middle dark:border-slate-800"
                            >
                              <div
                                className="mx-auto mb-1 inline-block rounded px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  color: simulateCvdHex(fg.hex, cvdMode),
                                  backgroundColor: simulateCvdHex(bg.hex, cvdMode),
                                }}
                              >
                                Aa {cell.wcagRatio.toFixed(1)}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {cell.level} · Lc {Math.round(Math.abs(cell.apcaLc))}
                              </div>
                              {needsFix ? (
                                <button
                                  type="button"
                                  onClick={() => handleAutoFixPair(fg.id, bg.hex)}
                                  className="mt-1 inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                >
                                  Fix {fg.name}
                                </button>
                              ) : null}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel
              title="Step 3 · Export Compliant CSS Custom Properties (HEX + OKLCH)"
              action={<CopyButton value={cssOutput} label="Copy CSS Variables" />}
            >
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                {cssOutput}
              </pre>
            </Panel>

            <PipelineBar
              targets={[{ label: 'Audit HTML with EAA Scanner', to: '/tools/accessibility-auditor', payload: '' }]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Fix Failing Brand Contrast Pairs Without Breaking Your Hue"
        howToIntro="Evaluate N × N contrast pairs across light/dark surfaces and snap failing colors perceptually using OKLCH lightness."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="WCAG Palette Matrix Questions"
        faqIntro="Understanding AA/AAA ratios, APCA Lc, and OKLCH auto-adjustments."
        faqs={FAQ_ITEMS}
        toolId="wcag-palette-fixer"
        category="Dev"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AlertCircle, ArrowLeftRight, Braces, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/json-to-toon/content'
import { computeToonStats, jsonToToon, toonToJson } from '../features/json-to-toon/toon'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_JSON = JSON.stringify(
  {
    project: 'CleanDevTools',
    model: 'gpt-4o',
    users: [
      { id: 1, name: 'Alice', role: 'admin', active: true },
      { id: 2, name: 'Bob', role: 'editor', active: true },
      { id: 3, name: 'Charlie', role: 'viewer', active: false },
    ],
  },
  null,
  2,
)

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'JSON to TOON Converter',
  description:
    'Convert JSON payloads to Token-Oriented Object Notation (TOON) and back in your browser to reduce LLM prompt token usage by 30-60%.',
  features: [
    'Bidirectional JSON to TOON and TOON to JSON conversion',
    'Automatic tabular CSV-style array compression',
    'Live byte and LLM token savings meter',
  ],
})

export function JsonToToon() {
  usePageMeta(PAGE_META.jsonToToon)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff

  const [mode, setMode] = useState<'json-to-toon' | 'toon-to-json'>('json-to-toon')
  const [input, setInput] = useState(() => handoff ?? '')

  const { output, error, stats } = useMemo(() => {
    if (!input.trim()) {
      return {
        output: '',
        error: null,
        stats: { jsonBytes: 0, toonBytes: 0, jsonTokens: 0, toonTokens: 0, byteSavingsPct: 0, tokenSavingsPct: 0 },
      }
    }
    try {
      if (mode === 'json-to-toon') {
        const parsed = JSON.parse(input)
        const toon = jsonToToon(parsed)
        return { output: toon, error: null, stats: computeToonStats(input, toon) }
      }
      const parsed = toonToJson(input)
      const json = JSON.stringify(parsed, null, 2)
      return { output: json, error: null, stats: computeToonStats(json, input) }
    } catch (err: unknown) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Conversion failed',
        stats: { jsonBytes: 0, toonBytes: 0, jsonTokens: 0, toonTokens: 0, byteSavingsPct: 0, tokenSavingsPct: 0 },
      }
    }
  }, [input, mode])

  const handleFlip = () => {
    const nextMode = mode === 'json-to-toon' ? 'toon-to-json' : 'json-to-toon'
    if (output && !error) setInput(output)
    setMode(nextMode)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="json-to-toon-app-schema" data={APP_SCHEMA} />
      <JsonLd id="json-to-toon-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'JSON to TOON' }]} />

      <ToolHeader
        title="JSON ↔ TOON"
        highlight="Token Saver"
        description="Convert JSON payloads into Token-Oriented Object Notation (TOON) to cut LLM prompt tokens by 30–60%, or decode TOON back into valid JSON locally."
        badges={[
          { icon: Sparkles, label: '30–60% fewer tokens' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Paste JSON or TOON', done: Boolean(input.trim()), active: !input.trim() },
              { label: 'Inspect Token Savings', active: Boolean(output) },
              { label: 'Copy or Switch Mode', active: Boolean(output) },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFlip}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-500" />
              {mode === 'json-to-toon' ? 'Mode: JSON → TOON (Switch)' : 'Mode: TOON → JSON (Switch)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('json-to-toon')
                setInput(SAMPLE_JSON)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Load Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {input.trim() && (
          <StatStrip
            items={[
              { label: 'JSON Tokens (est.)', value: String(stats.jsonTokens), icon: Braces },
              { label: 'TOON Tokens (est.)', value: String(stats.toonTokens), icon: Sparkles, tone: 'ok' },
              {
                label: 'Token Reduction',
                value: `${stats.tokenSavingsPct}% (${stats.byteSavingsPct}% bytes)`,
                icon: ShieldCheck,
                tone: stats.tokenSavingsPct > 0 ? 'ok' : 'default',
              },
            ]}
          />
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className={`grid gap-4 ${output ? 'lg:grid-cols-2' : ''}`}>
          <Panel
            title={mode === 'json-to-toon' ? 'Input JSON' : 'Input TOON'}
            subtitle="Paste data locally — never uploaded"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              placeholder={mode === 'json-to-toon' ? 'Paste JSON here...' : 'Paste TOON here...'}
            />
          </Panel>

          {output && (
          <Panel
            title={mode === 'json-to-toon' ? 'TOON Output' : 'JSON Output'}
            subtitle="Ready to paste into your LLM prompt or code"
            action={<CopyButton value={output} label="Copy Output" />}
          >
            <textarea
              readOnly
              value={output}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
          )}
        </div>

        <PipelineBar
          targets={[
            { label: 'LLM Token Counter', to: '/tools/llm-token-counter', payload: output },
            ...(mode === 'toon-to-json'
              ? [{ label: 'JSON to TypeScript', to: '/tools/json-to-typescript', payload: output }]
              : []),
          ]}
        />
      </div>

      <ToolGuide
        toolId="json-to-toon"
        category="Data"
        howToTitle="How to convert JSON to TOON"
        howToIntro="Shrink structured LLM context in three quick steps without any server upload."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about TOON syntax and LLM token savings."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Coins, Cpu, FileText, Lock, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/llm-token-counter/content'
import { LLM_MODELS, analyzeTokens, estimateModelCostUsd } from '../features/llm-token-counter/tokens'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_PROMPT = `You are a senior database architect. Review the following schema and return a concise migration checklist:

CREATE TABLE invoices (
  id UUID PRIMARY KEY,
  customer_id UUID NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency CHAR(3) DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW()
);`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Private LLM Token & Cost Counter',
  description:
    'Count prompt tokens and estimate API costs for GPT-4o, Claude 3.7 Sonnet, Gemini 2.5, and DeepSeek 100% locally in your browser.',
  features: [
    'Instant BPE-calibrated token estimation with zero WASM bloat',
    'Context window usage bars and per-1K request cost breakdown',
    'Zero network calls — prompts never leave your device',
  ],
})

export function LlmTokenCounter() {
  usePageMeta(PAGE_META.llmTokenCounter)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff
  const [text, setText] = useState(() => handoff ?? '')

  const analysis = useMemo(() => analyzeTokens(text), [text])

  const summaryText = useMemo(
    () =>
      `Tokens (est.): ${analysis.tokens}\nWords: ${analysis.words}\nCharacters: ${analysis.characters}\nChars/token: ${analysis.charsPerToken}`,
    [analysis],
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="llm-token-app-schema" data={APP_SCHEMA} />
      <JsonLd id="llm-token-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'LLM Token Counter' }]} />

      <ToolHeader
        title="Private LLM"
        highlight="Token & Cost Counter"
        description="Count prompt tokens and estimate API costs across GPT-4o, Claude 3.7, Gemini 2.5, and DeepSeek locally in your browser — zero prompt logging."
        badges={[
          { icon: Cpu, label: '6 major models' },
          { icon: Lock, label: 'Zero prompt logging' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Paste Prompt or Context', done: Boolean(text.trim()), active: !text.trim() },
            { label: 'Check Context Fill & Cost', active: Boolean(text.trim()) },
            { label: 'Shrink or Mask PII', active: Boolean(text.trim()) },
          ]}
        />

        {text.trim() && (
          <StatStrip
            items={[
              { label: 'Estimated Tokens', value: analysis.tokens.toLocaleString(), icon: Sparkles, tone: 'ok' },
              { label: 'Words / Lines', value: `${analysis.words} / ${analysis.lines}`, icon: FileText },
              {
                label: 'Chars per Token',
                value: analysis.charsPerToken ? `${analysis.charsPerToken}x` : '—',
                icon: Coins,
              },
            ]}
          />
        )}

        <div className={`grid gap-4 ${text.trim() ? 'lg:grid-cols-2' : ''}`}>
          <Panel
            title="Prompt / Context Input"
            subtitle="Runs locally — safe for proprietary prompts & JSON"
            action={
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setText(SAMPLE_PROMPT)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  Clear
                </button>
                <Link
                  to="/tools/json-to-toon"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Shrink JSON with TOON
                </Link>
              </div>
            }
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={16}
              spellCheck={false}
              placeholder="Paste your system prompt, code, or RAG context here..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          {text.trim() && (
          <Panel
            title="Model Context & Cost Estimate"
            subtitle="Input cost per request and per 1,000 requests"
            action={<CopyButton value={summaryText} label="Copy Summary" />}
          >
            <div className="space-y-3">
              {LLM_MODELS.map((model) => {
                const fillPct = Math.min(100, (analysis.tokens / model.contextWindow) * 100)
                const costOne = estimateModelCostUsd(analysis.tokens, model.inputPer1M)
                const cost1k = costOne * 1000
                return (
                  <div
                    key={model.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{model.name}</span>
                        <span className="ml-2 text-[11px] text-slate-500">
                          {model.provider} · {(model.contextWindow / 1000).toLocaleString()}k ctx
                        </span>
                      </div>
                      <div className="text-right font-mono text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          ${costOne < 0.0001 && costOne > 0 ? costOne.toFixed(6) : costOne.toFixed(4)}
                        </span>
                        <span className="ml-1.5 text-[11px] text-slate-500">(${cost1k.toFixed(2)} / 1k)</span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${Math.max(analysis.tokens > 0 ? 1 : 0, fillPct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>
          )}
        </div>

        <PipelineBar
          targets={[
            { label: 'JSON ↔ TOON Saver', to: '/tools/json-to-toon', payload: text },
            { label: 'Prompt PII Vault', to: '/tools/prompt-pii-vault', payload: text },
          ]}
        />
      </div>

      <ToolGuide
        toolId="llm-token-counter"
        category="Dev"
        howToTitle="How to count LLM tokens privately"
        howToIntro="Measure prompt length, context window fill, and API spend in seconds without sending text to a server."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about local BPE token estimation and API pricing."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

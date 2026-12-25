import { useMemo, useState } from 'react'
import { Award, CheckCircle2, Lock, Sparkles, TriangleAlert } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { analyzeResumeBullets } from '../features/resume-bullet-analyzer/bullets'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/resume-bullet-analyzer/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_BULLETS = `- Responsible for building frontend features for the dashboard team.
- Architected a React and TypeScript caching layer that cut API latency by 42% for 120k users.
- Worked on database migrations and helped with weekly sprint planning.`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Resume Bullet Impact & Action-Verb Scorer',
  description:
    'Score resume bullets for strong action verbs, measurable metrics (%, $), and weak passive phrasing locally with zero sign-up.',
  features: [
    'Detects weak passive phrases like "responsible for" and "worked on"',
    'Checks for measurable %, $, and scale metrics per bullet',
    'Direct handoff to ATS Resume Keyword Scanner',
  ],
})

export function ResumeBulletAnalyzer() {
  usePageMeta(PAGE_META.resumeBulletAnalyzer)

  const [input, setInput] = useState('')
  const hasInput = input.trim().length > 0

  const report = useMemo(
    () => (hasInput ? analyzeResumeBullets(input) : null),
    [hasInput, input],
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="resume-bullets-app-schema" data={APP_SCHEMA} />
      <JsonLd id="resume-bullets-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Resume Bullet Scorer' }]} />

      <ToolHeader
        title="Resume Bullet"
        highlight="Impact & Verb Scorer"
        description="Audit every resume bullet for strong action verbs, measurable outcomes (%, $), and weak passive phrasing locally — then pass your improved text straight to the ATS Keyword Scanner."
        badges={[
          { icon: Award, label: 'Metric & verb checks' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Paste Resume Bullets', done: hasInput, active: !hasInput },
              { label: 'Fix Weak Verbs & Metrics', active: hasInput },
              { label: 'Send to ATS Scanner', active: Boolean(report && report.avgScore >= 70) },
            ]}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_BULLETS)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {report && (
          <StatStrip
            items={[
              {
                label: 'Average Bullet Score',
                value: `${report.avgScore}/100`,
                icon: Sparkles,
                tone: report.avgScore >= 75 ? 'ok' : 'warn',
              },
              {
                label: 'Quantified Bullets',
                value: `${report.quantifiedCount} / ${report.bullets.length}`,
                icon: CheckCircle2,
                tone: report.quantifiedCount === report.bullets.length ? 'ok' : 'default',
              },
              {
                label: 'Weak Passive Bullets',
                value: String(report.weakCount),
                icon: TriangleAlert,
                tone: report.weakCount > 0 ? 'warn' : 'ok',
              },
            ]}
          />
        )}

        <Panel title="1. Paste Your Resume Bullets (Edit Live)" subtitle="One bullet per line — updates scores instantly">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="- Built a distributed cache reducing p95 latency by 38%..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
          />
        </Panel>

        {report && report.bullets.length > 0 && (
          <>
            <Panel title="2. Per-Bullet Feedback" subtitle="Aim for 75+ on every experience bullet">
              <div className="space-y-3">
                {report.bullets.map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{b.text}</p>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono font-semibold ${
                          b.score >= 75
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {b.score}/100
                      </span>
                    </div>
                    {b.suggestions.length > 0 && (
                      <ul className="mt-2 list-disc space-y-0.5 pl-4 text-slate-600 dark:text-slate-400">
                        {b.suggestions.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Check ATS Keywords', to: '/tools/ats-resume-matcher', payload: input },
              ]}
            />
          </>
        )}
      </div>

      <ToolGuide
        toolId="resume-bullet-analyzer"
        category="Text"
        howToTitle="How to strengthen resume bullets"
        howToIntro="Replace passive phrasing with strong action verbs and measurable results."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about bullet scoring and ATS optimization."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

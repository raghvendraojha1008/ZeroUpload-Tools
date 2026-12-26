import { useMemo, useState } from 'react'
import { AlertTriangle, Calculator, CheckCircle2, Clock, Lock, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/freelance-hourly-rate/content'
import {
  SAMPLE_RATE_INPUT,
  calculateTrueFreelanceRate,
  type RateCalcInput,
} from '../features/freelance-hourly-rate/rateCalc'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'True Freelance Hourly Rate & Retainer Calculator',
  description:
    'Calculate realistic freelance hourly rates, day rates, and monthly retainers accounting for non-billable time, unpaid PTO, taxes, and overhead.',
  features: [
    'Exposes naive Salary/2080 underpricing vs true billable-utilization rate',
    'Models effective tax reserve, PTO weeks, monthly tools/insurance, and risk buffer',
    'Instant 8h Day Rate, Retainer tiers, and flat Project Quote calculator',
  ],
})

export function FreelanceHourlyRate() {
  usePageMeta(PAGE_META.freelanceHourlyRate)

  const [currency, setCurrency] = useState('$')
  const [netTargetText, setNetTargetText] = useState('')
  const [taxPct, setTaxPct] = useState(25)
  const [monthlyOverhead, setMonthlyOverhead] = useState(500)
  const [ptoWeeks, setPtoWeeks] = useState(4)
  const [hoursPerWeek, setHoursPerWeek] = useState(40)
  const [utilizationPct, setUtilizationPct] = useState(60)
  const [bufferPct, setBufferPct] = useState(15)
  const [quoteHours, setQuoteHours] = useState(35)

  const desiredNetAnnual = Number(netTargetText)
  const hasInput = Number.isFinite(desiredNetAnnual) && desiredNetAnnual > 0

  const result = useMemo(() => {
    if (!hasInput) return null
    const input: RateCalcInput = {
      desiredNetAnnual,
      taxReservePct: taxPct,
      monthlyOverhead,
      ptoWeeks,
      hoursPerWeek,
      billableUtilizationPct: utilizationPct,
      contingencyBufferPct: bufferPct,
    }
    return calculateTrueFreelanceRate(input)
  }, [hasInput, desiredNetAnnual, taxPct, monthlyOverhead, ptoWeeks, hoursPerWeek, utilizationPct, bufferPct])

  const quoteSummary = useMemo(() => {
    if (!result) return ''
    const total = Math.round(result.recommendedHourlyRate * quoteHours)
    return `Project Estimate (${quoteHours} billable hrs @ ${currency}${Math.round(result.recommendedHourlyRate)}/hr): ${currency}${total.toLocaleString()}`
  }, [result, quoteHours, currency])

  const loadSample = () => {
    setCurrency('$')
    setNetTargetText(String(SAMPLE_RATE_INPUT.desiredNetAnnual))
    setTaxPct(SAMPLE_RATE_INPUT.taxReservePct)
    setMonthlyOverhead(SAMPLE_RATE_INPUT.monthlyOverhead)
    setPtoWeeks(SAMPLE_RATE_INPUT.ptoWeeks)
    setHoursPerWeek(SAMPLE_RATE_INPUT.hoursPerWeek)
    setUtilizationPct(SAMPLE_RATE_INPUT.billableUtilizationPct)
    setBufferPct(SAMPLE_RATE_INPUT.contingencyBufferPct)
  }

  const fmt = (n: number) => `${currency}${Math.round(n).toLocaleString()}`

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="freelance-rate-app-schema" data={APP_SCHEMA} />
      <JsonLd id="freelance-rate-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'True Freelance Hourly Rate' }]} />

      <ToolHeader
        title="True Freelance"
        highlight="Hourly Rate & Retainer Calculator"
        description="Stop dividing target salary by 2,080 hours. Factor in taxes, software/health overhead, unpaid PTO, and realistic billable utilization to find your sustainable hourly, day, and retainer quotes."
        badges={[
          { icon: Calculator, label: 'Utilization-adjusted' },
          { icon: Lock, label: '100% private' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Enter target take-home income', active: !hasInput, done: hasInput },
            { label: '2. Tune taxes, PTO & billable %', active: hasInput, done: hasInput },
            { label: '3. Quote hourly, day or retainer', active: Boolean(result), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Annual Income Goal, Overhead & Utilization"
          icon={Clock}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample Profile
              </button>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => setNetTargetText('')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Currency Symbol
              </span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="₹">INR (₹)</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Desired Annual Take-Home Net Income *
              </span>
              <input
                type="number"
                min="0"
                value={netTargetText}
                onChange={(e) => setNetTargetText(e.target.value)}
                placeholder="e.g. 90000 (or 1800000)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Monthly Business Overhead
              </span>
              <input
                type="number"
                min="0"
                value={monthlyOverhead}
                onChange={(e) => setMonthlyOverhead(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Effective Tax Reserve ({taxPct}%)
              </span>
              <input
                type="range"
                min={0}
                max={45}
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Billable Utilization ({utilizationPct}%)
              </span>
              <input
                type="range"
                min={30}
                max={90}
                value={utilizationPct}
                onChange={(e) => setUtilizationPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Unpaid PTO + Sick Weeks ({ptoWeeks}w)
              </span>
              <input
                type="range"
                min={0}
                max={12}
                value={ptoWeeks}
                onChange={(e) => setPtoWeeks(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Scope Contingency Buffer ({bufferPct}%)
              </span>
              <input
                type="range"
                min={0}
                max={35}
                value={bufferPct}
                onChange={(e) => setBufferPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
          </div>
        </Panel>

        {result ? (
          <>
            <StatStrip
              items={[
                {
                  label: 'Naive / 2080 Rate (Trap)',
                  value: `${fmt(result.naiveHourlyRate)}/hr`,
                  tone: 'warn',
                  icon: AlertTriangle,
                },
                { label: 'Min Viable Hourly', value: `${fmt(result.minViableHourlyRate)}/hr` },
                {
                  label: 'Recommended Rate',
                  value: `${fmt(result.recommendedHourlyRate)}/hr`,
                  tone: 'ok',
                  icon: CheckCircle2,
                },
                { label: '8-Hour Day Rate', value: `${fmt(result.dayRate8h)}/day` },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Step 2 · Annual Revenue & Billable Capacity Breakdown">
                  <dl className="space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <dt className="text-slate-500">Pre-Tax Income Needed for Target Net</dt>
                      <dd className="font-mono font-semibold">{fmt(result.grossIncomeNeeded)}</dd>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <dt className="text-slate-500">Annual Overhead ({fmt(monthlyOverhead)} × 12)</dt>
                      <dd className="font-mono font-semibold">{fmt(result.annualOverhead)}</dd>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <dt className="text-slate-500">Total Annual Revenue Needed</dt>
                      <dd className="font-mono font-semibold text-emerald-600">
                        {fmt(result.totalAnnualRevenueTarget)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">
                        Actual Billable Hours/Year ({result.workingWeeks}w × {hoursPerWeek}h × {utilizationPct}%)
                      </dt>
                      <dd className="font-mono font-semibold">{Math.round(result.annualBillableHours)} hrs</dd>
                    </div>
                  </dl>
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel
                  title="Step 3 · Monthly Retainers & Project Quote Estimator"
                  action={<CopyButton value={quoteSummary} label="Copy Quote" />}
                >
                  <div className="mb-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                      <div className="text-slate-500">Half-Time Retainer (40h/mo)</div>
                      <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white">
                        {fmt(result.retainer40hMonth)}/mo
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                      <div className="text-slate-500">Dedicated Retainer (80h/mo)</div>
                      <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white">
                        {fmt(result.retainer80hMonth)}/mo
                      </div>
                    </div>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Project Size Estimate ({quoteHours} billable hrs →{' '}
                      <strong>{fmt(result.recommendedHourlyRate * quoteHours)}</strong>)
                    </span>
                    <input
                      type="range"
                      min={5}
                      max={250}
                      step={5}
                      value={quoteHours}
                      onChange={(e) => setQuoteHours(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </label>
                </Panel>
              </div>
            </div>

            <PipelineBar
              targets={[
                { label: 'Draft SOW / Proposal', to: '/tools/sow-proposal-builder', payload: quoteSummary },
                { label: 'Check Stripe/PayPal Net Payout', to: '/tools/freelance-fee-calculator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Price Your Freelance Hours & Retainers Accurately"
        howToIntro="Replace guesswork and naive /2080 math with realistic billable utilization and overhead coverage."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Freelance Rate Questions"
        faqIntro="Why utilization rate and tax reserves transform hourly sustainability."
        faqs={FAQ_ITEMS}
        toolId="freelance-hourly-rate"
        category="Finance"
      />
    </div>
  )
}

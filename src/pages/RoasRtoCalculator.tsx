import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Lock, Sparkles, TrendingUp } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/roas-rto-calculator/content'
import {
  SAMPLE_ROAS_INPUT,
  calculateRoasAndRto,
  type RoasRtoInput,
} from '../features/roas-rto-calculator/roasMath'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'E-Commerce Break-Even ROAS & COD RTO Planner',
  description:
    'Calculate true platform break-even ROAS and max allowable CPA accounting for COD RTO failure rates, reverse shipping penalties, and ad-spend GST.',
  features: [
    'Models Prepaid vs COD share, COD RTO %, and reverse logistics fees',
    'Compares Platform-Reported ROAS vs Delivered Break-Even MER',
    'Generates 0% to 40% RTO sensitivity stress matrix',
  ],
})

export function RoasRtoCalculator() {
  usePageMeta(PAGE_META.roasRtoCalculator)

  const [currency, setCurrency] = useState('₹')
  const [priceText, setPriceText] = useState('')
  const [taxPct, setTaxPct] = useState(12)
  const [cogs, setCogs] = useState(400)
  const [packaging, setPackaging] = useState(30)
  const [forwardShipping, setForwardShipping] = useState(75)
  const [reversePenalty, setReversePenalty] = useState(65)
  const [codSharePct, setCodSharePct] = useState(65)
  const [codRtoPct, setCodRtoPct] = useState(22)
  const [prepaidRtoPct, setPrepaidRtoPct] = useState(3)
  const [customerReturnPct, setCustomerReturnPct] = useState(5)
  const [gatewayFeePct, setGatewayFeePct] = useState(2)
  const [adTaxPct, setAdTaxPct] = useState(18)
  const [claimItc, setClaimItc] = useState(true)

  const sellingPrice = Number(priceText)
  const hasInput = Number.isFinite(sellingPrice) && sellingPrice > 0

  const result = useMemo(() => {
    if (!hasInput) return null
    const input: RoasRtoInput = {
      sellingPrice,
      taxInclusiveInPricePct: taxPct,
      cogs,
      packaging,
      forwardShipping,
      reverseShippingPenalty: reversePenalty,
      codSharePct,
      codRtoPct,
      prepaidRtoPct,
      customerReturnPct,
      gatewayFeePct,
      adSpendTaxPct: adTaxPct,
      claimAdTaxItc: claimItc,
    }
    return calculateRoasAndRto(input)
  }, [
    hasInput,
    sellingPrice,
    taxPct,
    cogs,
    packaging,
    forwardShipping,
    reversePenalty,
    codSharePct,
    codRtoPct,
    prepaidRtoPct,
    customerReturnPct,
    gatewayFeePct,
    adTaxPct,
    claimItc,
  ])

  const loadSample = () => {
    setCurrency('₹')
    setPriceText(String(SAMPLE_ROAS_INPUT.sellingPrice))
    setTaxPct(SAMPLE_ROAS_INPUT.taxInclusiveInPricePct)
    setCogs(SAMPLE_ROAS_INPUT.cogs)
    setPackaging(SAMPLE_ROAS_INPUT.packaging)
    setForwardShipping(SAMPLE_ROAS_INPUT.forwardShipping)
    setReversePenalty(SAMPLE_ROAS_INPUT.reverseShippingPenalty)
    setCodSharePct(SAMPLE_ROAS_INPUT.codSharePct)
    setCodRtoPct(SAMPLE_ROAS_INPUT.codRtoPct)
    setPrepaidRtoPct(SAMPLE_ROAS_INPUT.prepaidRtoPct)
    setCustomerReturnPct(SAMPLE_ROAS_INPUT.customerReturnPct)
    setGatewayFeePct(SAMPLE_ROAS_INPUT.gatewayFeePct)
    setAdTaxPct(SAMPLE_ROAS_INPUT.adSpendTaxPct)
    setClaimItc(SAMPLE_ROAS_INPUT.claimAdTaxItc)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="roas-rto-app-schema" data={APP_SCHEMA} />
      <JsonLd id="roas-rto-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Break-Even ROAS & RTO Planner' }]} />

      <ToolHeader
        title="E-Commerce Break-Even"
        highlight="ROAS & RTO Planner"
        description="Compute true Meta & Google Ads break-even ROAS after COD Return-to-Origin losses, reverse courier fees, payment MDR, and ad-spend GST."
        badges={[
          { icon: TrendingUp, label: 'COD RTO stress table' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Enter SKU price & landed costs', active: !hasInput, done: hasInput },
            { label: '2. Tune COD share & RTO decay', active: hasInput, done: Boolean(result) },
            { label: '3. Check Platform ROAS & sensitivity', active: Boolean(result), done: false },
          ]}
        />

        <Panel
          title="Step 1 · SKU Economics, Freight & COD / RTO Parameters"
          icon={TrendingUp}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample D2C SKU
              </button>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => setPriceText('')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Currency
              </span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="₹">INR (₹)</option>
                <option value="$">USD ($)</option>
                <option value="£">GBP (£)</option>
                <option value="€">EUR (€)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Selling Price (MRP) *
              </span>
              <input
                type="number"
                min="0"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="e.g. 1499"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                COGS (Unit Cost)
              </span>
              <input
                type="number"
                min="0"
                value={cogs}
                onChange={(e) => setCogs(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Packaging + Forward Freight
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  value={packaging}
                  onChange={(e) => setPackaging(Number(e.target.value) || 0)}
                  placeholder="Pack"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min="0"
                  value={forwardShipping}
                  onChange={(e) => setForwardShipping(Number(e.target.value) || 0)}
                  placeholder="Fwd"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Reverse RTO Freight Penalty
              </span>
              <input
                type="number"
                min="0"
                value={reversePenalty}
                onChange={(e) => setReversePenalty(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                COD Order Share ({codSharePct}%)
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={codSharePct}
                onChange={(e) => setCodSharePct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                COD RTO Failure Rate ({codRtoPct}%)
              </span>
              <input
                type="range"
                min={0}
                max={60}
                value={codRtoPct}
                onChange={(e) => setCodRtoPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tax Included in Price ({taxPct}%)
              </span>
              <input
                type="number"
                min="0"
                max="40"
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-6">
            <Switch
              checked={claimItc}
              onChange={setClaimItc}
              label={`Claim GST Input Tax Credit (ITC) on ${adTaxPct}% ad spend`}
            />
          </div>
        </Panel>

        {result ? (
          <>
            <StatStrip
              items={[
                {
                  label: 'Effective Delivery Rate',
                  value: `${(result.weightedDeliveryRatio * 100).toFixed(1)}%`,
                },
                {
                  label: 'Max Allowable CPA',
                  value:
                    result.maxAllowablePlatformCpa > 0
                      ? `${currency}${result.maxAllowablePlatformCpa.toFixed(0)}`
                      : 'Negative margin',
                  tone: result.maxAllowablePlatformCpa > 0 ? 'ok' : 'warn',
                  icon: result.maxAllowablePlatformCpa > 0 ? CheckCircle2 : AlertTriangle,
                },
                {
                  label: 'Platform Break-Even ROAS',
                  value: Number.isFinite(result.platformBreakEvenRoas)
                    ? `${result.platformBreakEvenRoas.toFixed(2)}x`
                    : 'Unprofitable',
                  tone: result.platformBreakEvenRoas <= 3.5 ? 'ok' : 'warn',
                },
                {
                  label: 'Delivered Break-Even MER',
                  value: Number.isFinite(result.deliveredBreakEvenMer)
                    ? `${result.deliveredBreakEvenMer.toFixed(2)}x`
                    : 'Unprofitable',
                },
              ]}
            />

            <Panel title="Step 2 & 3 · COD RTO Stress-Test Table (0% to 40% RTO)">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 pr-3 font-medium">If COD RTO % is</th>
                      <th className="py-2 pr-3 font-medium">Delivered Ratio</th>
                      <th className="py-2 pr-3 font-medium">Max Allowable CPA</th>
                      <th className="py-2 font-medium">Required Platform ROAS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] dark:divide-slate-800/70">
                    {result.sensitivityRows.map((row) => (
                      <tr key={row.rtoRatePct}>
                        <td className="py-2 pr-3 font-semibold">{row.rtoRatePct}% RTO</td>
                        <td className="py-2 pr-3">{(row.deliveredRatio * 100).toFixed(1)}%</td>
                        <td className="py-2 pr-3">
                          {row.maxAllowableCpa > 0
                            ? `${currency}${row.maxAllowableCpa.toFixed(0)}`
                            : 'Negative'}
                        </td>
                        <td className="py-2 font-semibold">
                          {Number.isFinite(row.platformBreakEvenRoas)
                            ? `${row.platformBreakEvenRoas.toFixed(2)}x`
                            : 'Unprofitable'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Compare Marketplace OmniMargin', to: '/tools/omnimargin-calculator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Calculate True Break-Even ROAS with COD RTO Decay"
        howToIntro="Protect D2C ad scaling by computing real delivered cash margins before raising Meta or Google budgets."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="E-Commerce ROAS & RTO Questions"
        faqIntro="How COD failures, reverse logistics, and Ad GST affect break-even targets."
        faqs={FAQ_ITEMS}
        toolId="roas-rto-calculator"
        category="Finance"
      />
    </div>
  )
}

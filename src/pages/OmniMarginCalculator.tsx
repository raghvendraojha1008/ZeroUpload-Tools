import { useMemo, useState } from 'react'
import { BarChart3, Calculator, DollarSign, Lock, ShieldCheck, Target, TrendingUp } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/omnimargin/content'
import {
  CATEGORY_PRESETS,
  calculateOmnichannel,
  solveRequiredPrice,
  type ProductCategory,
  type ProductInput,
} from '../features/omnimargin/calculator'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'OmniMargin — Omnichannel E-Commerce Profit & ROAS Calculator',
  description:
    'Compare net profit, fees, break-even ROAS, and required listing price across Amazon FBA, TikTok Shop, Shopify D2C, Etsy, and Walmart Marketplace.',
  features: [
    '5-channel profit comparison (Amazon FBA, TikTok Shop, Shopify D2C, Etsy, Walmart)',
    'Dimensional weight, referral fees, storage, returns, and ad ACoS/ROAS modeling',
    'Reverse Target Price Solver by desired profit ($) or margin (%)',
    '100% client-side in-browser calculation with local draft saving',
  ],
})

const CHANNEL_ORDER = ['amazon', 'tiktok', 'shopify', 'etsy', 'walmart'] as const

export function OmniMarginCalculator() {
  usePageMeta(PAGE_META.omniMarginCalculator)

  const [input, setInput] = usePersistedState<ProductInput>(
    'cdt-omnimargin-input',
    CATEGORY_PRESETS.electronics.defaults,
  )
  const [reverseMode, setReverseMode] = useState<'profit' | 'margin'>('margin')
  const [targetValue, setTargetValue] = useState(25)
  const [selectedChannel, setSelectedChannel] = useState<(typeof CHANNEL_ORDER)[number]>('shopify')

  const comparison = useMemo(() => calculateOmnichannel(input), [input])
  const reverse = useMemo(
    () => solveRequiredPrice(input, { mode: reverseMode, targetValue }),
    [input, reverseMode, targetValue],
  )

  function updateField<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }))
  }

  function applyPreset(cat: ProductCategory) {
    setInput(CATEGORY_PRESETS[cat].defaults)
  }

  const winner = comparison.results[comparison.winningChannel]
  const activeDetail = comparison.results[selectedChannel]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="omnimargin-app-schema" data={APP_SCHEMA} />
      <JsonLd id="omnimargin-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'OmniMargin Calculator' }]} />

      <ToolHeader
        title="OmniMargin"
        highlight="E-Commerce Profit & ROAS"
        description="Compare net profit, marketplace fees, break-even ROAS, and reverse target pricing across Amazon FBA, TikTok Shop, Shopify D2C, Etsy, and Walmart."
        badges={[
          { icon: ShieldCheck, label: '5 marketplaces' },
          { icon: Lock, label: 'COGS stay private' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Best Channel', value: winner.channelName, icon: TrendingUp, tone: 'ok' },
            { label: 'Max Net Profit', value: `$${comparison.maxProfit.toFixed(2)} / unit`, icon: DollarSign, tone: comparison.maxProfit > 0 ? 'ok' : 'warn' },
            { label: 'Best Margin', value: `${comparison.maxMargin.toFixed(1)}%`, icon: BarChart3 },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Inputs */}
          <Panel title="Product & Ad Inputs" icon={Calculator}>
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">Category Preset</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(Object.keys(CATEGORY_PRESETS) as ProductCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => applyPreset(cat)}
                      className={cn(
                        'rounded-md border px-2 py-1 text-[11px] font-medium transition',
                        input.category === cat
                          ? 'border-indigo-500 bg-indigo-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                      )}
                    >
                      {CATEGORY_PRESETS[cat].name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Retail Price ($)</label>
                  <input type="number" step="0.5" min="1" value={input.retailPrice} onChange={(e) => updateField('retailPrice', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Unit COGS ($)</label>
                  <input type="number" step="0.25" min="0" value={input.manufacturingCost} onChange={(e) => updateField('manufacturingCost', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Inbound Ship ($)</label>
                  <input type="number" step="0.1" min="0" value={input.inboundShipping} onChange={(e) => updateField('inboundShipping', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Packaging ($)</label>
                  <input type="number" step="0.1" min="0" value={input.packagingCost} onChange={(e) => updateField('packagingCost', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Weight (lbs)</label>
                  <input type="number" step="0.05" min="0.05" value={input.weightLbs} onChange={(e) => updateField('weightLbs', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Return Rate (%)</label>
                  <input type="number" step="0.5" min="0" max="50" value={input.returnRatePercent} onChange={(e) => updateField('returnRatePercent', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Shopify ROAS</label>
                  <input type="number" step="0.1" min="0.5" value={input.targetRoas} onChange={(e) => updateField('targetRoas', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Amazon ACoS (%)</label>
                  <input type="number" step="1" min="0" max="80" value={input.amazonAcosPercent} onChange={(e) => updateField('amazonAcosPercent', Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <Switch checked={input.etsyOffsiteAds} onChange={(v) => updateField('etsyOffsiteAds', v)} label="Etsy Offsite Ads (12%)" />
                <Switch checked={input.isPeakSeason} onChange={(v) => updateField('isPeakSeason', v)} label="Q4 Peak Storage Rates" />
              </div>
            </div>
          </Panel>

          {/* 5-Channel Matrix + Breakdown + Reverse Solver */}
          <div className="space-y-4 lg:col-span-2">
            <Panel title="5-Channel Profit Comparison" icon={BarChart3} subtitle={`Landed COGS: $${comparison.landedCost.toFixed(2)}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500 dark:border-slate-800">
                      <th className="py-2 pr-3">Channel</th>
                      <th className="py-2 px-2 text-right">Fees + Ads</th>
                      <th className="py-2 px-2 text-right">Net Profit</th>
                      <th className="py-2 px-2 text-right">Margin</th>
                      <th className="py-2 pl-2 text-right">Break-Even</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {CHANNEL_ORDER.map((id) => {
                      const r = comparison.results[id]
                      return (
                        <tr
                          key={id}
                          onClick={() => setSelectedChannel(id)}
                          className={cn(
                            'cursor-pointer transition',
                            selectedChannel === id ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-900/40',
                          )}
                        >
                          <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                            {r.channelName}
                            {r.isWinner && (
                              <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                Best
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-600 dark:text-slate-400">
                            ${r.totalFees.toFixed(2)}
                          </td>
                          <td className={cn('py-2.5 px-2 text-right font-mono font-bold', r.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600')}>
                            ${r.netProfit.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono">
                            {r.marginPercent.toFixed(1)}%
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono text-slate-500">
                            ${r.breakEvenPrice.toFixed(2)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>

            <div className="grid gap-4 sm:grid-cols-2">
              <Panel title={`${activeDetail.channelName} Fee Breakdown`} icon={DollarSign}>
                <dl className="space-y-2 text-xs">
                  {Object.values(activeDetail.fees).map((f) => (
                    <div key={f.name} className="flex items-center justify-between">
                      <dt className="text-slate-600 dark:text-slate-400">{f.name}</dt>
                      <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        ${f.amount.toFixed(2)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Panel>

              <Panel
                title="Reverse Target Price Solver"
                icon={Target}
                action={
                  <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setReverseMode('margin')}
                      className={cn('rounded px-2 py-0.5 text-[10px] font-medium', reverseMode === 'margin' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500')}
                    >
                      Margin %
                    </button>
                    <button
                      type="button"
                      onClick={() => setReverseMode('profit')}
                      className={cn('rounded px-2 py-0.5 text-[10px] font-medium', reverseMode === 'profit' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500')}
                    >
                      Profit $
                    </button>
                  </div>
                }
              >
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">
                      Target {reverseMode === 'margin' ? 'Margin (%)' : 'Net Profit ($)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={targetValue}
                      onChange={(e) => setTargetValue(Number(e.target.value))}
                      className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    {CHANNEL_ORDER.map((id) => (
                      <div key={id} className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{reverse[id].channelName}</span>
                        <span className="font-mono font-bold text-indigo-600 dark:text-cyan-400">
                          ${reverse[id].requiredPrice.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>
            </div>
          </div>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to calculate omnichannel e-commerce profit margins"
        howToIntro="Compare exact net profit and break-even pricing across Amazon FBA, TikTok Shop, Shopify D2C, Etsy, and Walmart in real time."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Marketplace fee rules, dimensional weight, and reverse target pricing."
        faqs={FAQ_ITEMS}
        toolId="omnimargin-calculator"
        category="Finance"
      />
    </div>
  )
}

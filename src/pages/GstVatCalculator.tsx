import { useMemo, useState } from 'react'
import { Calculator, Lock, Plus, ReceiptText, Sparkles, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/gst-vat-calculator/content'
import {
  SAMPLE_TAX_LINES,
  calculateMixedSlabTaxes,
  type TaxLineItem,
  type TaxMode,
} from '../features/gst-vat-calculator/taxCalc'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'GST / VAT / TDS B2B Tax & Net-Receivable Calculator',
  description:
    'Calculate mixed-slab GST (CGST+SGST, IGST, Export LUT) and EU/UK VAT invoices alongside TDS withholding to see exact bank net receivables.',
  features: [
    'Mixed-slab multi-line invoice support with per-line Inclusive/Exclusive toggle',
    'Applies TDS withholding accurately on taxable base value',
    'Outputs CGST/SGST vs IGST split, net bank payout, and Amount in Words',
  ],
})

export function GstVatCalculator() {
  usePageMeta(PAGE_META.gstVatCalculator)

  const [mode, setMode] = useState<TaxMode>('gst_intrastate')
  const [tdsRatePct, setTdsRatePct] = useState<number>(10)
  const [currencySymbol, setCurrencySymbol] = useState('₹')
  const [currencyWord, setCurrencyWord] = useState('Rupees')
  const [items, setItems] = useState<TaxLineItem[]>([])

  const hasItems = items.length > 0 && items.some((i) => i.unitPrice > 0 && i.qty > 0)

  const summary = useMemo(
    () => (hasItems ? calculateMixedSlabTaxes(items, mode, tdsRatePct, currencyWord) : null),
    [hasItems, items, mode, tdsRatePct, currencyWord],
  )

  const fmt = (n: number) =>
    `${currencySymbol}${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const textSummary = useMemo(() => {
    if (!summary) return ''
    return [
      `Taxable Base: ${fmt(summary.taxableSubtotal)}`,
      `Total Tax: ${fmt(summary.totalTax)}`,
      summary.tdsAmount > 0 ? `TDS Withheld (${tdsRatePct}%): -${fmt(summary.tdsAmount)}` : null,
      `Gross Total: ${fmt(summary.grossInvoiceTotal)}`,
      `Net Bank Receivable: ${fmt(summary.netBankReceivable)}`,
      `Amount in Words: ${summary.amountInWords}`,
    ]
      .filter(Boolean)
      .join('\n')
  }, [summary, tdsRatePct, currencySymbol])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="gst-tds-app-schema" data={APP_SCHEMA} />
      <JsonLd id="gst-tds-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'GST / VAT & TDS Calculator' }]} />

      <ToolHeader
        title="GST / VAT & TDS"
        highlight="Net-Receivable Calculator"
        description="Handle mixed tax slabs, reverse tax-inclusive extraction, CGST+SGST vs. IGST splits, and B2B TDS withholding to see exact cash arriving in your bank account."
        badges={[
          { icon: Calculator, label: 'Mixed slabs + TDS' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Add mixed-slab line items', active: !hasItems, done: hasItems },
            { label: '2. Choose GST/VAT regime & TDS', active: hasItems, done: hasItems },
            { label: '3. Verify bank payout & words', active: Boolean(summary), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Tax Regime, TDS Withholding & Invoice Lines"
          icon={ReceiptText}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setItems(SAMPLE_TAX_LINES)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample B2B Invoice
              </button>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    {
                      id: `l-${Date.now()}`,
                      description: `Line Item ${prev.length + 1}`,
                      qty: 1,
                      unitPrice: 0,
                      taxRatePct: 18,
                      isInclusive: false,
                    },
                  ])
                }
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Line
              </button>
              {items.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setItems([])}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tax Regime
              </span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as TaxMode)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="gst_intrastate">India GST — Intrastate (CGST + SGST)</option>
                <option value="gst_interstate">India GST — Interstate (IGST)</option>
                <option value="gst_export_lut">India GST — Export under LUT (0%)</option>
                <option value="vat_standard">EU / UK Standard VAT</option>
                <option value="vat_reverse_charge">B2B Reverse Charge (0%)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                TDS Withholding % (on base value)
              </span>
              <select
                value={tdsRatePct}
                onChange={(e) => setTdsRatePct(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={0}>0% (No TDS / B2C / Export)</option>
                <option value={1}>1% (Sec 194C Individual)</option>
                <option value={2}>2% (Sec 194C Company / Tech Calls)</option>
                <option value={10}>10% (Sec 194J Professional Services)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Currency
              </span>
              <select
                value={currencySymbol}
                onChange={(e) => {
                  const s = e.target.value
                  setCurrencySymbol(s)
                  setCurrencyWord(s === '₹' ? 'Rupees' : s === '$' ? 'Dollars' : s === '€' ? 'Euros' : 'Pounds')
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="₹">INR (₹)</option>
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
              </select>
            </label>
          </div>

          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950/50">
              Click <strong>Load Sample B2B Invoice</strong> or <strong>+ Add Line</strong> to calculate mixed-slab GST/VAT and net bank payout after TDS.
            </p>
          ) : (
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <input
                    value={item.description}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)),
                      )
                    }
                    placeholder="Service / SKU description"
                    className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    min="0"
                    value={item.qty || ''}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) || 0 } : x)),
                      )
                    }
                    placeholder="Qty"
                    className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-1 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    min="0"
                    value={item.unitPrice || ''}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, unitPrice: Number(e.target.value) || 0 } : x,
                        ),
                      )
                    }
                    placeholder="Unit Price"
                    className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <select
                    value={item.taxRatePct}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, taxRatePct: Number(e.target.value) } : x,
                        ),
                      )
                    }
                    className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={0}>0% Exempt</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={20}>20% (UK/EU)</option>
                    <option value={28}>28%</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, isInclusive: !x.isInclusive } : x)),
                      )
                    }
                    className={`rounded border px-2 py-1.5 text-[11px] font-medium sm:col-span-2 ${
                      item.isInclusive
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {item.isInclusive ? 'Tax Inclusive' : 'Tax Exclusive'}
                  </button>
                  <button
                    type="button"
                    aria-label="Remove line"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-rose-600 sm:col-span-1 dark:border-slate-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {summary ? (
          <>
            <StatStrip
              items={[
                { label: 'Taxable Base', value: fmt(summary.taxableSubtotal) },
                { label: 'Total GST / VAT', value: fmt(summary.totalTax) },
                { label: `TDS Withheld (${tdsRatePct}%)`, value: `-${fmt(summary.tdsAmount)}` },
                { label: 'Net Bank Receivable', value: fmt(summary.netBankReceivable), tone: 'ok' },
              ]}
            />

            <Panel
              title="Step 2 & 3 · Tax Split Breakdown & Amount in Words"
              action={<CopyButton value={textSummary} label="Copy Summary" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 pr-3 font-medium">Item</th>
                      <th className="py-2 pr-3 font-medium">Base</th>
                      {mode === 'gst_intrastate' ? (
                        <>
                          <th className="py-2 pr-3 font-medium">CGST</th>
                          <th className="py-2 pr-3 font-medium">SGST</th>
                        </>
                      ) : mode === 'gst_interstate' ? (
                        <th className="py-2 pr-3 font-medium">IGST</th>
                      ) : (
                        <th className="py-2 pr-3 font-medium">Tax</th>
                      )}
                      <th className="py-2 text-right font-medium">Gross Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] dark:divide-slate-800/70">
                    {summary.lines.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 pr-3 font-sans font-medium text-slate-800 dark:text-slate-200">
                          {l.description}
                        </td>
                        <td className="py-2 pr-3">{fmt(l.taxableBase)}</td>
                        {mode === 'gst_intrastate' ? (
                          <>
                            <td className="py-2 pr-3">{fmt(l.cgstAmount)}</td>
                            <td className="py-2 pr-3">{fmt(l.sgstAmount)}</td>
                          </>
                        ) : mode === 'gst_interstate' ? (
                          <td className="py-2 pr-3">{fmt(l.igstAmount)}</td>
                        ) : (
                          <td className="py-2 pr-3">{fmt(l.taxAmount)}</td>
                        )}
                        <td className="py-2 text-right font-semibold">{fmt(l.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="font-semibold text-slate-500">Gross Invoice in Words: </span>
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {summary.amountInWords}
                </span>
              </div>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Create Watermark-Free PDF Invoice', to: '/tools/invoice-generator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
        <strong>Need India GST e-Invoice tools?</strong> Use our free companion site{' '}
        <a
          href="https://ledgerlint.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-emerald-800 underline hover:text-emerald-900 dark:text-emerald-300"
        >
          LedgerLint
        </a>{' '}
        to validate <code>RCMDOM</code>/<code>RCMIMP</code> Schema v1.2 JSON, debug IRP rejection codes, and check 14-digit E-Way Bills locally.
      </p>

      <ToolGuide
        howToTitle="How to Calculate Mixed-Slab GST/VAT & Bank Cash After TDS"
        howToIntro="Compute reverse tax-inclusive splits and statutory TDS base deductions accurately."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="GST, VAT & TDS Questions"
        faqIntro="How TDS withholding interacts with CGST, SGST, and IGST."
        faqs={FAQ_ITEMS}
        toolId="gst-vat-calculator"
        category="Finance"
      />
    </div>
  )
}

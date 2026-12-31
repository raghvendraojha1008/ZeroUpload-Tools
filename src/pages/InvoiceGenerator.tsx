import { useEffect, useState } from 'react'
import { Lock, Plus, Printer, ReceiptText, ShieldCheck, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/invoice-generator/content'
import {
  CURRENCIES,
  calculateInvoiceTotals,
  formatMoney,
  type CurrencyCode,
  type FeePassThrough,
  type InvoiceLineItem,
} from '../features/invoice-generator/invoice'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const STORAGE_KEY = 'cdt-invoice-draft-v1'

function isoOffsetDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
}

function defaultInvoiceNo(): string {
  return `INV-${new Date().getUTCFullYear()}-001`
}

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Zero-Watermark Freelance Invoice Generator',
  description:
    'Create clean, watermark-free PDF invoices in your browser with multi-currency support, tax, discounts, and optional Stripe/PayPal fee pass-through.',
  features: [
    'Zero watermarks and no sign-up required',
    'Optional Stripe or PayPal fee gross-up calculation',
    'Auto-saves drafts locally in browser storage',
    'Clean print-to-PDF layout',
  ],
})

export function InvoiceGenerator() {
  usePageMeta(PAGE_META.invoiceGenerator)

  const [invoiceNo, setInvoiceNo] = useState(defaultInvoiceNo)
  const [issueDate, setIssueDate] = useState(() => isoOffsetDays(0))
  const [dueDate, setDueDate] = useState(() => isoOffsetDays(14))
  const [fromName, setFromName] = useState('Alex Mercer Studio\nalex@example.com')
  const [toName, setToName] = useState('Acme Corp\nbilling@acme.com')
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [taxPercent, setTaxPercent] = useState(0)
  const [discountPercent, setDiscountPercent] = useState(0)
  const [feeMode, setFeeMode] = useState<FeePassThrough>('none')
  const [notes, setNotes] = useState('Thank you for your business. Payment due within 14 days.')
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { id: '1', description: 'Full-stack TypeScript & API integration', quantity: 20, rate: 85 },
    { id: '2', description: 'Cloudflare deployment & performance audit', quantity: 1, rate: 300 },
  ])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.fromName) setFromName(parsed.fromName)
        if (parsed.toName) setToName(parsed.toName)
        if (parsed.invoiceNo) setInvoiceNo(parsed.invoiceNo)
        if (Array.isArray(parsed.items) && parsed.items.length > 0) setItems(parsed.items)
      }
    } catch {
      /* ignore storage errors */
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ invoiceNo, fromName, toName, items }))
    } catch {
      /* ignore storage errors */
    }
  }, [invoiceNo, fromName, toName, items])

  const totals = calculateInvoiceTotals(items, taxPercent, discountPercent, feeMode)

  function updateItem(id: string, patch: Partial<InvoiceLineItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="invoice-gen-app-schema" data={APP_SCHEMA} />
      <JsonLd id="invoice-gen-faq-schema" data={FAQ_SCHEMA} />

      <div className="print:hidden">
        <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Invoice Generator' }]} />
        <ToolHeader
          title="Zero-Watermark"
          highlight="Invoice Generator"
          description="Create clean, print-ready PDF invoices with zero watermarks, no sign-ups, and optional Stripe/PayPal processing fee pass-through."
          badges={[
            { icon: ShieldCheck, label: 'No watermarks' },
            { icon: Lock, label: 'Saved in browser only' },
          ]}
        />
        <div className="mt-6">
          <StatStrip
            items={[
              { label: 'Line Items', value: String(items.length), icon: ReceiptText },
              { label: 'Invoice Total', value: formatMoney(totals.total, currency), icon: ReceiptText, tone: 'ok' },
              { label: 'Fee Pass-Through', value: feeMode === 'none' ? 'Off' : formatMoney(totals.feePassThroughAmount, currency), icon: ShieldCheck },
            ]}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-2 print:hidden">
          <Panel title="Invoice Details" icon={ReceiptText}>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Invoice #</label>
                  <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Currency</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                    {Object.entries(CURRENCIES).map(([code, c]) => (
                      <option key={code} value={code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Issue Date</label>
                  <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Due Date</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-medium uppercase text-slate-500">From (Your Business)</label>
                <textarea rows={2} value={fromName} onChange={(e) => setFromName(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
              </div>

              <div>
                <label className="text-[10px] font-medium uppercase text-slate-500">Bill To (Client)</label>
                <textarea rows={2} value={toName} onChange={(e) => setToName(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Discount %</label>
                  <input type="number" min={0} value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Tax %</label>
                  <input type="number" min={0} value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Fee Gross-Up</label>
                  <select value={feeMode} onChange={(e) => setFeeMode(e.target.value as FeePassThrough)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
                    <option value="none">None</option>
                    <option value="stripe">Stripe</option>
                    <option value="paypal">PayPal</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Line Items</span>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => [...prev, { id: String(Date.now()), description: 'Service item', quantity: 1, rate: 100 }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-cyan-400"
                  >
                    <Plus className="size-3.5" /> Add item
                  </button>
                </div>
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-1.5 items-center">
                    <input value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} className="col-span-6 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
                    <input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })} className="col-span-2 rounded border border-slate-300 bg-white px-1.5 py-1 text-right dark:border-slate-700 dark:bg-slate-900" />
                    <input type="number" min={0} value={item.rate} onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })} className="col-span-3 rounded border border-slate-300 bg-white px-1.5 py-1 text-right dark:border-slate-700 dark:bg-slate-900" />
                    <button type="button" onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))} className="col-span-1 flex justify-center text-rose-500">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-[10px] font-medium uppercase text-slate-500">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
              >
                <Printer className="size-4" />
                Print / Save Clean PDF
              </button>
            </div>
          </Panel>
        </div>

        {/* Printable Invoice Preview */}
        <div className="lg:col-span-3 print:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm print:border-0 print:p-0 print:shadow-none">
            <div className="flex items-start justify-between border-b border-slate-200 pb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">INVOICE</h2>
                <p className="mt-1 font-mono text-xs text-slate-500">{invoiceNo}</p>
              </div>
              <div className="text-right text-xs text-slate-600">
                <p><span className="font-semibold text-slate-900">Issued:</span> {issueDate}</p>
                <p className="mt-0.5"><span className="font-semibold text-slate-900">Due:</span> {dueDate}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-6 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">From</p>
                <p className="mt-1 whitespace-pre-line font-medium text-slate-800">{fromName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bill To</p>
                <p className="mt-1 whitespace-pre-line font-medium text-slate-800">{toName}</p>
              </div>
            </div>

            <table className="mt-8 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-medium text-slate-800">{item.description}</td>
                    <td className="py-3 text-right font-mono text-slate-600">{item.quantity}</td>
                    <td className="py-3 text-right font-mono text-slate-600">{formatMoney(item.rate, currency)}</td>
                    <td className="py-3 text-right font-mono font-semibold text-slate-900">
                      {formatMoney(item.quantity * item.rate, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
              <div className="w-60 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatMoney(totals.subtotal, currency)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Discount ({discountPercent}%)</span>
                    <span className="font-mono">-{formatMoney(totals.discountAmount, currency)}</span>
                  </div>
                )}
                {totals.taxAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tax ({taxPercent}%)</span>
                    <span className="font-mono">{formatMoney(totals.taxAmount, currency)}</span>
                  </div>
                )}
                {totals.feePassThroughAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Processing fee ({feeMode})</span>
                    <span className="font-mono">{formatMoney(totals.feePassThroughAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                  <span>Total Due</span>
                  <span className="font-mono">{formatMoney(totals.total, currency)}</span>
                </div>
              </div>
            </div>

            {notes && (
              <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500">
                {notes}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="print:hidden">
        <ToolGuide
          howToTitle="How to create a clean, watermark-free PDF invoice"
          howToIntro="Generate professional client invoices without SaaS subscriptions, account creation, or branding watermarks."
          steps={STEPS}
          privacyIntro={PRIVACY_INTRO}
          privacyPoints={PRIVACY_POINTS}
          faqIntro="Watermark-free PDFs, local draft saving, and Stripe/PayPal fee pass-through."
          faqs={FAQ_ITEMS}
          toolId="invoice-generator"
          category="Finance"
        />
      </div>
    </div>
  )
}

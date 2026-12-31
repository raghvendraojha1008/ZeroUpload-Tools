import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  Lock,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/gst-rcm-self-invoice/content'
import {
  buildRcmSelfInvoicePayload,
  getSampleRcmInput,
  todayDdmmyyyy,
  validateRcmSchemaV12,
  type RcmDocType,
  type RcmSelfInvoiceInput,
  type RcmSupplyType,
  type RcmTaxSplit,
} from '../features/gst-rcm-self-invoice/rcmSchema'
import { cn } from '../lib/cn'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'GST RCMDOM & RCMIMP Self-Invoice Schema v1.2 Generator & Validator',
  description:
    'Generate and validate Jan 1, 2027 NIC e-Invoice Schema v1.2 JSON payloads for RCMDOM domestic URP purchases and RCMIMP service imports completely in-browser.',
  features: [
    'Schema v1.2 builder for RCMDOM & RCMIMP with automatic SellerDtls.Gstin="URP" and RegRev="Y"',
    'Real-time validation against Buyer state-code sync (2265) and IGST/CGST rules (2172/2174)',
    'One-click NIC JSON export and handoff to GST IRP Rejection Debugger',
  ],
})

const EMPTY_INPUT: RcmSelfInvoiceInput = {
  supTyp: 'RCMDOM',
  docTyp: 'INV',
  docNo: '',
  docDt: '',
  sellerName: '',
  sellerAddr: '',
  sellerLoc: '',
  sellerPin: '',
  sellerStcd: '',
  buyerGstin: '',
  buyerName: '',
  buyerAddr: '',
  buyerLoc: '',
  buyerPin: '',
  buyerStcd: '',
  pos: '',
  taxSplit: 'igst',
  itemDesc: '',
  isService: true,
  hsnCode: '',
  qty: 1,
  unit: 'OTH',
  unitPrice: 0,
  discount: 0,
  gstRate: 18,
}

const INPUT_CLS =
  'mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

export function GstRcmSelfInvoice() {
  const toast = useToast()
  usePageMeta(PAGE_META.gstRcmSelfInvoice)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff

  const [tab, setTab] = useState<'builder' | 'validator'>(() => (handoff ? 'validator' : 'builder'))
  const [form, setForm] = usePersistedState<RcmSelfInvoiceInput>('cdt-gst-rcm-v1-form', EMPTY_INPUT)
  const [externalJson, setExternalJson] = usePersistedState<string>('cdt-gst-rcm-v1-json', handoff ?? '')

  const hasFormInput = Boolean(
    form.buyerGstin.trim() || form.sellerName.trim() || form.docNo.trim() || form.unitPrice > 0,
  )

  const generatedPayload = useMemo(() => {
    if (!hasFormInput) return null
    return buildRcmSelfInvoicePayload({
      ...form,
      docDt: form.docDt.trim() || todayDdmmyyyy(),
    })
  }, [form, hasFormInput])

  const generatedJson = useMemo(
    () => (generatedPayload ? JSON.stringify(generatedPayload, null, 2) : ''),
    [generatedPayload],
  )

  const activeJsonToValidate = tab === 'builder' ? generatedJson : externalJson
  const validation = useMemo(
    () => (activeJsonToValidate.trim() ? validateRcmSchemaV12(activeJsonToValidate) : null),
    [activeJsonToValidate],
  )

  const errorCount = validation ? validation.issues.filter((i) => i.severity === 'error').length : 0

  function loadSample(mode: RcmSupplyType) {
    setForm(getSampleRcmInput(mode))
    setTab('builder')
    toast(`Loaded ${mode} Schema v1.2 sample`)
  }

  function resetAll() {
    setForm(EMPTY_INPUT)
    setExternalJson('')
    toast('Cleared RCM self-invoice draft')
  }

  function patchForm<K extends keyof RcmSelfInvoiceInput>(key: K, value: RcmSelfInvoiceInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="gst-rcm-app-schema" data={APP_SCHEMA} />
      <JsonLd id="gst-rcm-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Finance', to: '/tools/finance' }, { label: 'GST RCM Self-Invoice' }]} />

      <ToolHeader
        title="GST Self-Invoice Schema v1.2"
        highlight="RCMDOM & RCMIMP"
        description="Build and validate NIC e-Invoice Schema v1.2 JSON payloads for recipient reverse-charge self-invoices (Jan 1, 2027 mandate) 100% locally in your browser."
        badges={[
          { icon: ReceiptText, label: 'Schema v1.2 · Jan 2027' },
          { icon: Lock, label: 'Zero API uploads' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Supply Type', value: validation ? validation.summary.supTyp : form.supTyp, icon: FileCode2 },
            { label: 'Schema Version', value: validation ? validation.summary.version : '1.2', icon: ShieldCheck, tone: validation?.summary.version === '1.2' ? 'ok' : undefined },
            {
              label: 'Validation Status',
              value: validation ? (errorCount === 0 ? 'Ready' : `${errorCount} Issue${errorCount === 1 ? '' : 's'}`) : 'Awaiting Input',
              icon: errorCount === 0 && validation ? CheckCircle2 : AlertTriangle,
              tone: validation ? (errorCount === 0 ? 'ok' : 'warn') : undefined,
            },
            { label: 'Privacy', value: 'Browser Only', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Select RCMDOM / RCMIMP & GSTINs', done: hasFormInput || Boolean(externalJson.trim()), active: !hasFormInput && !externalJson.trim() },
              { label: 'Inspect Schema v1.2 Checks', done: Boolean(validation && errorCount === 0), active: Boolean(validation) && errorCount > 0 },
              { label: 'Download JSON or Debug IRP', done: Boolean(validation && errorCount === 0), active: Boolean(validation && errorCount === 0) },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadSample('RCMDOM')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
            >
              <Sparkles className="size-3.5" /> Load RCMDOM Sample
            </button>
            <button
              type="button"
              onClick={() => loadSample('RCMIMP')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400"
            >
              <Sparkles className="size-3.5" /> Load RCMIMP Sample
            </button>
            {(hasFormInput || externalJson.trim()) && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="size-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('builder')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
              tab === 'builder'
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300',
            )}
          >
            1. Schema v1.2 Builder
          </button>
          <button
            type="button"
            onClick={() => setTab('validator')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
              tab === 'validator'
                ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300',
            )}
          >
            2. Validate Existing JSON
          </button>
        </div>

        {tab === 'builder' ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <Panel title="Transaction & Recipient Details" icon={ReceiptText}>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Supply Type</label>
                      <select
                        value={form.supTyp}
                        onChange={(e) => {
                          const next = e.target.value as RcmSupplyType
                          setForm((prev) => ({
                            ...prev,
                            supTyp: next,
                            sellerStcd: next === 'RCMIMP' ? '99' : prev.sellerStcd === '99' ? '07' : prev.sellerStcd,
                            taxSplit: next === 'RCMIMP' ? 'igst' : prev.taxSplit,
                            isService: next === 'RCMIMP' ? true : prev.isService,
                          }))
                        }}
                        className={INPUT_CLS}
                      >
                        <option value="RCMDOM">RCMDOM (Domestic URP)</option>
                        <option value="RCMIMP">RCMIMP (Import Service)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Doc Type</label>
                      <select value={form.docTyp} onChange={(e) => patchForm('docTyp', e.target.value as RcmDocType)} className={INPUT_CLS}>
                        <option value="INV">INV (Self-Invoice)</option>
                        <option value="CRN">CRN (Credit Note)</option>
                        <option value="DBN">DBN (Debit Note)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Tax Split</label>
                      <select
                        value={form.supTyp === 'RCMIMP' ? 'igst' : form.taxSplit}
                        disabled={form.supTyp === 'RCMIMP'}
                        onChange={(e) => patchForm('taxSplit', e.target.value as RcmTaxSplit)}
                        className={INPUT_CLS}
                      >
                        <option value="igst">IGST (Inter-state / Import)</option>
                        <option value="cgst_sgst">CGST + SGST (Intra-state)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Self-Invoice No.</label>
                      <input value={form.docNo} onChange={(e) => patchForm('docNo', e.target.value)} placeholder="RCM/2027/001" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Doc Date (DD/MM/YYYY)</label>
                      <input value={form.docDt} onChange={(e) => patchForm('docDt', e.target.value)} placeholder={todayDdmmyyyy()} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Buyer GSTIN (Your Reg. GSTIN)</label>
                      <input value={form.buyerGstin} onChange={(e) => patchForm('buyerGstin', e.target.value.toUpperCase())} placeholder="27ABCDE1234F1Z5" className={`${INPUT_CLS} font-mono`} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Buyer Legal Name</label>
                      <input value={form.buyerName} onChange={(e) => patchForm('buyerName', e.target.value)} placeholder="Your Company Pvt Ltd" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Buyer State / POS Code</label>
                      <input value={form.pos} onChange={(e) => patchForm('pos', e.target.value)} placeholder="27" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Buyer City &amp; PIN</label>
                      <div className="flex gap-1.5">
                        <input value={form.buyerLoc} onChange={(e) => patchForm('buyerLoc', e.target.value)} placeholder="Mumbai" className={INPUT_CLS} />
                        <input value={form.buyerPin} onChange={(e) => patchForm('buyerPin', e.target.value)} placeholder="400051" className={INPUT_CLS} />
                      </div>
                    </div>
                  </div>
                </div>
              </Panel>

              <Panel title="Supplier (URP) & Line Item" icon={FileCode2}>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">URP / Overseas Supplier Name</label>
                      <input value={form.sellerName} onChange={(e) => patchForm('sellerName', e.target.value)} placeholder="Vendor Name (Gstin forced = URP)" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Supplier State Code (99 if Import)</label>
                      <input value={form.supTyp === 'RCMIMP' ? '99' : form.sellerStcd} disabled={form.supTyp === 'RCMIMP'} onChange={(e) => patchForm('sellerStcd', e.target.value)} placeholder="07" className={INPUT_CLS} />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] font-medium uppercase text-slate-500">Service / Goods Description</label>
                      <input value={form.itemDesc} onChange={(e) => patchForm('itemDesc', e.target.value)} placeholder="Legal / GTA / Cloud Import u/s 9(3)" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">HSN / SAC Code</label>
                      <input value={form.hsnCode} onChange={(e) => patchForm('hsnCode', e.target.value)} placeholder="998211" className={`${INPUT_CLS} font-mono`} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Unit Price (INR)</label>
                      <input type="number" min={0} value={form.unitPrice || ''} onChange={(e) => patchForm('unitPrice', Number(e.target.value))} placeholder="25000" className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">Quantity</label>
                      <input type="number" min={0} value={form.qty} onChange={(e) => patchForm('qty', Number(e.target.value))} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium uppercase text-slate-500">GST Slab (%)</label>
                      <select value={form.gstRate} onChange={(e) => patchForm('gstRate', Number(e.target.value))} className={INPUT_CLS}>
                        {[0, 5, 12, 18, 28].map((r) => (
                          <option key={r} value={r}>
                            {r}%
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </Panel>
            </div>

            <div className="space-y-4 lg:col-span-6">
              {hasFormInput && generatedJson ? (
                <Panel
                  title="NIC Schema v1.2 JSON Output"
                  icon={FileCode2}
                  action={
                    <div className="flex items-center gap-2">
                      <CopyButton value={generatedJson} label="Copy JSON" variant="solid" />
                      <button
                        type="button"
                        onClick={() => {
                          triggerDownload(generatedJson, `${form.supTyp.toLowerCase()}-v1.2.json`, 'application/json')
                          toast('Downloaded Schema v1.2 JSON')
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <Download className="size-3.5" /> .JSON
                      </button>
                    </div>
                  }
                >
                  <textarea
                    readOnly
                    value={generatedJson}
                    rows={18}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-[11px] leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
                  />
                </Panel>
              ) : (
                <Panel title="NIC Schema v1.2 Preview" icon={FileCode2}>
                  <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                    Enter Buyer GSTIN, Supplier details, or click <strong>Load RCMDOM Sample</strong> / <strong>Load RCMIMP Sample</strong> above to generate your Schema v1.2 JSON.
                  </p>
                </Panel>
              )}
            </div>
          </div>
        ) : (
          <Panel title="Paste Existing NIC e-Invoice JSON" icon={FileCode2}>
            <textarea
              value={externalJson}
              onChange={(e) => setExternalJson(e.target.value)}
              rows={12}
              placeholder='Paste e-Invoice JSON here to validate Version="1.2", SupTyp="RCMDOM"/"RCMIMP", SellerDtls.Gstin="URP", and GST state logic…'
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </Panel>
        )}

        {validation && (
          <Panel title="Schema v1.2 Readiness & Validation Findings" icon={ShieldCheck}>
            {!validation.validSyntax ? (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                JSON syntax error: {validation.parseError}
              </p>
            ) : validation.issues.length === 0 ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4" />
                Passed all Schema v1.2 structural checks (SellerDtls.Gstin=&quot;URP&quot;, RegRev=&quot;Y&quot;, state sync &amp; tax split).
              </div>
            ) : (
              <div className="space-y-2">
                {validation.issues.map((iss, idx) => (
                  <div
                    key={`${iss.field}-${idx}`}
                    className={cn(
                      'rounded-lg border p-3 text-xs',
                      iss.severity === 'error'
                        ? 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/30'
                        : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/30',
                    )}
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      [{iss.severity.toUpperCase()}] {iss.field}: {iss.message}
                    </div>
                    <div className="mt-1 text-slate-600 dark:text-slate-300">Fix: {iss.fix}</div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        )}

        <PipelineBar
          targets={[
            { label: 'Debug in GST IRP Debugger', to: '/tools/gst-irp-debugger', payload: activeJsonToValidate },
            { label: 'Format / Flatten to CSV', to: '/tools/json-to-csv', payload: activeJsonToValidate },
          ]}
        />

        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          <strong>Technical Helper Only:</strong> Verify final e-Invoice schema validations, Master HSN/SAC mappings, and statutory deadlines on the official NIC IRP / GST portal.
        </p>
      </div>

      <ToolGuide
        howToTitle="How to prepare RCMDOM & RCMIMP self-invoice JSON"
        howToIntro="Generate and validate compliant Schema v1.2 payloads in your browser without ERP fees."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Key facts about Notification 04/2026 & 05/2026 RCM self-invoicing."
        faqs={FAQ_ITEMS}
        toolId="gst-rcm-self-invoice"
        category="Finance"
      />
    </div>
  )
}

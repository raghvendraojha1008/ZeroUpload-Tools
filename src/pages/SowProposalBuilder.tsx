import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, FileCheck2, Lock, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/sow-proposal-builder/content'
import {
  EMPTY_SOW_DRAFT,
  SAMPLE_SOW_DRAFT,
  buildSowMarkdown,
  buildSowPdf,
  calculateSowTotal,
  formatMoney,
  type SowDocumentKind,
  type SowDraft,
} from '../features/sow-proposal-builder/sowPdf'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Freelance SOW, Proposal & Change-Order Builder',
  description:
    'Create client-ready Statements of Work, Project Proposals, and Change Orders locally with milestones, explicit out-of-scope protection, and zero-watermark PDF exports.',
  features: [
    'Scope of Work and Change-Order Addendum modes',
    'Itemized milestones, revision limits, out-of-scope exclusions, and IP transfer clauses',
    'Zero-watermark pdf-lib vector PDF export with handoff to Invoice Generator',
  ],
})

export function SowProposalBuilder() {
  usePageMeta(PAGE_META.sowProposalBuilder)
  const location = useLocation()

  const [draft, setDraft] = useState<SowDraft>(EMPTY_SOW_DRAFT)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const state = location.state as { handoff?: string } | null
    if (state?.handoff && !draft.summary && !draft.projectTitle) {
      setDraft((d) => ({ ...d, summary: state.handoff ?? '' }))
    }
  }, [location.state, draft.summary, draft.projectTitle])

  const hasContent = Boolean(
    draft.projectTitle.trim() ||
      draft.providerName.trim() ||
      draft.clientName.trim() ||
      draft.summary.trim() ||
      draft.milestones.length > 0,
  )

  const totalInvestment = useMemo(() => calculateSowTotal(draft), [draft])
  const markdownDoc = useMemo(() => (hasContent ? buildSowMarkdown(draft) : ''), [hasContent, draft])

  const handleDownloadPdf = async () => {
    setBusy(true)
    setError(null)
    try {
      const bytes = await buildSowPdf(draft)
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const slug = (draft.docNumber.trim() || 'sow').toLowerCase().replace(/[^a-z0-9-]+/g, '-')
      a.download = `${slug}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate PDF')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="sow-builder-app-schema" data={APP_SCHEMA} />
      <JsonLd id="sow-builder-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SOW & Proposal Builder' }]} />

      <ToolHeader
        title="Freelance SOW,"
        highlight="Proposal & Change-Order Builder"
        description="Lock down client deliverables, milestones, explicit out-of-scope exclusions, and payment-gated IP transfer — then export unlimited zero-watermark PDFs locally."
        badges={[
          { icon: FileCheck2, label: 'Zero watermarks or caps' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Add client, scope & milestones', active: !hasContent, done: hasContent },
            { label: '2. Lock out-of-scope & payment terms', active: hasContent, done: draft.milestones.length > 0 },
            { label: '3. Export clean PDF', active: hasContent, done: false },
          ]}
        />

        <Panel
          title="Step 1 · Parties, Mode & Deliverables"
          icon={FileCheck2}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft(SAMPLE_SOW_DRAFT)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample SOW
              </button>
              {hasContent ? (
                <button
                  type="button"
                  onClick={() => setDraft(EMPTY_SOW_DRAFT)}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select
                value={draft.kind}
                onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value as SowDocumentKind }))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="sow">Statement of Work / Proposal</option>
                <option value="change-order">Change-Order Addendum</option>
              </select>
              <input
                value={draft.docNumber}
                onChange={(e) => setDraft((d) => ({ ...d, docNumber: e.target.value }))}
                placeholder="Doc # (SOW-2026-01)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="date"
                value={draft.dateIso}
                onChange={(e) => setDraft((d) => ({ ...d, dateIso: e.target.value }))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={draft.currency}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, currency: e.target.value as SowDraft['currency'] }))
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={draft.providerName}
                onChange={(e) => setDraft((d) => ({ ...d, providerName: e.target.value }))}
                placeholder="Your Name / Studio LLC"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.providerEmail}
                onChange={(e) => setDraft((d) => ({ ...d, providerEmail: e.target.value }))}
                placeholder="Your Billing Email"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.clientName}
                onChange={(e) => setDraft((d) => ({ ...d, clientName: e.target.value }))}
                placeholder="Client Contact Name"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.clientCompany}
                onChange={(e) => setDraft((d) => ({ ...d, clientCompany: e.target.value }))}
                placeholder="Client Company"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <input
              value={draft.projectTitle}
              onChange={(e) => setDraft((d) => ({ ...d, projectTitle: e.target.value }))}
              placeholder="Project Title (e.g. SaaS Customer Portal Redesign)"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />

            <textarea
              rows={2}
              value={draft.summary}
              onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
              placeholder="Concise project goals, business outcomes, and execution approach..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Milestones & Fees ({draft.milestones.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      milestones: [
                        ...d.milestones,
                        { id: `m-${Date.now()}`, title: '', deliverables: '', dueDate: '', amount: 0 },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Milestone
                </button>
              </div>
              <div className="space-y-2">
                {draft.milestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <input
                      value={m.title}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          milestones: d.milestones.map((x, i) =>
                            i === idx ? { ...x, title: e.target.value } : x,
                          ),
                        }))
                      }
                      placeholder="Milestone Name"
                      className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      value={m.deliverables}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          milestones: d.milestones.map((x, i) =>
                            i === idx ? { ...x, deliverables: e.target.value } : x,
                          ),
                        }))
                      }
                      placeholder="Specific deliverables included"
                      className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      type="date"
                      value={m.dueDate}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          milestones: d.milestones.map((x, i) =>
                            i === idx ? { ...x, dueDate: e.target.value } : x,
                          ),
                        }))
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      type="number"
                      min="0"
                      value={m.amount || ''}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          milestones: d.milestones.map((x, i) =>
                            i === idx ? { ...x, amount: Number(e.target.value) || 0 } : x,
                          ),
                        }))
                      }
                      placeholder="Fee"
                      className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      aria-label="Delete milestone"
                      onClick={() =>
                        setDraft((d) => ({ ...d, milestones: d.milestones.filter((_, i) => i !== idx) }))
                      }
                      className="flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-rose-600 sm:col-span-1 dark:border-slate-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {error ? (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          ) : null}
        </Panel>

        {hasContent ? (
          <>
            <StatStrip
              items={[
                { label: 'Document Type', value: draft.kind === 'change-order' ? 'Change Order' : 'Full SOW' },
                { label: 'Milestones', value: String(draft.milestones.length) },
                { label: 'Total Project Fee', value: formatMoney(totalInvestment, draft.currency), tone: 'ok' },
                { label: 'Revision Rounds', value: String(draft.revisionLimit) },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Step 2 · Scope-Creep & IP Protection Clauses" icon={Lock}>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Explicit Out-of-Scope Exclusions
                      </span>
                      <textarea
                        rows={3}
                        value={draft.outOfScope}
                        onChange={(e) => setDraft((d) => ({ ...d, outOfScope: e.target.value }))}
                        placeholder="List work NOT included (e.g., server migrations, copywriting, extra third-party integrations)..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Payment Schedule Terms
                      </span>
                      <input
                        value={draft.paymentTerms}
                        onChange={(e) => setDraft((d) => ({ ...d, paymentTerms: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                          Included Revision Rounds
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={draft.revisionLimit}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, revisionLimit: Number(e.target.value) || 0 }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                          Monthly Late Fee %
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={draft.lateFeePct}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, lateFeePct: Number(e.target.value) || 0 }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                        />
                      </label>
                    </div>
                    <Switch
                      checked={draft.ipTransferOnFinalPayment}
                      onChange={(v) => setDraft((d) => ({ ...d, ipTransferOnFinalPayment: v }))}
                      label="Transfer IP rights strictly upon receipt of 100% final payment"
                    />
                  </div>
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel
                  title="Step 3 · Preview & Zero-Watermark Export"
                  icon={Download}
                  action={<CopyButton value={markdownDoc} label="Copy Markdown" />}
                >
                  <pre className="mb-4 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    {markdownDoc}
                  </pre>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDownloadPdf()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    {busy ? 'Rendering PDF...' : 'Download Zero-Watermark SOW PDF'}
                  </button>
                </Panel>
              </div>
            </div>

            <PipelineBar
              targets={[
                { label: 'Scan Contract Risk Terms', to: '/tools/contract-scanner', payload: markdownDoc },
                { label: 'Calculate Net Payout After Fees', to: '/tools/freelance-fee-calculator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Write a Client SOW & Change Order Without Paywalls"
        howToIntro="Protect your margins with structured deliverables, out-of-scope boundaries, and zero-watermark signature PDFs."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="SOW & Proposal Builder Questions"
        faqIntro="How explicit exclusions and Change-Order mode prevent unpaid scope creep."
        faqs={FAQ_ITEMS}
        toolId="sow-proposal-builder"
        category="Finance"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Code2, Lock, Plus, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/schema-jsonld-builder/content'
import {
  auditJsonLd,
  buildJsonLdGraph,
  type GraphComposerInput,
  type PrimarySchemaType,
} from '../features/schema-jsonld-builder/schemaBuilder'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const EMPTY_INPUT: GraphComposerInput = {
  siteUrl: '',
  orgName: '',
  logoUrl: '',
  primaryType: 'Article',
  headlineOrName: '',
  description: '',
  pageUrl: '',
  authorName: '',
  datePublished: '2026-12-26',
  price: '',
  currency: 'USD',
  availability: 'InStock',
  appCategory: 'DeveloperApplication',
  operatingSystem: 'All',
  faqPairs: [{ q: '', a: '' }],
}

const SAMPLE_AUDIT_JSON = `{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Pro Acoustic Keyboard"
}`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Rich-Result Schema.org @graph JSON-LD Builder',
  description:
    'Compose linked Schema.org @graph markup and audit existing JSON-LD against Google Rich-Results required and recommended properties locally.',
  features: [
    'Links Organization, WebSite, and entity nodes cleanly via @id references',
    'Validates Article, Product, SoftwareApplication, and FAQPage snippets',
    'Outputs ready <script type="application/ld+json"> markup offline',
  ],
})

export function SchemaJsonLdBuilder() {
  usePageMeta(PAGE_META.schemaJsonldBuilder)

  const [tab, setTab] = useState<'compose' | 'audit'>('compose')
  const [form, setForm] = useState<GraphComposerInput>(EMPTY_INPUT)
  const [pasteJson, setPasteJson] = useState('')

  const hasCompose = Boolean(form.siteUrl.trim() || form.orgName.trim() || form.headlineOrName.trim())
  const hasAudit = pasteJson.trim().length > 0
  const hasInput = tab === 'compose' ? hasCompose : hasAudit

  const generatedJson = useMemo(() => (hasCompose ? buildJsonLdGraph(form) : ''), [hasCompose, form])
  const scriptBlock = useMemo(
    () =>
      generatedJson ? `<script type="application/ld+json">\n${generatedJson}\n</script>` : '',
    [generatedJson],
  )

  const auditReport = useMemo(() => {
    const source = tab === 'compose' ? generatedJson : pasteJson
    return source.trim() ? auditJsonLd(source) : null
  }, [tab, generatedJson, pasteJson])

  const loadSample = () => {
    if (tab === 'audit') {
      setPasteJson(SAMPLE_AUDIT_JSON)
    } else {
      setForm({
        siteUrl: 'https://cleandevtools.com',
        orgName: 'CleanDevTools',
        logoUrl: 'https://cleandevtools.com/favicon.svg',
        primaryType: 'SoftwareApplication',
        headlineOrName: 'Static QR Code Studio',
        description: 'Generate non-expiring static QR codes locally in your browser.',
        pageUrl: 'https://cleandevtools.com/tools/static-qr-studio',
        authorName: 'Raghavendra',
        datePublished: '2026-12-26',
        price: '0',
        currency: 'USD',
        availability: 'InStock',
        appCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        faqPairs: [
          { q: 'Do static QR codes expire?', a: 'No, all data lives inside the pixels directly.' },
        ],
      })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="schema-builder-app-schema" data={APP_SCHEMA} />
      <JsonLd id="schema-builder-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Schema.org @graph Builder' }]} />

      <ToolHeader
        title="Rich-Result Schema.org"
        highlight="@graph JSON-LD Builder"
        description="Build interconnected Organization → WebSite → Entity JSON-LD graphs, or audit existing snippets for missing Google Rich-Results required fields locally."
        badges={[
          { icon: Code2, label: 'Linked @graph + @id' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Compose @graph or paste JSON-LD', active: !hasInput, done: hasInput },
            {
              label: '2. Check Rich-Results readiness',
              active: Boolean(auditReport),
              done: Boolean(auditReport?.validJson && auditReport.findings.every((f) => f.severity !== 'error')),
            },
            { label: '3. Copy <script> JSON-LD', active: hasInput, done: false },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('compose')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'compose'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Compose Linked @graph
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'audit'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Paste & Audit Existing JSON-LD
          </button>
        </div>

        <Panel
          title={tab === 'compose' ? 'Step 1 · Entities & Page Metadata' : 'Step 1 · Paste JSON-LD or <script> Tag'}
          icon={Code2}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample
              </button>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => {
                    setForm(EMPTY_INPUT)
                    setPasteJson('')
                  }}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          {tab === 'compose' ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select
                value={form.primaryType}
                onChange={(e) =>
                  setForm((f) => ({ ...f, primaryType: e.target.value as PrimarySchemaType }))
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Article">Article / BlogPosting</option>
                <option value="SoftwareApplication">SoftwareApplication (Web App)</option>
                <option value="Product">Product + Offer</option>
                <option value="FAQPage">FAQPage</option>
              </select>
              <input
                value={form.orgName}
                onChange={(e) => setForm((f) => ({ ...f, orgName: e.target.value }))}
                placeholder="Organization / Brand Name *"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={form.siteUrl}
                onChange={(e) => setForm((f) => ({ ...f, siteUrl: e.target.value }))}
                placeholder="Root Site URL (https://...) *"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={form.headlineOrName}
                onChange={(e) => setForm((f) => ({ ...f, headlineOrName: e.target.value }))}
                placeholder="Headline / Product / App Name *"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={form.pageUrl}
                onChange={(e) => setForm((f) => ({ ...f, pageUrl: e.target.value }))}
                placeholder="Canonical Page URL"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Short summary description"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              {(form.primaryType === 'Product' || form.primaryType === 'SoftwareApplication') ? (
                <>
                  <input
                    value={form.price ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="Price (0 for Free)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    value={form.currency ?? 'USD'}
                    onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                    placeholder="Currency (USD/INR/EUR)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </>
              ) : null}
              {form.primaryType === 'Article' ? (
                <>
                  <input
                    value={form.authorName ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                    placeholder="Author Name"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="date"
                    value={form.datePublished ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, datePublished: e.target.value }))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </>
              ) : null}
              {form.primaryType === 'FAQPage' ? (
                <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                  {(form.faqPairs ?? []).map((pair, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-2">
                      <input
                        value={pair.q}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            faqPairs: (f.faqPairs ?? []).map((p, i) =>
                              i === idx ? { ...p, q: e.target.value } : p,
                            ),
                          }))
                        }
                        placeholder="Question"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                      <input
                        value={pair.a}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            faqPairs: (f.faqPairs ?? []).map((p, i) =>
                              i === idx ? { ...p, a: e.target.value } : p,
                            ),
                          }))
                        }
                        placeholder="Answer"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, faqPairs: [...(f.faqPairs ?? []), { q: '', a: '' }] }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add FAQ Pair
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <textarea
              rows={8}
              value={pasteJson}
              onChange={(e) => setPasteJson(e.target.value)}
              placeholder='Paste JSON-LD or `<script type="application/ld+json">...</script>` here...'
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          )}
        </Panel>

        {auditReport ? (
          <>
            <StatStrip
              items={[
                {
                  label: 'JSON Syntax',
                  value: auditReport.validJson ? 'Valid' : 'Syntax Error',
                  tone: auditReport.validJson ? 'ok' : 'warn',
                  icon: auditReport.validJson ? CheckCircle2 : AlertTriangle,
                },
                { label: 'Graph Architecture', value: auditReport.usesGraph ? '@graph Linked' : 'Flat Node' },
                { label: 'Entities', value: String(auditReport.nodeCount) },
                {
                  label: 'Schema Alerts',
                  value: String(auditReport.findings.length),
                  tone: auditReport.findings.some((f) => f.severity === 'error') ? 'warn' : 'ok',
                },
              ]}
            />

            {auditReport.findings.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {auditReport.findings.map((f, i) => (
                  <div key={i}>
                    • <strong>[{f.severity.toUpperCase()} · {f.nodeType}]</strong> {f.message}
                  </div>
                ))}
              </div>
            ) : null}

            {tab === 'compose' && scriptBlock ? (
              <Panel
                title="Step 2 & 3 · Linked Schema.org @graph Output"
                action={
                  <div className="flex flex-wrap gap-2">
                    <CopyButton value={scriptBlock} label="Copy <script> Tag" />
                    <CopyButton value={generatedJson} label="Copy Raw JSON" />
                  </div>
                }
              >
                <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                  {scriptBlock}
                </pre>
              </Panel>
            ) : null}

            <PipelineBar
              targets={[
                { label: 'Configure AI robots.txt', to: '/tools/ai-robots-txt', payload: '' },
                { label: 'Generate llms.txt', to: '/tools/llms-txt-generator', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Build & Validate Linked Schema.org @graph JSON-LD"
        howToIntro="Connect Organization, WebSite, and page entities via @id references while checking Google Rich-Results required fields."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Schema JSON-LD Builder Questions"
        faqIntro="Why @graph linking and Rich-Results required fields improve search eligibility."
        faqs={FAQ_ITEMS}
        toolId="schema-jsonld-builder"
        category="Dev"
      />
    </div>
  )
}

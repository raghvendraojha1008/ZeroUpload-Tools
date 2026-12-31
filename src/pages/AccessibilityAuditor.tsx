import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Code2, Download, FileCheck2, Lock, Sparkles, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  auditAccessibilityHtml,
  generateAccessibilityStatement,
  type EaaStatementInput,
} from '../features/accessibility-auditor/audit'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/accessibility-auditor/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_HTML = `<!doctype html>
<html>
<head></head>
<body>
  <header>
    <h1>Checkout Overview</h1>
    <img src="/logo.png">
  </header>
  <main>
    <h3>Billing Address</h3>
    <input id="email" type="email" placeholder="you@example.com">
    <div onclick="applyCoupon()" style="color:#94a3b8;background:#ffffff">Apply Promo</div>
    <button><svg viewBox="0 0 16 16"></svg></button>
  </main>
</body>
</html>`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'EU EAA & WCAG Accessibility HTML Auditor',
  description:
    'Audit HTML locally for WCAG 2.2 AA and EU EAA EN 301 549 issues and generate compliant HTML/Markdown accessibility statements with zero overlays or paywalls.',
  features: [
    'Flags missing alt text, unlabeled inputs, empty icon buttons, skipped headings, and inline contrast failures',
    'Built-in EU EAA / ADA Title II Accessibility Statement generator',
    '100% browser-local parsing with zero third-party overlay scripts',
  ],
})

export function AccessibilityAuditor() {
  usePageMeta(PAGE_META.accessibilityAuditor)

  const [tab, setTab] = useState<'auditor' | 'statement'>('auditor')
  const [html, setHtml] = useState('')

  const [stmt, setStmt] = useState<EaaStatementInput>({
    organization: '',
    websiteUrl: '',
    contactEmail: '',
    standard: 'EAA (EN 301 549 / WCAG 2.2 AA)',
    conformance: 'Partially Conformant',
    knownLimitations: '',
    dateIso: new Date().toISOString().slice(0, 10),
  })

  const hasHtml = html.trim().length > 0
  const hasStmt = Boolean(stmt.organization.trim() || stmt.websiteUrl.trim() || stmt.contactEmail.trim())

  const report = useMemo(() => (hasHtml ? auditAccessibilityHtml(html) : null), [hasHtml, html])
  const statementOut = useMemo(() => (hasStmt ? generateAccessibilityStatement(stmt) : null), [hasStmt, stmt])

  const markdownChecklist = useMemo(() => {
    if (!report) return ''
    return [
      `# Accessibility HTML Audit (${report.score}/100)`,
      `- Critical: ${report.criticalCount} | Serious: ${report.seriousCount} | Moderate: ${report.moderateCount}`,
      '',
      ...report.issues.map(
        (iss) => `- [${iss.severity.toUpperCase()}] Line ${iss.line} (${iss.wcag}): ${iss.title} — ${iss.fixHint}`,
      ),
    ].join('\n')
  }, [report])

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    setHtml(await file.text())
  }

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="a11y-auditor-app-schema" data={APP_SCHEMA} />
      <JsonLd id="a11y-auditor-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'EAA & WCAG Accessibility Auditor' }]} />

      <ToolHeader
        title="EU EAA & WCAG"
        highlight="Accessibility Auditor"
        description="Catch missing alt text, unlabeled inputs, empty buttons, skipped headings, and low inline contrast inside raw HTML locally — plus build a compliant EAA / ADA Accessibility Statement."
        badges={[
          { icon: FileCheck2, label: 'WCAG 2.2 + EN 301 549' },
          { icon: Lock, label: 'Zero cloud crawl' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            {
              label: tab === 'auditor' ? '1. Paste HTML markup' : '1. Enter org & site details',
              active: tab === 'auditor' ? !hasHtml : !hasStmt,
              done: tab === 'auditor' ? hasHtml : hasStmt,
            },
            {
              label: tab === 'auditor' ? '2. Inspect POUR diagnostics' : '2. Pick EAA / ADA status',
              active: tab === 'auditor' ? Boolean(report) : Boolean(statementOut),
              done: Boolean(report && report.issues.length === 0) || Boolean(statementOut),
            },
            {
              label: '3. Export fixes or statement',
              active: Boolean(report || statementOut),
              done: false,
            },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('auditor')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'auditor'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            HTML Accessibility Auditor
          </button>
          <button
            type="button"
            onClick={() => setTab('statement')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'statement'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            EAA / ADA Accessibility Statement Generator
          </button>
        </div>

        {tab === 'auditor' ? (
          <>
            <Panel
              title="Step 1 · Paste HTML or Open Local Template"
              icon={Code2}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setHtml(SAMPLE_HTML)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Sample HTML
                  </button>
                  <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">
                    <Upload className="h-3.5 w-3.5" />
                    Open .html
                    <input
                      type="file"
                      accept=".html,.htm,.tsx,.jsx"
                      onChange={(e) => void handleUpload(e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                  {hasHtml ? (
                    <button
                      type="button"
                      onClick={() => setHtml('')}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <textarea
                rows={9}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="Paste raw HTML markup or rendered page source here to run WCAG 2.2 AA & EN 301 549 checks..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </Panel>

            {report ? (
              <>
                <StatStrip
                  items={[
                    {
                      label: 'Readiness Score',
                      value: `${report.score}/100`,
                      tone: report.score >= 85 ? 'ok' : 'warn',
                      icon: report.score >= 85 ? CheckCircle2 : AlertTriangle,
                    },
                    { label: 'Critical / Serious', value: `${report.criticalCount} / ${report.seriousCount}` },
                    { label: 'Moderate', value: String(report.moderateCount) },
                    {
                      label: 'Heading Outline',
                      value: report.headingSequence.length > 0 ? report.headingSequence.join(' → ') : 'None',
                    },
                  ]}
                />

                <Panel
                  title={`Step 2 & 3 · Accessibility Diagnostics (${report.issues.length} findings)`}
                  icon={FileCheck2}
                  action={<CopyButton value={markdownChecklist} label="Copy Markdown Report" />}
                >
                  {report.issues.length === 0 ? (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Zero static HTML issues detected across image alt text, form labels, heading order, and accessible button/link names.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {report.issues.map((iss, idx) => (
                        <div
                          key={`${iss.ruleId}-${iss.line}-${idx}`}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  iss.severity === 'critical'
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                    : iss.severity === 'serious'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {iss.severity}
                              </span>
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {iss.title}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-slate-500">
                              Line {iss.line} · {iss.wcag}
                            </span>
                          </div>
                          <pre className="mt-2 overflow-x-auto rounded bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            {iss.excerpt}
                          </pre>
                          <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                            Fix: {iss.fixHint}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>

                <PipelineBar
                  targets={[
                    { label: 'Fix Color Contrast Matrix', to: '/tools/wcag-palette-fixer', payload: '' },
                    { label: 'Check DPDP Privacy Notice', to: '/tools/dpdp-ready', payload: '' },
                  ]}
                />
              </>
            ) : null}
          </>
        ) : (
          <>
            <Panel
              title="Step 1 · Organization & EAA / ADA Conformance Details"
              icon={FileCheck2}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setStmt({
                        organization: 'Northstar Commerce GmbH',
                        websiteUrl: 'https://shop.example.eu',
                        contactEmail: 'accessibility@example.eu',
                        standard: 'EAA (EN 301 549 / WCAG 2.2 AA)',
                        conformance: 'Partially Conformant',
                        knownLimitations:
                          'Legacy PDF product brochures uploaded prior to June 2025 are being remediated to tagged PDF/UA.',
                        dateIso: '2026-12-26',
                      })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Sample Org
                  </button>
                  {hasStmt ? (
                    <button
                      type="button"
                      onClick={() =>
                        setStmt((s) => ({ ...s, organization: '', websiteUrl: '', contactEmail: '', knownLimitations: '' }))
                      }
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  value={stmt.organization}
                  onChange={(e) => setStmt((s) => ({ ...s, organization: e.target.value }))}
                  placeholder="Organization / Brand Name"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={stmt.websiteUrl}
                  onChange={(e) => setStmt((s) => ({ ...s, websiteUrl: e.target.value }))}
                  placeholder="Website URL (https://...)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={stmt.contactEmail}
                  onChange={(e) => setStmt((s) => ({ ...s, contactEmail: e.target.value }))}
                  placeholder="Accessibility Contact Email"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={stmt.standard}
                  onChange={(e) =>
                    setStmt((s) => ({ ...s, standard: e.target.value as EaaStatementInput['standard'] }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="EAA (EN 301 549 / WCAG 2.2 AA)">EAA (EN 301 549 / WCAG 2.2 AA)</option>
                  <option value="ADA Title II / WCAG 2.1 AA">ADA Title II / WCAG 2.1 AA</option>
                </select>
                <select
                  value={stmt.conformance}
                  onChange={(e) =>
                    setStmt((s) => ({ ...s, conformance: e.target.value as EaaStatementInput['conformance'] }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="Fully Conformant">Fully Conformant</option>
                  <option value="Partially Conformant">Partially Conformant</option>
                </select>
                <input
                  type="date"
                  value={stmt.dateIso}
                  onChange={(e) => setStmt((s) => ({ ...s, dateIso: e.target.value }))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <textarea
                  rows={2}
                  value={stmt.knownLimitations}
                  onChange={(e) => setStmt((s) => ({ ...s, knownLimitations: e.target.value }))}
                  placeholder="Optional known exceptions & remediation timeline..."
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </Panel>

            {statementOut ? (
              <Panel
                title="Step 2 & 3 · Export EAA / ADA Statement"
                icon={Download}
                action={
                  <div className="flex flex-wrap gap-2">
                    <CopyButton value={statementOut.html} label="Copy HTML" />
                    <CopyButton value={statementOut.markdown} label="Copy Markdown" />
                  </div>
                }
              >
                <pre className="max-h-64 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                  {statementOut.html}
                </pre>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadFile(statementOut.html, 'accessibility-statement.html', 'text/html')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    Download Statement HTML
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(statementOut.markdown, 'accessibility-statement.md', 'text/markdown')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    Download Markdown
                  </button>
                </div>
              </Panel>
            ) : null}
          </>
        )}
      </div>

      <ToolGuide
        howToTitle="How to Audit HTML for EU EAA & WCAG 2.2 Compliance Locally"
        howToIntro="Identify semantic HTML accessibility gaps and generate W3C-aligned accessibility statements without installing bloat overlays."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Accessibility Auditor Questions"
        faqIntro="Why regulators prioritize native HTML remediation over script widgets."
        faqs={FAQ_ITEMS}
        toolId="accessibility-auditor"
        category="Security"
      />
    </div>
  )
}

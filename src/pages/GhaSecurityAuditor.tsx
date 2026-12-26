import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, Sparkles, Terminal, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/gha-security-auditor/content'
import { auditGithubActionsWorkflow, buildShaResolverScript } from '../features/gha-security-auditor/ghaAudit'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_WORKFLOW = `name: Risky PR Triage
on:
  pull_request_target:

jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - uses: actions/setup-node@v4
      - name: Log PR title
        run: echo "Inspecting \${{ github.event.pull_request.title }}"`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'GitHub Actions Workflow Security & SHA Pin Auditor',
  description:
    'Audit GitHub Actions workflows locally for unpinned @v4/@main tags, script injection risks, pull_request_target pwn requests, and missing permissions.',
  features: [
    'Flags unpinned mutable tags and generates gh api SHA lookup commands',
    'Detects script injection in run: blocks and pull_request_target head checkouts',
    'Zero OAuth login, 100% browser-local YAML inspection',
  ],
})

export function GhaSecurityAuditor() {
  usePageMeta(PAGE_META.ghaSecurityAuditor)

  const [yaml, setYaml] = useState('')
  const hasInput = yaml.trim().length > 0

  const report = useMemo(() => (hasInput ? auditGithubActionsWorkflow(yaml) : null), [hasInput, yaml])
  const resolverScript = useMemo(
    () => (report ? buildShaResolverScript(report.unpinnedActions) : ''),
    [report],
  )

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setYaml(await file.text())
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="gha-auditor-app-schema" data={APP_SCHEMA} />
      <JsonLd id="gha-auditor-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'GitHub Actions Auditor' }]} />

      <ToolHeader
        title="GitHub Actions"
        highlight="Security & SHA Pin Auditor"
        description="Audit .github/workflows/*.yml locally for unpinned @v4 tags, pull_request_target pwn-request checkouts, script injection, and over-privileged GITHUB_TOKEN permissions."
        badges={[
          { icon: ShieldAlert, label: 'Supply-chain & injection scan' },
          { icon: Lock, label: 'Zero GitHub OAuth' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Paste workflow YAML', active: !hasInput, done: hasInput },
            { label: '2. Review risks & line numbers', active: Boolean(report), done: Boolean(report && report.score >= 85) },
            { label: '3. Pin SHAs & harden YAML', active: Boolean(report), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Workflow YAML (.github/workflows/*.yml)"
          icon={Terminal}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setYaml(SAMPLE_WORKFLOW)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Vulnerable Workflow
              </button>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">
                <Upload className="h-3.5 w-3.5" />
                Open .yml
                <input
                  type="file"
                  accept=".yml,.yaml,text/yaml"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => setYaml('')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <textarea
            rows={10}
            value={yaml}
            onChange={(e) => setYaml(e.target.value)}
            placeholder="Paste a GitHub Actions workflow YAML file here..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-950"
          />
        </Panel>

        {report ? (
          <>
            <StatStrip
              items={[
                {
                  label: 'Security Score',
                  value: `${report.score}/100`,
                  tone: report.score >= 80 ? 'ok' : 'warn',
                  icon: report.score >= 80 ? CheckCircle2 : AlertTriangle,
                },
                { label: 'Findings', value: String(report.findings.length) },
                { label: 'Unpinned Actions', value: String(report.unpinnedActions.length) },
                {
                  label: 'Top Permissions',
                  value: report.hasTopLevelPermissions ? 'Declared' : 'Missing',
                },
              ]}
            />

            <Panel title={`Step 2 · Security Findings (${report.findings.length})`} icon={ShieldAlert}>
              {report.findings.length === 0 ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Workflow passes all SHA-pinning, script-injection, and permission checks.
                </div>
              ) : (
                <div className="space-y-3">
                  {report.findings.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                              f.severity === 'high'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : f.severity === 'medium'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {f.severity}
                          </span>
                          <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {f.rule}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500">Line {f.line}</span>
                      </div>
                      <pre className="mt-2 overflow-x-auto rounded bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        {f.excerpt}
                      </pre>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{f.explanation}</p>
                      <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Remediation: {f.fix}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel
              title="Step 3 · Resolve Exact Commit SHAs Locally via GitHub CLI"
              icon={Terminal}
              action={<CopyButton value={resolverScript} label="Copy Script" />}
            >
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                {resolverScript}
              </pre>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Inspect Build SBOM', to: '/tools/sbom-viewer', payload: '' },
                { label: 'Convert Workflow Secrets to .env', to: '/tools/env-converter', payload: '' },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Harden GitHub Actions Workflows Against Supply-Chain Attacks"
        howToIntro="Identify unpinned tags, expression injection, and dangerous token permissions offline."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="GitHub Actions Security Questions"
        faqIntro="Why SHA pinning, env indirection, and least-privilege tokens protect CI."
        faqs={FAQ_ITEMS}
        toolId="gha-security-auditor"
        category="Security"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Download, Lock, Package, ShieldAlert, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/sbom-viewer/content'
import { parseSbomJson, sbomToCsv, type LicenseRisk } from '../features/sbom-viewer/sbom'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_CYCLONEDX = JSON.stringify(
  {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    metadata: {
      timestamp: '2026-12-20T10:00:00Z',
      tools: [{ name: 'syft', version: '1.14.0' }],
    },
    components: [
      {
        name: 'react',
        version: '19.3.1',
        purl: 'pkg:npm/react@19.3.1',
        supplier: { name: 'Meta Platforms' },
        licenses: [{ license: { id: 'MIT' } }],
      },
      {
        name: 'pdf-lib',
        version: '1.17.1',
        purl: 'pkg:npm/pdf-lib@1.17.1',
        supplier: { name: 'Hopding' },
        licenses: [{ license: { id: 'MIT' } }],
      },
      {
        name: 'sample-gpl-driver',
        version: '2.1.0',
        purl: 'pkg:npm/sample-gpl-driver@2.1.0',
        licenses: [{ license: { id: 'GPL-3.0-only' } }],
      },
    ],
    dependencies: [{ ref: 'pkg:npm/react@19.3.1', dependsOn: [] }],
  },
  null,
  2,
)

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SBOM Viewer & EU CRA License Checker',
  description:
    'Inspect CycloneDX and SPDX SBOM JSON files locally in your browser. Flag copyleft licenses, audit NTIA/EU CRA completeness, and export CSV.',
  features: [
    'Supports CycloneDX (1.2-1.7) and SPDX (2.2-3.0) JSON SBOMs',
    'Flags copyleft (GPL/AGPL/LGPL) and unknown licenses',
    'NTIA / EU Cyber Resilience Act 6-point completeness score',
  ],
})

export function SbomViewer() {
  usePageMeta(PAGE_META.sbomViewer)

  const [rawJson, setRawJson] = useState('')
  const [riskFilter, setRiskFilter] = useState<'all' | LicenseRisk>('all')
  const [search, setSearch] = useState('')

  const { summary, error } = useMemo(() => {
    if (!rawJson.trim()) return { summary: null, error: null }
    try {
      return { summary: parseSbomJson(rawJson), error: null }
    } catch (err: unknown) {
      return {
        summary: null,
        error: err instanceof Error ? err.message : 'Unable to parse SBOM JSON',
      }
    }
  }, [rawJson])

  const filteredComponents = useMemo(() => {
    if (!summary) return []
    const q = search.trim().toLowerCase()
    return summary.components.filter((c) => {
      if (riskFilter !== 'all' && c.risk !== riskFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.license.toLowerCase().includes(q) ||
        c.purl.toLowerCase().includes(q)
      )
    })
  }, [summary, riskFilter, search])

  const csvOutput = useMemo(
    () => (summary ? sbomToCsv(filteredComponents) : ''),
    [summary, filteredComponents],
  )

  const handleDownloadCsv = () => {
    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sbom-components.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="sbom-viewer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="sbom-viewer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SBOM Viewer & CRA Checker' }]} />

      <ToolHeader
        title="SBOM Viewer &"
        highlight="EU CRA License Checker"
        description="Inspect CycloneDX and SPDX JSON Software Bills of Materials locally in your browser. Flag copyleft licenses (GPL/AGPL), check NTIA/CRA completeness, and export CSV with zero uploads."
        badges={[
          { icon: Package, label: 'CycloneDX & SPDX' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Load CycloneDX or SPDX JSON', done: Boolean(summary), active: !summary },
            { label: 'Audit Licenses & CRA Score', active: Boolean(summary) },
            { label: 'Export CSV', active: Boolean(summary) },
          ]}
        />

        {summary && (
          <StatStrip
            items={[
              {
                label: 'Components',
                value: `${summary.components.length} (${summary.format})`,
                icon: Package,
                tone: 'ok',
              },
              {
                label: 'Copyleft / Unknown',
                value: `${summary.riskCounts.copyleft} copyleft · ${summary.riskCounts.unknown} unknown`,
                icon: ShieldAlert,
                tone: summary.riskCounts.copyleft > 0 ? 'warn' : 'ok',
              },
              {
                label: 'NTIA / CRA Score',
                value: `${summary.ntiaScorePct}%`,
                icon: CheckCircle2,
                tone: summary.ntiaScorePct === 100 ? 'ok' : 'warn',
              },
            ]}
          />
        )}

        <Panel
          title="Load SBOM JSON (CycloneDX or SPDX)"
          subtitle="Files never leave your device"
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRawJson(SAMPLE_CYCLONEDX)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={() => setRawJson('')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                <Upload className="h-3.5 w-3.5" />
                Upload .json
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (f) setRawJson(await f.text())
                  }}
                />
              </label>
            </div>
          }
        >
          <textarea
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder="Paste CycloneDX or SPDX JSON here or upload an sbom.json file..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
        </Panel>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {summary && (
          <div className="space-y-4">
            {summary.ntiaMissing.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                <strong>Missing NTIA / EU CRA elements:</strong> {summary.ntiaMissing.join(', ')}
              </div>
            )}

            <Panel
              title="Component & License Audit"
              subtitle={`Showing ${filteredComponents.length} of ${summary.components.length} packages`}
              action={
                <div className="flex flex-wrap gap-2">
                  <CopyButton value={csvOutput} label="Copy CSV" />
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .csv
                  </button>
                </div>
              }
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by package, license, or purl..."
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                />
                {(['all', 'copyleft', 'unknown', 'permissive'] as const).map((rf) => (
                  <button
                    key={rf}
                    type="button"
                    onClick={() => setRiskFilter(rf)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize ${
                      riskFilter === rf
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {rf}
                  </button>
                ))}
              </div>

              <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Package</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Version</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">License</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Risk</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Supplier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComponents.slice(0, 300).map((c, i) => (
                      <tr key={i} className="border-t border-slate-100 dark:border-slate-800/60">
                        <td className="px-3 py-1.5 font-semibold text-slate-900 dark:text-slate-100">{c.name}</td>
                        <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{c.version || '—'}</td>
                        <td className="px-3 py-1.5 text-slate-700 dark:text-slate-300">{c.license}</td>
                        <td className="px-3 py-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              c.risk === 'copyleft'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : c.risk === 'unknown'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {c.risk}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 text-slate-500">{c.supplier || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <PipelineBar
              targets={[{ label: 'Clean SBOM CSV', to: '/tools/csv-column-cleaner', payload: csvOutput }]}
            />
          </div>
        )}
      </div>

      <ToolGuide
        toolId="sbom-viewer"
        category="Security"
        howToTitle="How to audit an SBOM locally"
        howToIntro="Inspect software dependencies, flag copyleft licenses, and verify CRA readiness in seconds."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about CycloneDX, SPDX, and EU CRA / NTIA checks."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

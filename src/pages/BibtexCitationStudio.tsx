import { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, Download, Lock, Sparkles, Upload } from 'lucide-react'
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
import {
  SAMPLE_BIBTEX,
  formatBibliography,
  lintBibEntries,
  parseBibtex,
  parseRis,
  serializeBibtex,
  serializeCslJson,
  serializeRis,
  type CitationStyle,
} from '../features/bibtex-citation-studio/citations'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/bibtex-citation-studio/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Clean BibTeX, RIS & Academic Citation Studio',
  description:
    'Parse, lint, cross-convert BibTeX, RIS, and CSL-JSON bibliographies locally and format APA 7, IEEE, MLA 9, Chicago, or Vancouver citations with zero ads or caps.',
  features: [
    'Bidirectional BibTeX and RIS parser with CSL-JSON export',
    'Catches duplicate citekeys and unescaped LaTeX characters',
    'Bulk formatting for APA 7, IEEE, MLA 9, Chicago, and Vancouver',
  ],
})

export function BibtexCitationStudio() {
  usePageMeta(PAGE_META.bibtexCitationStudio)

  const [rawInput, setRawInput] = useState('')
  const [escapeLatex, setEscapeLatex] = useState(true)
  const [style, setStyle] = useState<CitationStyle>('ieee')
  const [exportFormat, setExportFormat] = useState<'formatted' | 'bibtex' | 'ris' | 'csl'>('formatted')

  const hasInput = rawInput.trim().length > 0

  const entries = useMemo(() => {
    if (!hasInput) return []
    const isRis = /^\s*TY\s*-/m.test(rawInput)
    return isRis ? parseRis(rawInput) : parseBibtex(rawInput)
  }, [hasInput, rawInput])

  const lintIssues = useMemo(() => lintBibEntries(entries), [entries])

  const outputText = useMemo(() => {
    if (entries.length === 0) return ''
    if (exportFormat === 'bibtex') return serializeBibtex(entries, escapeLatex)
    if (exportFormat === 'ris') return serializeRis(entries)
    if (exportFormat === 'csl') return serializeCslJson(entries)
    return formatBibliography(entries, style)
  }, [entries, exportFormat, escapeLatex, style])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setRawInput(await file.text())
  }

  const downloadOutput = () => {
    if (!outputText) return
    const ext =
      exportFormat === 'bibtex' ? 'bib' : exportFormat === 'ris' ? 'ris' : exportFormat === 'csl' ? 'json' : 'txt'
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bibliography.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="bibtex-app-schema" data={APP_SCHEMA} />
      <JsonLd id="bibtex-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'BibTeX & Citation Studio' }]} />

      <ToolHeader
        title="Clean BibTeX, RIS &"
        highlight="Academic Citation Studio"
        description="Convert unlimited BibTeX, RIS, and CSL-JSON references locally, fix duplicate keys and unescaped LaTeX characters, and format APA 7, IEEE, MLA 9, or Chicago bibliographies with zero ads or caps."
        badges={[
          { icon: BookOpen, label: 'BibTeX ↔ RIS + 5 styles' },
          { icon: Lock, label: 'Zero ads or export caps' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Paste .bib or .ris entries', active: !hasInput, done: entries.length > 0 },
            { label: '2. Lint keys & choose format', active: entries.length > 0, done: lintIssues.length === 0 && entries.length > 0 },
            { label: '3. Export bibliography cleanly', active: entries.length > 0, done: false },
          ]}
        />

        <Panel
          title="Step 1 · Paste .bib / .ris Bibliography or Open Local File"
          icon={BookOpen}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRawInput(SAMPLE_BIBTEX)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample .bib
              </button>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">
                <Upload className="h-3.5 w-3.5" />
                Open .bib / .ris
                <input
                  type="file"
                  accept=".bib,.ris,.txt"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => setRawInput('')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <textarea
            rows={9}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Paste BibTeX (@article{...}) or RIS (TY  - JOUR ... ER  - ) entries here..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-950"
          />
        </Panel>

        {entries.length > 0 ? (
          <>
            <StatStrip
              items={[
                { label: 'Parsed References', value: String(entries.length), tone: 'ok', icon: CheckCircle2 },
                { label: 'Lint Alerts', value: String(lintIssues.length) },
                { label: 'Export Format', value: exportFormat.toUpperCase() },
                { label: 'Daily Limit', value: 'Unlimited' },
              ]}
            />

            {lintIssues.length > 0 ? (
              <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {lintIssues.map((iss, i) => (
                  <div key={i}>
                    • <strong>[{iss.citekey}]</strong> {iss.message}
                  </div>
                ))}
              </div>
            ) : null}

            <Panel
              title="Step 2 & 3 · Formatted References & Cross-Converted Output"
              action={<CopyButton value={outputText} label="Copy Output" />}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['formatted', 'Formatted Citations'],
                      ['bibtex', 'Cleaned BibTeX (.bib)'],
                      ['ris', 'RIS Export (.ris)'],
                      ['csl', 'CSL-JSON'],
                    ] as Array<[typeof exportFormat, string]>
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setExportFormat(k)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        exportFormat === k
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {exportFormat === 'formatted' ? (
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as CitationStyle)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="ieee">IEEE ([1] A. Author...)</option>
                    <option value="apa7">APA 7th Edition</option>
                    <option value="mla9">MLA 9th Edition</option>
                    <option value="chicago">Chicago Author-Date</option>
                    <option value="vancouver">Vancouver</option>
                  </select>
                ) : exportFormat === 'bibtex' ? (
                  <Switch
                    checked={escapeLatex}
                    onChange={setEscapeLatex}
                    label="Auto-escape LaTeX chars (&, %, _)"
                  />
                ) : null}
              </div>

              <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-950">
                {outputText}
              </pre>
              <button
                type="button"
                onClick={downloadOutput}
                className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
              >
                <Download className="h-4 w-4" />
                Download Reference File
              </button>
            </Panel>

            <PipelineBar
              targets={[
                { label: 'Export Markdown Paper to Clean PDF', to: '/tools/markdown-to-pdf', payload: `# References\n\n${outputText}` },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Convert BibTeX, RIS & Format Citations Without Ads or Limits"
        howToIntro="Bulk convert bibliographies, catch duplicate citekeys, and format APA 7 / IEEE / MLA 9 offline."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="BibTeX & Citation Studio Questions"
        faqIntro="How LaTeX special-character escaping and RIS auto-detection work."
        faqs={FAQ_ITEMS}
        toolId="bibtex-citation-studio"
        category="Text"
      />
    </div>
  )
}

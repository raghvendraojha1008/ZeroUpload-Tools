import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, FileCode2, Lock, Sparkles, Upload } from 'lucide-react'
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
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/markdown-to-pdf/content'
import {
  DEFAULT_MD_OPTIONS,
  buildMarkdownPdf,
  buildStandaloneHtml,
  parseMarkdownBlocks,
  type MdPageSize,
  type MdPdfOptions,
  type MdTheme,
} from '../features/markdown-to-pdf/mdPdf'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_MD = `# Edge Telemetry Migration RFC

> Zero-upload browser specs compile directly into clean vector PDFs with full GFM tables and wrapped code blocks.

## 1. Key Deliverables
- Ship deterministic parsing across all 65 client-side utilities.
- Preserve strict offline execution with zero third-party telemetry.
- Keep route bundle budgets lightweight with lazy chunks.

## 2. Benchmark Summary
| Route | Target LCP | Local Processing | Watermark |
|---|---|---|---|
| /tools/static-qr-studio | 0.9s | 100% Client-Side | None |
| /tools/markdown-to-pdf | 1.0s | 100% Client-Side | None |

## 3. Sample Configuration
\`\`\`typescript
export interface LocalPipelineConfig {
  mode: 'client-only'
  watermarks: false
}
\`\`\`
`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Markdown & Code-to-Clean-PDF Publisher',
  description:
    'Convert Markdown notes, READMEs, and technical specs into clean multi-page vector PDFs or standalone HTML locally with zero watermarks or limits.',
  features: [
    'Technical, Minimal, and Academic PDF themes with A4 or Letter pages',
    'Wrapped fenced code blocks and margin-safe GFM pipe tables',
    'Optional automatic Table of Contents and Page X of Y numbering',
  ],
})

export function MarkdownToPdf() {
  usePageMeta(PAGE_META.markdownToPdf)
  const location = useLocation()

  const [markdown, setMarkdown] = useState('')
  const [options, setOptions] = useState<MdPdfOptions>(DEFAULT_MD_OPTIONS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const state = location.state as { handoff?: string } | null
    if (state?.handoff && !markdown) {
      setMarkdown(state.handoff)
    }
  }, [location.state, markdown])

  const hasInput = markdown.trim().length > 0
  const blocks = useMemo(() => (hasInput ? parseMarkdownBlocks(markdown) : []), [hasInput, markdown])
  const htmlExport = useMemo(
    () => (hasInput ? buildStandaloneHtml(markdown, options) : ''),
    [hasInput, markdown, options],
  )

  const headingCount = blocks.filter((b) => b.type === 'heading').length
  const codeCount = blocks.filter((b) => b.type === 'code').length
  const tableCount = blocks.filter((b) => b.type === 'table').length

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return
    setMarkdown(await file.text())
  }

  const handleDownloadPdf = async () => {
    if (!hasInput) return
    setBusy(true)
    setError(null)
    try {
      const bytes = await buildMarkdownPdf(markdown, options)
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const slug = (options.title?.trim() || 'document').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      a.download = `${slug}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to compile PDF')
    } finally {
      setBusy(false)
    }
  }

  const handleDownloadHtml = () => {
    if (!htmlExport) return
    const blob = new Blob([htmlExport], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="md-pdf-app-schema" data={APP_SCHEMA} />
      <JsonLd id="md-pdf-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Markdown to Clean PDF' }]} />

      <ToolHeader
        title="Markdown & Code"
        highlight="to Clean PDF Publisher"
        description="Turn Markdown READMEs, engineering RFCs, and docs into watermark-free vector PDFs or clean standalone HTML — with wrapped code blocks, aligned tables, and zero daily limits."
        badges={[
          { icon: FileCode2, label: 'GFM tables + code wrap' },
          { icon: Lock, label: '100% local vector PDF' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Paste or drop Markdown', active: !hasInput, done: hasInput },
            { label: '2. Choose theme & page layout', active: hasInput, done: hasInput },
            { label: '3. Export clean PDF or HTML', active: hasInput, done: false },
          ]}
        />

        <Panel
          title="Step 1 · Markdown Source"
          icon={FileCode2}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMarkdown(SAMPLE_MD)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample RFC
              </button>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Open .md
                <input
                  type="file"
                  accept=".md,.markdown,.txt,text/markdown,text/plain"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
              {hasInput ? (
                <button
                  type="button"
                  onClick={() => setMarkdown('')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <textarea
            rows={11}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Paste Markdown with headings (#), fenced code blocks (```), lists, blockquotes (>), and pipe tables (| a | b |)..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
          />
          {error ? (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          ) : null}
        </Panel>

        {hasInput ? (
          <>
            <StatStrip
              items={[
                { label: 'Parsed Blocks', value: String(blocks.length) },
                { label: 'Headings', value: String(headingCount) },
                { label: 'Code Blocks', value: String(codeCount) },
                { label: 'GFM Tables', value: String(tableCount) },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Step 2 · PDF Layout & Theme" icon={FileCode2}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Cover Title Header (optional)
                      </span>
                      <input
                        value={options.title ?? ''}
                        onChange={(e) => setOptions((o) => ({ ...o, title: e.target.value }))}
                        placeholder="Optional document title above first section"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Typography Theme
                      </span>
                      <select
                        value={options.theme}
                        onChange={(e) => setOptions((o) => ({ ...o, theme: e.target.value as MdTheme }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="technical">Technical Spec (Teal + Sans)</option>
                        <option value="minimal">Minimal Clean (Slate + Sans)</option>
                        <option value="academic">Academic Serif (Times Roman)</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Page Size
                      </span>
                      <select
                        value={options.pageSize}
                        onChange={(e) =>
                          setOptions((o) => ({ ...o, pageSize: e.target.value as MdPageSize }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="a4">ISO A4</option>
                        <option value="letter">US Letter</option>
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Body Font Size ({options.fontSize}pt)
                      </span>
                      <input
                        type="range"
                        min={9}
                        max={12.5}
                        step={0.5}
                        value={options.fontSize}
                        onChange={(e) => setOptions((o) => ({ ...o, fontSize: Number(e.target.value) }))}
                        className="w-full accent-emerald-600"
                      />
                    </label>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <Switch
                      checked={options.includeToc}
                      onChange={(v) => setOptions((o) => ({ ...o, includeToc: v }))}
                      label="Generate Table of Contents from Headings"
                    />
                    <Switch
                      checked={options.includePageNumbers}
                      onChange={(v) => setOptions((o) => ({ ...o, includePageNumbers: v }))}
                      label="Add Page X of Y Footer Numbering"
                    />
                  </div>
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel
                  title="Step 3 · HTML Preview & Clean Export"
                  icon={Download}
                  action={<CopyButton value={htmlExport} label="Copy HTML" />}
                >
                  <div className="mb-4 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    {blocks.map((b, i) => (
                      <div key={i} className="mb-2">
                        {b.type === 'heading' ? (
                          <div className="font-semibold text-slate-900 dark:text-white">{b.text}</div>
                        ) : b.type === 'code' ? (
                          <pre className="overflow-x-auto rounded bg-slate-200/70 p-2 font-mono text-[11px] dark:bg-slate-900">
                            {b.code}
                          </pre>
                        ) : b.type === 'table' ? (
                          <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            [Table: {b.headers.join(' | ')} · {b.rows.length} rows]
                          </div>
                        ) : b.type === 'list' ? (
                          <div className="text-slate-600 dark:text-slate-400">
                            [{b.ordered ? 'Numbered' : 'Bullet'} list · {b.items.length} items]
                          </div>
                        ) : b.type === 'hr' ? (
                          <hr className="border-slate-300 dark:border-slate-700" />
                        ) : (
                          <div>{b.text}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDownloadPdf()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                    >
                      <Download className="h-4 w-4" />
                      {busy ? 'Rendering Vector PDF...' : 'Download Zero-Watermark PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadHtml}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Download className="h-4 w-4" />
                      Download Clean HTML
                    </button>
                  </div>
                </Panel>
              </div>
            </div>

            <PipelineBar
              targets={[
                { label: 'Format Markdown Tables', to: '/tools/markdown-table-generator', payload: markdown },
                { label: 'Scrub Prompt PII Before Sharing', to: '/tools/prompt-pii-vault', payload: markdown },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Publish Markdown to Clean Vector PDFs Locally"
        howToIntro="Format READMEs, engineering specs, and guides without watermarks or wide code clipping."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Markdown to PDF Questions"
        faqIntro="How GFM tables, code wrapping, and themes work offline."
        faqs={FAQ_ITEMS}
        toolId="markdown-to-pdf"
        category="Text"
      />
    </div>
  )
}

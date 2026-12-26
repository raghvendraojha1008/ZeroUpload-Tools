import { useState } from 'react'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  FAQ_ITEMS,
  PRIVACY_INTRO,
  PRIVACY_POINTS,
  STEPS,
} from '../features/pdf-metadata-scrubber/content'
import {
  DEFAULT_SCRUB_OPTIONS,
  inspectPdfMetadata,
  scrubPdfMetadata,
  type PdfAuditReport,
  type PdfScrubOptions,
} from '../features/pdf-metadata-scrubber/scrubber'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'PDF Metadata & Hidden-Layer Scrubber',
  description:
    'Inspect and strip Author, Creator, XMP XML, timestamps, comments, embedded attachments, and JavaScript OpenActions locally with SHA-256 verification.',
  features: [
    'Deep inspection of Info dictionary and XMP XML streams',
    'Selective stripping of annotations, attachments, dates, and JS actions',
    'Before/after SHA-256 cryptographic proof',
  ],
})

async function buildLeakySamplePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle('Q4 Vendor Settlement Brief')
  doc.setAuthor('R. Sharma (Legal Ops)')
  doc.setSubject('Confidential Internal Draft')
  doc.setKeywords(['settlement', 'draft-v3', 'internal'])
  doc.setCreator('Microsoft Word for macOS 16.90')
  doc.setProducer('Corporate Acrobat Distiller Enterprise')
  doc.setCreationDate(new Date('2026-10-15T09:12:00Z'))
  doc.setModificationDate(new Date('2026-10-18T17:45:00Z'))
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const page = doc.addPage([612, 792])
  page.drawText('Sample Confidential PDF with Exposed Author & Producer Metadata', {
    x: 56,
    y: 710,
    size: 14,
    font,
  })
  page.drawText('Inspect the metadata fields below, then scrub them locally in one click.', {
    x: 56,
    y: 682,
    size: 11,
    font,
  })
  return doc.save()
}

export function PdfMetadataScrubber() {
  usePageMeta(PAGE_META.pdfMetadataScrubber)

  const [sourceBytes, setSourceBytes] = useState<Uint8Array | null>(null)
  const [fileName, setFileName] = useState('')
  const [beforeReport, setBeforeReport] = useState<PdfAuditReport | null>(null)
  const [afterReport, setAfterReport] = useState<PdfAuditReport | null>(null)
  const [cleanedBytes, setCleanedBytes] = useState<Uint8Array | null>(null)
  const [options, setOptions] = useState<PdfScrubOptions>(DEFAULT_SCRUB_OPTIONS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPdf = async (bytes: Uint8Array, name: string) => {
    setBusy(true)
    setError(null)
    setCleanedBytes(null)
    setAfterReport(null)
    try {
      const report = await inspectPdfMetadata(bytes)
      setSourceBytes(bytes)
      setFileName(name)
      setBeforeReport(report)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to parse PDF file')
    } finally {
      setBusy(false)
    }
  }

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    const buf = new Uint8Array(await file.arrayBuffer())
    await loadPdf(buf, file.name)
  }

  const handleScrub = async () => {
    if (!sourceBytes) return
    setBusy(true)
    setError(null)
    try {
      const res = await scrubPdfMetadata(sourceBytes, options)
      setBeforeReport(res.before)
      setAfterReport(res.after)
      setCleanedBytes(res.cleanedBytes)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to scrub PDF metadata')
    } finally {
      setBusy(false)
    }
  }

  const handleClear = () => {
    setSourceBytes(null)
    setFileName('')
    setBeforeReport(null)
    setAfterReport(null)
    setCleanedBytes(null)
    setError(null)
  }

  const downloadClean = () => {
    if (!cleanedBytes) return
    const blob = new Blob([cleanedBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName.replace(/\.pdf$/i, '') + '-sanitized.pdf'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exposedCount = beforeReport
    ? [
        beforeReport.info.title,
        beforeReport.info.author,
        beforeReport.info.subject,
        beforeReport.info.keywords,
        beforeReport.info.creator,
        beforeReport.info.producer,
        beforeReport.info.creationDate,
        beforeReport.info.modificationDate,
      ].filter(Boolean).length +
      (beforeReport.hasXmpMetadata ? 1 : 0) +
      beforeReport.annotationCount +
      beforeReport.embeddedFileCount +
      (beforeReport.hasJavaScriptRisk ? 1 : 0)
    : 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-scrubber-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-scrubber-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Metadata Scrubber' }]} />

      <ToolHeader
        title="PDF Metadata &"
        highlight="Hidden-Layer Scrubber"
        description="Inspect exposed Author, Creator, timestamps, XMP XML, sticky-note annotations, and JavaScript actions inside any PDF — then strip them 100% locally with SHA-256 verification."
        badges={[
          { icon: ShieldAlert, label: 'Deep XMP & Info scrub' },
          { icon: Lock, label: 'Zero cloud upload' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Drop PDF locally', active: !beforeReport, done: Boolean(beforeReport) },
            {
              label: '2. Audit & choose scrub rules',
              active: Boolean(beforeReport) && !cleanedBytes,
              done: Boolean(cleanedBytes),
            },
            { label: '3. Verify SHA-256 & download', active: Boolean(cleanedBytes), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Select Local PDF Document"
          icon={Upload}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => loadPdf(await buildLeakySamplePdf(), 'sample-leaky-brief.pdf')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample PDF
              </button>
              {beforeReport ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-950/50">
            <Upload className="mb-2 h-6 w-6 text-emerald-600" />
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {fileName ? `Loaded: ${fileName}` : 'Choose a PDF file to inspect & sanitize'}
            </span>
            <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              No file size caps · Parsed locally via pdf-lib
            </span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {error ? (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          ) : null}
        </Panel>

        {beforeReport ? (
          <>
            <StatStrip
              items={[
                { label: 'Pages', value: String(beforeReport.pageCount) },
                {
                  label: 'Exposed Artifacts',
                  value: String(exposedCount),
                  tone: exposedCount > 0 ? 'warn' : 'ok',
                  icon: exposedCount > 0 ? AlertTriangle : CheckCircle2,
                },
                {
                  label: 'Annotations / Embedded',
                  value: `${beforeReport.annotationCount} / ${beforeReport.embeddedFileCount}`,
                },
                {
                  label: 'XMP XML Stream',
                  value: beforeReport.hasXmpMetadata ? `${beforeReport.xmpBytes} B` : 'None',
                },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Panel title="Step 2 · Extracted Metadata & Risk Audit" icon={ShieldAlert}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <th className="py-2 pr-3 font-medium">Property</th>
                          <th className="py-2 font-medium">Current Value (Before)</th>
                          {afterReport ? <th className="py-2 pl-3 font-medium">After Scrub</th> : null}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-[11px] dark:divide-slate-800/70">
                        {(
                          [
                            ['Title', beforeReport.info.title, afterReport?.info.title],
                            ['Author', beforeReport.info.author, afterReport?.info.author],
                            ['Subject', beforeReport.info.subject, afterReport?.info.subject],
                            ['Keywords', beforeReport.info.keywords, afterReport?.info.keywords],
                            ['Creator App', beforeReport.info.creator, afterReport?.info.creator],
                            ['Producer', beforeReport.info.producer, afterReport?.info.producer],
                            ['Created', beforeReport.info.creationDate, afterReport?.info.creationDate],
                            ['Modified', beforeReport.info.modificationDate, afterReport?.info.modificationDate],
                            [
                              'XMP /Metadata',
                              beforeReport.hasXmpMetadata ? `Present (${beforeReport.xmpBytes} B)` : 'None',
                              afterReport ? (afterReport.hasXmpMetadata ? 'Present' : 'Removed') : undefined,
                            ],
                            [
                              'JS / OpenAction',
                              beforeReport.hasJavaScriptRisk ? 'Detected' : 'None',
                              afterReport ? (afterReport.hasJavaScriptRisk ? 'Present' : 'Clean') : undefined,
                            ],
                          ] as Array<[string, string, string | undefined]>
                        ).map(([label, val, afterVal]) => (
                          <tr key={label}>
                            <td className="py-2 pr-3 font-sans font-medium text-slate-700 dark:text-slate-300">
                              {label}
                            </td>
                            <td className="max-w-[240px] truncate py-2 text-slate-600 dark:text-slate-300">
                              {val || <span className="text-slate-400">(empty)</span>}
                            </td>
                            {afterReport ? (
                              <td className="py-2 pl-3 text-emerald-600 dark:text-emerald-400">
                                {afterVal || 'Stripped'}
                              </td>
                            ) : null}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>

              <div className="lg:col-span-5">
                <Panel title="Scrubbing Rules" icon={FileCheck2}>
                  <div className="space-y-3">
                    <Switch
                      checked={options.stripInfoDict}
                      onChange={(v) => setOptions((o) => ({ ...o, stripInfoDict: v }))}
                      label="Strip Author, Creator, Producer & Keywords"
                    />
                    <Switch
                      checked={options.preserveTitle}
                      onChange={(v) => setOptions((o) => ({ ...o, preserveTitle: v }))}
                      label="Preserve Public Title Only"
                    />
                    <Switch
                      checked={options.clearDates}
                      onChange={(v) => setOptions((o) => ({ ...o, clearDates: v }))}
                      label="Wipe Creation & Modification Timestamps"
                    />
                    <Switch
                      checked={options.stripXmpMetadata}
                      onChange={(v) => setOptions((o) => ({ ...o, stripXmpMetadata: v }))}
                      label="Delete Hidden XMP XML /Metadata Stream"
                    />
                    <Switch
                      checked={options.stripAnnotations}
                      onChange={(v) => setOptions((o) => ({ ...o, stripAnnotations: v }))}
                      label="Strip Sticky Notes, Comments & Link Annots"
                    />
                    <Switch
                      checked={options.stripEmbeddedFiles}
                      onChange={(v) => setOptions((o) => ({ ...o, stripEmbeddedFiles: v }))}
                      label="Remove Embedded File Attachments"
                    />
                    <Switch
                      checked={options.stripJavaScriptActions}
                      onChange={(v) => setOptions((o) => ({ ...o, stripJavaScriptActions: v }))}
                      label="Remove PDF JavaScript & OpenAction Triggers"
                    />

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleScrub()}
                      className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                    >
                      {busy ? 'Scrubbing PDF...' : 'Scrub Metadata Locally'}
                    </button>
                  </div>
                </Panel>
              </div>
            </div>

            {cleanedBytes && afterReport ? (
              <Panel
                title="Step 3 · Sanitized Output & SHA-256 Integrity Proof"
                icon={CheckCircle2}
                action={<CopyButton value={afterReport.sha256} label="Copy Clean SHA-256" />}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="font-semibold text-slate-400">Before SHA-256: </span>
                      <span className="break-all">{beforeReport.sha256}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        After SHA-256:{' '}
                      </span>
                      <span className="break-all">{afterReport.sha256}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={downloadClean}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <Download className="h-4 w-4" />
                    Download Sanitized PDF ({(cleanedBytes.length / 1024).toFixed(1)} KB)
                  </button>
                </div>
              </Panel>
            ) : null}
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Inspect and Scrub Hidden PDF Metadata Locally"
        howToIntro="Audit exposed software fingerprints, author identities, XMP streams, and embedded scripts without uploading documents."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="PDF Privacy Scrubber Questions"
        faqIntro="What gets stripped and how PDF text layout remains untouched."
        faqs={FAQ_ITEMS}
        toolId="pdf-metadata-scrubber"
        category="Security"
      />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import {
  AlertCircle,
  Calendar,
  Check,
  Download,
  FileSignature,
  Lock,
  PenTool,
  Trash2,
  Type,
  Upload,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/pdf-signer/content'
import {
  applyPdfStamps,
  inspectPdfPages,
  type PdfPageInfo,
  type PdfStamp,
  type StampKind,
} from '../features/pdf-signer/signer'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Local PDF Signer & Form Filler',
  description:
    'Sign PDFs, stamp dates or text fields, and add checkmarks 100% in your browser using pdf-lib with zero watermarks, zero limits, and zero uploads.',
  features: [
    'Draw, type, or upload PNG signatures locally',
    'Unlimited multi-page PDF signing with zero watermarks',
    'Stamp dates, custom text fields, and checkmarks anywhere',
  ],
})

async function buildSampleContractPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  page.drawText('FREELANCE SERVICE AGREEMENT (SAMPLE)', { x: 56, y: 720, size: 16, font: bold, color: rgb(0.06, 0.09, 0.16) })
  page.drawText('Client: CleanDevTools Demo    |    Effective Date: Today', { x: 56, y: 690, size: 11, font, color: rgb(0.3, 0.35, 0.42) })
  page.drawText('1. Scope of Work: Delivered 100% locally with zero server uploads.', { x: 56, y: 640, size: 11, font })
  page.drawText('2. Ownership: All deliverables remain yours with zero watermarks.', { x: 56, y: 616, size: 11, font })
  page.drawText('Authorized Signature:', { x: 56, y: 200, size: 11, font: bold })
  page.drawLine({ start: { x: 56, y: 155 }, end: { x: 280, y: 155 }, thickness: 1, color: rgb(0.5, 0.55, 0.65) })
  page.drawText('Date:', { x: 340, y: 200, size: 11, font: bold })
  page.drawLine({ start: { x: 340, y: 155 }, end: { x: 500, y: 155 }, thickness: 1, color: rgb(0.5, 0.55, 0.65) })
  return doc.save()
}

export function PdfSigner() {
  usePageMeta(PAGE_META.pdfSigner)

  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null)
  const [fileName, setFileName] = useState<string>('signed-document.pdf')
  const [pages, setPages] = useState<PdfPageInfo[]>([])
  const [activePage, setActivePage] = useState(0)
  const [activeTool, setActiveTool] = useState<StampKind>('signature')
  const [stamps, setStamps] = useState<PdfStamp[]>([])
  const [sigMode, setSigMode] = useState<'draw' | 'type' | 'upload'>('draw')
  const [typedName, setTypedName] = useState('Alex Rivera')
  const [sigDataUrl, setSigDataUrl] = useState<string>('')
  const [customText, setCustomText] = useState('Approved')
  const [dateText, setDateText] = useState(() => new Date().toISOString().slice(0, 10))
  const [inkColor, setInkColor] = useState('#0f172a')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)

  // Render typed signature to PNG data URL when in 'type' mode
  useEffect(() => {
    if (sigMode !== 'type') return
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = 420
    canvas.height = 120
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = inkColor
    ctx.font = 'italic 44px Georgia, "Times New Roman", serif'
    ctx.textBaseline = 'middle'
    ctx.fillText(typedName.trim() || 'Signature', 16, 62)
    setSigDataUrl(canvas.toDataURL('image/png'))
  }, [sigMode, typedName, inkColor])

  const loadPdfFile = async (bytes: Uint8Array, name: string) => {
    setError(null)
    try {
      const info = await inspectPdfPages(bytes)
      setPdfBytes(bytes)
      setFileName(name.replace(/\.pdf$/i, '') + '-signed.pdf')
      setPages(info)
      setActivePage(0)
      setStamps([])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to read PDF file')
    }
  }

  const handleFileInput = async (file: File | undefined) => {
    if (!file) return
    const buf = await file.arrayBuffer()
    await loadPdfFile(new Uint8Array(buf), file.name)
  }

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    isDrawingRef.current = true
    ctx.beginPath()
    ctx.strokeStyle = inkColor
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height)
  }

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    const canvas = drawCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height)
    ctx.stroke()
  }

  const endDraw = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    const canvas = drawCanvasRef.current
    if (canvas) setSigDataUrl(canvas.toDataURL('image/png'))
  }

  const clearDraw = () => {
    const canvas = drawCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      setSigDataUrl('')
    }
  }

  const handlePlaceStamp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pdfBytes) return
    if (activeTool === 'signature' && !sigDataUrl) {
      setError('Draw, type, or upload a signature first, then click the page to place it.')
      return
    }
    setError(null)
    const rect = e.currentTarget.getBoundingClientRect()
    const xPct = Math.max(0.02, Math.min(0.85, (e.clientX - rect.left) / rect.width - 0.08))
    const yPct = Math.max(0.02, Math.min(0.94, (e.clientY - rect.top) / rect.height - 0.03))
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

    setStamps((prev) => [
      ...prev,
      {
        id,
        kind: activeTool,
        pageIndex: activePage,
        xPct,
        yPct,
        widthPct: 0.26,
        imageDataUrl: activeTool === 'signature' ? sigDataUrl : undefined,
        text: activeTool === 'date' ? dateText : activeTool === 'text' ? customText : undefined,
        fontSize: activeTool === 'checkmark' ? 18 : 13,
        colorHex: inkColor,
      },
    ])
  }

  const handleDownload = async () => {
    if (!pdfBytes) return
    setBusy(true)
    setError(null)
    try {
      const signed = await applyPdfStamps(pdfBytes, stamps)
      const blob = new Blob([signed.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export signed PDF')
    } finally {
      setBusy(false)
    }
  }

  const pageInfo = pages[activePage]
  const pageStamps = stamps.filter((s) => s.pageIndex === activePage)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="pdf-signer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="pdf-signer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'PDF Signer & Form Filler' }]} />

      <ToolHeader
        title="Unlimited PDF"
        highlight="Signer & Form Filler"
        description="Sign contracts, NDAs, and PDF forms locally in your browser. Draw, type, or upload a signature, place dates and checkmarks on any page, and download with zero watermarks or sign-ups."
        badges={[
          { icon: FileSignature, label: 'Zero watermarks' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Load PDF', done: Boolean(pdfBytes), active: !pdfBytes },
            { label: 'Create Signature & Stamp', active: Boolean(pdfBytes) && stamps.length === 0, done: stamps.length > 0 },
            { label: 'Download Signed PDF', active: stamps.length > 0 },
          ]}
        />

        {pdfBytes && (
          <StatStrip
            items={[
              { label: 'Pages Loaded', value: String(pages.length), icon: FileSignature, tone: 'ok' },
              { label: 'Placed Stamps', value: String(stamps.length), icon: PenTool },
              { label: 'Daily Limit', value: 'Unlimited · Free', icon: Check, tone: 'ok' },
            ]}
          />
        )}

        <div className={`grid gap-4 ${pdfBytes ? 'lg:grid-cols-[360px_minmax(0,1fr)]' : ''}`}>
          {error && (
            <div className="col-span-full flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="space-y-4">
            <Panel title="1. Load PDF" subtitle="Unlimited pages, zero uploads">
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                  <Upload className="h-3.5 w-3.5" />
                  {pdfBytes ? 'Replace PDF' : 'Choose PDF'}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleFileInput(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  onClick={async () => loadPdfFile(await buildSampleContractPdf(), 'sample-contract.pdf')}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Sample Contract
                </button>
              </div>
            </Panel>

            {pdfBytes && (
              <>
            <Panel title="2. Create Signature" subtitle="Draw, type cursive, or upload PNG">
              <div className="space-y-3">
                <div className="flex gap-1.5">
                  {(['draw', 'type', 'upload'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSigMode(m)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                        sigMode === m
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={inkColor}
                    onChange={(e) => setInkColor(e.target.value)}
                    aria-label="Ink color"
                    className="ml-auto h-7 w-9 cursor-pointer rounded border border-slate-200 bg-transparent"
                  />
                </div>

                {sigMode === 'draw' && (
                  <div>
                    <canvas
                      ref={drawCanvasRef}
                      width={320}
                      height={110}
                      onPointerDown={startDraw}
                      onPointerMove={moveDraw}
                      onPointerUp={endDraw}
                      onPointerLeave={endDraw}
                      className="w-full touch-none rounded-lg border border-dashed border-slate-300 bg-white dark:border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={clearDraw}
                      className="mt-1.5 text-xs text-slate-500 underline hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      Clear signature pad
                    </button>
                  </div>
                )}

                {sigMode === 'type' && (
                  <input
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="Type full name..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                )}

                {sigMode === 'upload' && (
                  <input
                    type="file"
                    accept="image/png"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      const reader = new FileReader()
                      reader.onload = () => setSigDataUrl(String(reader.result ?? ''))
                      reader.readAsDataURL(f)
                    }}
                    className="w-full text-xs text-slate-600 dark:text-slate-300"
                  />
                )}
              </div>
            </Panel>

            <Panel title="3. Active Stamp Tool" subtitle="Click anywhere on the page grid to place">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['signature', 'Signature', PenTool],
                    ['date', 'Date', Calendar],
                    ['text', 'Text Field', Type],
                    ['checkmark', 'Checkmark ✓', Check],
                  ] as const
                ).map(([kind, label, Icon]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setActiveTool(kind)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                      activeTool === kind
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {activeTool === 'date' && (
                <input
                  type="text"
                  value={dateText}
                  onChange={(e) => setDateText(e.target.value)}
                  className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
                />
              )}
              {activeTool === 'text' && (
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                />
              )}
            </Panel>
              </>
            )}
          </div>

          {pdfBytes && pageInfo && (
          <Panel
            title="Page Placement Canvas"
            subtitle={pageInfo ? `Page ${activePage + 1} of ${pages.length} (${Math.round(pageInfo.width)}×${Math.round(pageInfo.height)} pt)` : 'Load a PDF or sample contract to begin'}
            action={
              <button
                type="button"
                disabled={!pdfBytes || busy}
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy ? 'Exporting…' : 'Download Signed PDF'}
              </button>
            }
          >
            {pageInfo ? (
              <div className="space-y-3">
                {pages.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {pages.map((p) => (
                      <button
                        key={p.pageIndex}
                        type="button"
                        onClick={() => setActivePage(p.pageIndex)}
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          activePage === p.pageIndex
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        Page {p.pageIndex + 1}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  onClick={handlePlaceStamp}
                  style={{ aspectRatio: `${pageInfo.width} / ${pageInfo.height}` }}
                  className="relative mx-auto w-full max-w-lg cursor-crosshair overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm dark:border-slate-700"
                >
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-xs text-slate-400">
                    Click anywhere on this page sheet to place your {activeTool}
                  </div>
                  {pageStamps.map((s) => (
                    <div
                      key={s.id}
                      onClick={(ev) => ev.stopPropagation()}
                      style={{ left: `${s.xPct * 100}%`, top: `${s.yPct * 100}%`, width: s.kind === 'signature' ? `${s.widthPct * 100}%` : 'auto' }}
                      className="group absolute rounded border border-emerald-400/70 bg-emerald-50/40 p-0.5"
                    >
                      {s.kind === 'signature' && s.imageDataUrl ? (
                        <img src={s.imageDataUrl} alt="Placed signature" className="w-full" />
                      ) : (
                        <span className="px-1 font-sans text-xs font-bold text-slate-900">
                          {s.kind === 'checkmark' ? '✓' : s.text}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setStamps((prev) => prev.filter((item) => item.id !== s.id))}
                        aria-label="Remove stamp"
                        className="absolute -right-2 -top-2 hidden rounded-full bg-rose-600 p-0.5 text-white group-hover:block"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </Panel>
          )}
        </div>
      </div>

      <ToolGuide
        toolId="pdf-signer"
        category="Data"
        howToTitle="How to sign a PDF locally without watermarks"
        howToIntro="Sign contracts and fill dates or checkmarks in three steps with zero server uploads."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about local PDF signing, limits, and watermarks."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

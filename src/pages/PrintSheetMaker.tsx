import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Grid, Image, Lock, Scissors, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/print-sheet-maker/content'
import {
  PAPER_PRESETS,
  PHOTO_PRESETS,
  computePrintGrid,
} from '../features/print-sheet-maker/grid'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Passport & ID Photo Print-Sheet Grid Maker',
  description:
    'Create 300 DPI 4x6, A4, or Letter passport and ID photo print sheets locally in your browser with exact mm dimensions, crop zoom, and zero watermarks.',
  features: [
    'Country presets (US 2x2 in, UK/EU/India 35x45mm, Canada, Japan, China) + custom mm',
    'Zoom, X/Y framing offset, spacing gap, and dashed cut-guide controls',
    'True 300 DPI watermark-free PNG and JPEG export',
  ],
})

export function PrintSheetMaker() {
  usePageMeta(PAGE_META.printSheetMaker)

  const [photoPresetId, setPhotoPresetId] = useState(PHOTO_PRESETS[0].id)
  const [paperPresetId, setPaperPresetId] = useState(PAPER_PRESETS[0].id)
  const [photoWidthMm, setPhotoWidthMm] = useState(50.8)
  const [photoHeightMm, setPhotoHeightMm] = useState(50.8)
  const [gapMm, setGapMm] = useState(3)
  const [marginMm, setMarginMm] = useState(4)
  const [zoom, setZoom] = useState(1)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)
  const [showCutLines, setShowCutLines] = useState(true)
  const [imgSrc, setImgSrc] = useState<string | null>(null)

  const loadedImgRef = useRef<HTMLImageElement | null>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const paper = useMemo(
    () => PAPER_PRESETS.find((p) => p.id === paperPresetId) ?? PAPER_PRESETS[0],
    [paperPresetId],
  )

  const grid = useMemo(
    () =>
      computePrintGrid({
        paperWidthMm: paper.widthMm,
        paperHeightMm: paper.heightMm,
        photoWidthMm,
        photoHeightMm,
        gapMm,
        marginMm,
        dpi: 300,
      }),
    [paper, photoWidthMm, photoHeightMm, gapMm, marginMm],
  )

  const drawGridToCanvas = (canvas: HTMLCanvasElement, targetGrid = grid) => {
    canvas.width = targetGrid.paperPxW
    canvas.height = targetGrid.paperPxH
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const img = loadedImgRef.current

    for (let r = 0; r < targetGrid.rows; r++) {
      for (let c = 0; c < targetGrid.cols; c++) {
        const x = targetGrid.offsetX + c * (targetGrid.tilePxW + targetGrid.gapPx)
        const y = targetGrid.offsetY + r * (targetGrid.tilePxH + targetGrid.gapPx)

        ctx.save()
        ctx.beginPath()
        ctx.rect(x, y, targetGrid.tilePxW, targetGrid.tilePxH)
        ctx.clip()

        if (img && img.naturalWidth > 0) {
          const baseScale = Math.max(
            targetGrid.tilePxW / img.naturalWidth,
            targetGrid.tilePxH / img.naturalHeight,
          )
          const drawW = img.naturalWidth * baseScale * zoom
          const drawH = img.naturalHeight * baseScale * zoom
          const drawX = x + (targetGrid.tilePxW - drawW) / 2 + offsetX * (targetGrid.tilePxW * 0.01)
          const drawY = y + (targetGrid.tilePxH - drawH) / 2 + offsetY * (targetGrid.tilePxH * 0.01)
          ctx.drawImage(img, drawX, drawY, drawW, drawH)
        } else {
          ctx.fillStyle = '#f1f5f9'
          ctx.fillRect(x, y, targetGrid.tilePxW, targetGrid.tilePxH)
          ctx.fillStyle = '#64748b'
          ctx.font = '28px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('Upload Photo', x + targetGrid.tilePxW / 2, y + targetGrid.tilePxH / 2)
        }
        ctx.restore()

        if (showCutLines) {
          ctx.save()
          ctx.strokeStyle = '#94a3b8'
          ctx.lineWidth = 2
          ctx.setLineDash([8, 6])
          ctx.strokeRect(x, y, targetGrid.tilePxW, targetGrid.tilePxH)
          ctx.restore()
        }
      }
    }
  }

  useEffect(() => {
    if (!previewCanvasRef.current) return
    drawGridToCanvas(previewCanvasRef.current, grid)
  })

  const handleImageUpload = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      const img = new window.Image()
      img.onload = () => {
        loadedImgRef.current = img
        setImgSrc(dataUrl)
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  const handleExport = (mime: 'image/png' | 'image/jpeg') => {
    const canvas = document.createElement('canvas')
    drawGridToCanvas(canvas, grid)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `print-sheet-${paper.id}-300dpi.${mime === 'image/png' ? 'png' : 'jpg'}`
        a.click()
        URL.revokeObjectURL(url)
      },
      mime,
      0.95,
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="print-sheet-app-schema" data={APP_SCHEMA} />
      <JsonLd id="print-sheet-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Passport & Print-Sheet Grid Maker' }]} />

      <ToolHeader
        title="Passport & ID"
        highlight="Print-Sheet Grid Maker"
        description="Tile any headshot onto 4×6, A4, or Letter sheets at true 300 DPI with exact millimeter presets, zoom/pan framing, and dashed cut guides — zero watermarks."
        badges={[
          { icon: Grid, label: 'True 300 DPI' },
          { icon: Lock, label: 'Zero watermarks' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Photos Per Sheet', value: `${grid.totalTiles} (${grid.cols}×${grid.rows})`, icon: Grid, tone: 'ok' },
            { label: 'Output Resolution', value: `${grid.paperPxW}×${grid.paperPxH} px`, icon: Image },
            { label: 'Cut Guides', value: showCutLines ? 'Enabled' : 'Hidden', icon: Scissors },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Panel title="Sheet & Framing Controls" subtitle="Customize size, spacing, and crop alignment">
            <div className="space-y-3 text-xs">
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">
                <Upload className="h-3.5 w-3.5" />
                {imgSrc ? 'Replace Photo' : 'Upload Photo (JPG / PNG / WebP)'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Country / Photo Preset</span>
                <select
                  value={photoPresetId}
                  onChange={(e) => {
                    const p = PHOTO_PRESETS.find((item) => item.id === e.target.value)
                    setPhotoPresetId(e.target.value)
                    if (p) {
                      setPhotoWidthMm(p.widthMm)
                      setPhotoHeightMm(p.heightMm)
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
                >
                  {PHOTO_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Print Paper Size</span>
                <select
                  value={paperPresetId}
                  onChange={(e) => setPaperPresetId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
                >
                  {PAPER_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-slate-500">Width (mm)</span>
                  <input
                    type="number"
                    step={0.5}
                    value={photoWidthMm}
                    onChange={(e) => setPhotoWidthMm(Number(e.target.value) || 35)}
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-500">Height (mm)</span>
                  <input
                    type="number"
                    step={0.5}
                    value={photoHeightMm}
                    onChange={(e) => setPhotoHeightMm(Number(e.target.value) || 45)}
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-500">Tile Gap (mm)</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={gapMm}
                    onChange={(e) => setGapMm(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-500">Margin (mm)</span>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={marginMm}
                    onChange={(e) => setMarginMm(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Crop Zoom</span>
                  <span className="font-mono">{zoom.toFixed(2)}×</span>
                </span>
                <input
                  type="range"
                  min={0.8}
                  max={2.2}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-slate-500">Horizontal Shift</span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-500">Vertical Shift</span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </label>
              </div>

              <Switch checked={showCutLines} onChange={setShowCutLines} label="Show dashed cut guides" />
            </div>
          </Panel>

          <Panel
            title="Live 300 DPI Sheet Preview"
            subtitle={`${paper.label} · ${grid.totalTiles} photos`}
            action={
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleExport('image/png')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('image/jpeg')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  .jpg
                </button>
              </div>
            }
          >
            <div className="flex justify-center rounded-xl bg-slate-100 p-4 dark:bg-slate-950">
              <canvas
                ref={previewCanvasRef}
                className="max-h-[480px] w-auto rounded border border-slate-300 shadow-sm"
              />
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        toolId="print-sheet-maker"
        category="Data"
        howToTitle="How to make a 300 DPI passport photo sheet"
        howToIntro="Tile exact millimeter ID photos onto 4x6 or A4 sheets with zero watermarks."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about passport photo dimensions, DPI, and print sheets."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Download, Film, Lock, Scissors, Sparkles, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/gif-clip-maker/content'
import { encodeGifFromRgbaFrames, type GifFrameInput } from '../features/gif-clip-maker/gifEncoder'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

type CropPreset = 'original' | '16:9' | '1:1' | '9:16'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Browser Video-to-GIF & Clip Trimmer',
  description:
    'Trim MP4 and WebM clips, crop aspect ratios, tune FPS and color palettes, and export animated GIFs 100% locally with zero watermarks or upload caps.',
  features: [
    'Start/end timestamp trim and 16:9, 1:1, 9:16 aspect crop presets',
    'Pure TypeScript median-cut 256-color GIF89a LZW encoder',
    'Zero server uploads, zero file size limits, zero corner watermarks',
  ],
})

function computeCropDims(
  srcW: number,
  srcH: number,
  crop: CropPreset,
  outWidth: number,
): { sx: number; sy: number; sw: number; sh: number; w: number; h: number } {
  let sw = srcW
  let sh = srcH
  if (crop === '16:9') {
    const target = 16 / 9
    if (srcW / srcH > target) sw = Math.round(srcH * target)
    else sh = Math.round(srcW / target)
  } else if (crop === '1:1') {
    const side = Math.min(srcW, srcH)
    sw = side
    sh = side
  } else if (crop === '9:16') {
    const target = 9 / 16
    if (srcW / srcH > target) sw = Math.round(srcH * target)
    else sh = Math.round(srcW / target)
  }
  const sx = Math.floor((srcW - sw) / 2)
  const sy = Math.floor((srcH - sh) / 2)
  const w = Math.max(64, Math.min(outWidth, sw))
  const h = Math.max(64, Math.round((w * sh) / sw))
  return { sx, sy, sw, sh, w, h }
}

function generateSyntheticSampleGif(): Uint8Array {
  const w = 320
  const h = 180
  const frames: GifFrameInput[] = []
  const total = 18
  for (let f = 0; f < total; f++) {
    const rgba = new Uint8ClampedArray(w * h * 4)
    const cx = 50 + (f / (total - 1)) * (w - 100)
    const cy = h / 2 + Math.sin((f / total) * Math.PI * 2) * 32
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const off = (y * w + x) * 4
        const dist = Math.hypot(x - cx, y - cy)
        if (dist < 26) {
          rgba[off] = 16
          rgba[off + 1] = 185
          rgba[off + 2] = 129
        } else {
          rgba[off] = 15
          rgba[off + 1] = 23 + Math.round((y / h) * 20)
          rgba[off + 2] = 42
        }
        rgba[off + 3] = 255
      }
    }
    frames.push({ rgba })
  }
  return encodeGifFromRgbaFrames(frames, w, h, { delayCs: 7, maxColors: 64 })
}

export function GifClipMaker() {
  usePageMeta(PAGE_META.gifClipMaker)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState('')
  const [duration, setDuration] = useState(0)
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 })

  const [trimStart, setTrimStart] = useState(0)
  const [trimEnd, setTrimEnd] = useState(0)
  const [crop, setCrop] = useState<CropPreset>('original')
  const [outWidth, setOutWidth] = useState(640)
  const [fps, setFps] = useState(12)
  const [maxColors, setMaxColors] = useState(128)

  const [progress, setProgress] = useState<number | null>(null)
  const [gifUrl, setGifUrl] = useState<string | null>(null)
  const [gifBytes, setGifBytes] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl)
      if (gifUrl) URL.revokeObjectURL(gifUrl)
    }
  }, [videoUrl, gifUrl])

  const handleVideoPick = (file: File | undefined) => {
    if (!file) return
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    if (gifUrl) URL.revokeObjectURL(gifUrl)
    setGifUrl(null)
    setGifBytes(0)
    setError(null)
    setFileName(file.name)
    setVideoUrl(URL.createObjectURL(file))
  }

  const handleLoadSampleGif = () => {
    if (gifUrl) URL.revokeObjectURL(gifUrl)
    setError(null)
    const bytes = generateSyntheticSampleGif()
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' })
    setGifUrl(URL.createObjectURL(blob))
    setGifBytes(bytes.length)
    setFileName('sample-loop')
  }

  const handleClear = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    if (gifUrl) URL.revokeObjectURL(gifUrl)
    setVideoUrl(null)
    setGifUrl(null)
    setGifBytes(0)
    setFileName('')
    setDuration(0)
    setError(null)
    setProgress(null)
  }

  const handleEncodeGif = async () => {
    const video = videoRef.current
    if (!video || !videoUrl || trimEnd <= trimStart) return
    setError(null)
    setProgress(0)

    try {
      const srcW = video.videoWidth || 640
      const srcH = video.videoHeight || 360
      const { sx, sy, sw, sh, w, h } = computeCropDims(srcW, srcH, crop, outWidth)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) throw new Error('Canvas 2D context unavailable')

      const span = trimEnd - trimStart
      const totalFrames = Math.max(2, Math.min(240, Math.round(span * fps)))
      const frames: GifFrameInput[] = []

      for (let i = 0; i < totalFrames; i++) {
        const t = trimStart + (i / Math.max(1, totalFrames - 1)) * span
        await new Promise<void>((resolve, reject) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked)
            video.removeEventListener('error', onErr)
            resolve()
          }
          const onErr = () => {
            video.removeEventListener('seeked', onSeeked)
            video.removeEventListener('error', onErr)
            reject(new Error('Failed while seeking video frame'))
          }
          video.addEventListener('seeked', onSeeked)
          video.addEventListener('error', onErr)
          video.currentTime = Math.min(duration - 0.01, Math.max(0, t))
        })

        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h)
        const imgData = ctx.getImageData(0, 0, w, h)
        frames.push({ rgba: new Uint8ClampedArray(imgData.data) })
        setProgress(Math.round(((i + 1) / totalFrames) * 85))
      }

      const bytes = encodeGifFromRgbaFrames(frames, w, h, {
        delayCs: Math.max(2, Math.round(100 / fps)),
        maxColors,
      })
      if (gifUrl) URL.revokeObjectURL(gifUrl)
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' })
      setGifUrl(URL.createObjectURL(blob))
      setGifBytes(bytes.length)
      setProgress(100)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to encode GIF')
    } finally {
      setTimeout(() => setProgress(null), 600)
    }
  }

  const hasMedia = Boolean(videoUrl || gifUrl)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="gif-maker-app-schema" data={APP_SCHEMA} />
      <JsonLd id="gif-maker-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Video to GIF & Trimmer' }]} />

      <ToolHeader
        title="Browser Video-to-GIF"
        highlight="& Clip Trimmer"
        description="Trim MP4, WebM, and MOV recordings, crop to 16:9 / 1:1 / 9:16, tune FPS & palette colors, and encode clean animated GIFs in your browser with zero watermarks or upload limits."
        badges={[
          { icon: Film, label: 'Zero watermarks' },
          { icon: Lock, label: 'No cloud uploads' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Load local video', active: !hasMedia, done: hasMedia },
            {
              label: '2. Trim, crop & encode GIF',
              active: Boolean(videoUrl) && !gifUrl,
              done: Boolean(gifUrl),
            },
            { label: '3. Preview & download', active: Boolean(gifUrl), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Select Local Video File"
          icon={Upload}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleLoadSampleGif}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Demo Sample GIF
              </button>
              {hasMedia ? (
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
              {fileName ? `Loaded: ${fileName}` : 'Choose an MP4, WebM, or MOV video file'}
            </span>
            <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Decoded natively in your browser · No 100 MB upload caps
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={(e) => handleVideoPick(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {error ? (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          ) : null}
        </Panel>

        {videoUrl ? (
          <>
            <StatStrip
              items={[
                { label: 'Source Resolution', value: dims.w ? `${dims.w}×${dims.h}` : 'Loading...' },
                { label: 'Trim Length', value: `${Math.max(0, trimEnd - trimStart).toFixed(1)} s` },
                { label: 'Target FPS', value: `${fps} fps` },
                { label: 'Palette', value: `${maxColors} colors` },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Source Preview" icon={Film}>
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    controls
                    playsInline
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget
                      setDuration(v.duration)
                      setDims({ w: v.videoWidth, h: v.videoHeight })
                      setTrimStart(0)
                      setTrimEnd(Number(Math.min(v.duration, 8).toFixed(1)))
                    }}
                    className="max-h-[300px] w-full rounded-lg bg-slate-950"
                  />
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel title="Step 2 · Trim, Crop & Encode Settings" icon={Scissors}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Start Time ({trimStart.toFixed(1)}s)
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(0.5, duration - 0.2)}
                        step={0.1}
                        value={trimStart}
                        onChange={(e) => setTrimStart(Math.min(Number(e.target.value), trimEnd - 0.2))}
                        className="w-full accent-emerald-600"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        End Time ({trimEnd.toFixed(1)}s)
                      </span>
                      <input
                        type="range"
                        min={0.2}
                        max={Math.max(0.5, duration)}
                        step={0.1}
                        value={trimEnd}
                        onChange={(e) => setTrimEnd(Math.max(Number(e.target.value), trimStart + 0.2))}
                        className="w-full accent-emerald-600"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Aspect Crop
                      </span>
                      <select
                        value={crop}
                        onChange={(e) => setCrop(e.target.value as CropPreset)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="original">Original Aspect Ratio</option>
                        <option value="16:9">16:9 Widescreen</option>
                        <option value="1:1">1:1 Square</option>
                        <option value="9:16">9:16 Vertical</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Output Width
                      </span>
                      <select
                        value={outWidth}
                        onChange={(e) => setOutWidth(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value={480}>480 px (Lightest)</option>
                        <option value={640}>640 px (Balanced)</option>
                        <option value={720}>720 px (HD Docs)</option>
                        <option value={960}>960 px (Sharp UI)</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Frame Rate ({fps} FPS)
                      </span>
                      <input
                        type="range"
                        min={6}
                        max={20}
                        value={fps}
                        onChange={(e) => setFps(Number(e.target.value))}
                        className="w-full accent-emerald-600"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Palette Colors
                      </span>
                      <select
                        value={maxColors}
                        onChange={(e) => setMaxColors(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value={32}>32 Colors (Smallest file)</option>
                        <option value={64}>64 Colors</option>
                        <option value={128}>128 Colors (Recommended)</option>
                        <option value={256}>256 Colors (Richest color)</option>
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={progress !== null}
                    onClick={() => void handleEncodeGif()}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                  >
                    {progress !== null
                      ? `Encoding Local GIF (${progress}%)...`
                      : 'Encode Watermark-Free GIF'}
                  </button>
                </Panel>
              </div>
            </div>
          </>
        ) : null}

        {gifUrl ? (
          <Panel title="Step 3 · Encoded GIF Result (Zero Watermark)" icon={Download}>
            <div className="flex flex-col items-center gap-4">
              <img
                src={gifUrl}
                alt="Encoded animated GIF preview"
                className="max-h-[320px] rounded-xl border border-slate-200 shadow-sm dark:border-slate-700"
              />
              <a
                href={gifUrl}
                download={`${fileName.replace(/\.[^.]+$/, '') || 'clip'}.gif`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Download className="h-4 w-4" />
                Download Animated GIF ({(gifBytes / 1024).toFixed(1)} KB)
              </a>
            </div>
          </Panel>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Convert Video Clips to GIF Without Watermarks or Upload Caps"
        howToIntro="Sample frames and run median-cut GIF89a quantization directly inside your browser."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Video-to-GIF Questions"
        faqIntro="How local GIF encoding avoids upload queues and file-size walls."
        faqs={FAQ_ITEMS}
        toolId="gif-clip-maker"
        category="Data"
      />
    </div>
  )
}

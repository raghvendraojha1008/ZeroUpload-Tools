import { useEffect, useState } from 'react'
import { AlertCircle, AudioLines, Clock, Download, Lock, Scissors, Upload } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/audio-silence-trimmer/content'
import {
  DEFAULT_TRIM_OPTIONS,
  encodeWavPcm16,
  trimSilenceMono,
  type SilenceTrimOptions,
  type TrimResult,
} from '../features/audio-silence-trimmer/audio'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Local Audio Silence Trimmer & Normalizer',
  description:
    'Remove dead-air pauses and normalize audio loudness 100% in your browser using Web Audio API with zero minute limits and zero server uploads.',
  features: [
    'Configurable dB silence threshold, min pause duration, and speech padding',
    'Optional -1 dBFS peak loudness normalization',
    'Instant in-browser WAV export with zero minute quotas',
  ],
})

function mixDownToMono(audioBuffer: AudioBuffer): Float32Array {
  if (audioBuffer.numberOfChannels === 1) return audioBuffer.getChannelData(0)
  const len = audioBuffer.length
  const mono = new Float32Array(len)
  const chCount = audioBuffer.numberOfChannels
  for (let c = 0; c < chCount; c++) {
    const data = audioBuffer.getChannelData(c)
    for (let i = 0; i < len; i++) mono[i] += data[i] / chCount
  }
  return mono
}

export function AudioSilenceTrimmer() {
  usePageMeta(PAGE_META.audioSilenceTrimmer)

  const [monoSamples, setMonoSamples] = useState<Float32Array | null>(null)
  const [sampleRate, setSampleRate] = useState(44100)
  const [fileName, setFileName] = useState('trimmed-audio')
  const [options, setOptions] = useState<SilenceTrimOptions>(DEFAULT_TRIM_OPTIONS)
  const [result, setResult] = useState<TrimResult | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!monoSamples) return
    const trimmed = trimSilenceMono(monoSamples, sampleRate, options)
    setResult(trimmed)
    if (trimmed.samples.length === 0) {
      setPreviewUrl(null)
      return
    }
    const wav = encodeWavPcm16(trimmed.samples, sampleRate)
    const blob = new Blob([wav.buffer as ArrayBuffer], { type: 'audio/wav' })
    const url = URL.createObjectURL(blob)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [monoSamples, sampleRate, options])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const buf = await file.arrayBuffer()
      const ctx = new AudioContext()
      try {
        const decoded = await ctx.decodeAudioData(buf)
        setSampleRate(decoded.sampleRate)
        setMonoSamples(mixDownToMono(decoded))
        setFileName(file.name.replace(/\.[^.]+$/, '') + '-trimmed')
      } finally {
        await ctx.close()
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio file in browser')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="audio-silence-app-schema" data={APP_SCHEMA} />
      <JsonLd id="audio-silence-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Audio Silence Trimmer' }]} />

      <ToolHeader
        title="Unlimited Audio"
        highlight="Silence Trimmer"
        description="Strip dead-air pauses from podcasts, voiceovers, and lectures and normalize loudness 100% locally via Web Audio — zero minute caps, zero watermarks, zero uploads."
        badges={[
          { icon: AudioLines, label: 'No minute limits' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Load Audio File', done: Boolean(monoSamples), active: !monoSamples },
            { label: 'Tune Silence & Loudness', active: Boolean(monoSamples), done: Boolean(result) },
            { label: 'Preview & Export WAV', active: Boolean(previewUrl) },
          ]}
        />

        {result && (
          <StatStrip
            items={[
              {
                label: 'Original Length',
                value: `${result.originalDurationSec.toFixed(1)}s`,
                icon: Clock,
              },
              {
                label: 'Trimmed Length',
                value: `${result.trimmedDurationSec.toFixed(1)}s`,
                icon: Scissors,
                tone: 'ok',
              },
              {
                label: 'Dead Air Removed',
                value: `${result.removedSec.toFixed(1)}s (${result.keptSegments} clips)`,
                icon: AudioLines,
                tone: result.removedSec > 0 ? 'ok' : 'default',
              },
            ]}
          />
        )}

        <Panel title="1. Load Audio File" subtitle="MP3, WAV, M4A, OGG, or WebM — processed strictly on your device">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-950/60">
            <Upload className="mb-2 h-6 w-6 text-emerald-500" />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {busy ? 'Decoding audio waveform…' : monoSamples ? `Loaded: ${fileName} (click to replace)` : 'Click or drop any audio file here'}
            </span>
            <span className="mt-1 text-xs text-slate-500">Zero minute caps — runs via native Web Audio API</span>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </Panel>

        {monoSamples && (
          <Panel title="2. Silence & Loudness Controls" subtitle="Adjust sensitivity without re-uploading">
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              Threshold ({options.thresholdDb} dB):
              <input
                type="range"
                min={-60}
                max={-15}
                step={1}
                value={options.thresholdDb}
                onChange={(e) => setOptions((o) => ({ ...o, thresholdDb: Number(e.target.value) }))}
                className="accent-emerald-500"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              Min Silence (ms):
              <input
                type="number"
                min={100}
                max={3000}
                step={50}
                value={options.minSilenceMs}
                onChange={(e) => setOptions((o) => ({ ...o, minSilenceMs: Number(e.target.value) || 400 }))}
                className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              Padding (ms):
              <input
                type="number"
                min={0}
                max={500}
                step={20}
                value={options.paddingMs}
                onChange={(e) => setOptions((o) => ({ ...o, paddingMs: Number(e.target.value) || 0 }))}
                className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <Switch
              checked={options.normalizePeak}
              onChange={(v) => setOptions((o) => ({ ...o, normalizePeak: v }))}
              label="Normalize peak (-1 dB)"
            />
          </div>
        </Panel>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {previewUrl && (
          <Panel
            title="3. Trimmed Output Preview"
            subtitle="Ready to download as uncompressed 16-bit WAV"
            action={
              <a
                href={previewUrl}
                download={`${fileName}.wav`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download .wav
              </a>
            }
          >
            <audio controls src={previewUrl} className="w-full" />
          </Panel>
        )}
      </div>

      <ToolGuide
        toolId="audio-silence-trimmer"
        category="Text"
        howToTitle="How to remove silence from audio locally"
        howToIntro="Trim dead air and normalize speech loudness in seconds with zero uploads."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about silence thresholds, speech padding, and WAV export."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

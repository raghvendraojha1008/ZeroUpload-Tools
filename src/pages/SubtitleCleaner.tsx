import { useMemo, useState } from 'react'
import { Captions, Clock, Download, Lock, Sparkles, Upload } from 'lucide-react'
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
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/subtitle-cleaner/content'
import {
  DEFAULT_SUBTITLE_OPTIONS,
  cleanCues,
  formatSubtitles,
  parseSubtitles,
  type SubtitleCleanOptions,
  type SubtitleFormat,
} from '../features/subtitle-cleaner/subtitles'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_VTT = `WEBVTT

00:00:01.200 --> 00:00:04.500
<i>[Music playing]</i> Um, welcome back to the <b>local-first</b> demo!

00:00:04.500 --> 00:00:07.800
Uh, today we are converting captions cleanly.

00:00:04.500 --> 00:00:07.800
Uh, today we are converting captions cleanly.`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Subtitle Cleaner & SRT/VTT Converter',
  description:
    'Convert SRT, WebVTT (.vtt), YouTube SBV, and plain-text transcripts locally. Strip [Music] SDH tags, HTML styling, filler words, and shift subtitle timestamps.',
  features: [
    'Converts between SRT, WebVTT, SBV, and plain-text transcripts',
    'Strips SDH brackets, HTML tags, duplicate Whisper lines, and filler words',
    'Shifts all timestamps by +/- milliseconds with zero cue limits',
  ],
})

export function SubtitleCleaner() {
  usePageMeta(PAGE_META.subtitleCleaner)

  const [input, setInput] = useState('')
  const [format, setFormat] = useState<SubtitleFormat>('srt')
  const [options, setOptions] = useState<SubtitleCleanOptions>(DEFAULT_SUBTITLE_OPTIONS)

  const { rawCount, cleanedCount, output } = useMemo(() => {
    const parsed = parseSubtitles(input)
    const cleaned = cleanCues(parsed, options)
    return {
      rawCount: parsed.length,
      cleanedCount: cleaned.length,
      output: formatSubtitles(cleaned, format),
    }
  }, [input, options, format])

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return
    setInput(await file.text())
  }

  const handleDownload = () => {
    const ext = format.startsWith('txt') ? 'txt' : format
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cleaned-subtitles.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="subtitle-cleaner-app-schema" data={APP_SCHEMA} />
      <JsonLd id="subtitle-cleaner-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Subtitle Cleaner & Converter' }]} />

      <ToolHeader
        title="Subtitle Cleaner &"
        highlight="SRT/VTT Converter"
        description="Convert .srt, .vtt, and .sbv captions or turn messy Whisper subtitles into clean transcripts locally. Strip [Music] cues, HTML tags, duplicate lines, and shift timings with zero cue limits."
        badges={[
          { icon: Captions, label: 'SRT · VTT · SBV · TXT' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Paste or Load Subtitles', done: Boolean(input.trim()), active: !input.trim() },
            { label: 'Clean & Shift Timings', active: Boolean(input.trim()) },
            { label: 'Copy or Download', active: Boolean(output) },
          ]}
        />

        {input.trim() && (
          <StatStrip
            items={[
              { label: 'Parsed Cues', value: String(rawCount), icon: Captions },
              { label: 'Cleaned Cues', value: String(cleanedCount), icon: Sparkles, tone: 'ok' },
              {
                label: 'Time Shift',
                value: `${options.shiftMs >= 0 ? '+' : ''}${options.shiftMs} ms`,
                icon: Clock,
              },
            ]}
          />
        )}

        {input.trim() && (
          <Panel title="Cleanup, Sync & Output Format" subtitle="Unlimited cues — works on multi-hour transcripts">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5">
              <Switch
                checked={options.stripHtmlTags}
                onChange={(v) => setOptions((o) => ({ ...o, stripHtmlTags: v }))}
                label="Strip HTML tags"
              />
              <Switch
                checked={options.stripSdhBrackets}
                onChange={(v) => setOptions((o) => ({ ...o, stripSdhBrackets: v }))}
                label="Strip [Music] SDH"
              />
              <Switch
                checked={options.stripFillerWords}
                onChange={(v) => setOptions((o) => ({ ...o, stripFillerWords: v }))}
                label="Strip uh/um fillers"
              />
              <Switch
                checked={options.dedupeAdjacent}
                onChange={(v) => setOptions((o) => ({ ...o, dedupeAdjacent: v }))}
                label="Dedupe Whisper lines"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                Output:
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as SubtitleFormat)}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="srt">SRT (.srt)</option>
                  <option value="vtt">WebVTT (.vtt)</option>
                  <option value="sbv">YouTube SBV (.sbv)</option>
                  <option value="txt-paragraphs">Clean Transcript (Paragraph)</option>
                  <option value="txt-lines">Clean Transcript (Lines)</option>
                  <option value="txt-timestamped">Timestamped Transcript</option>
                </select>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                Shift ms:
                <input
                  type="number"
                  step={100}
                  value={options.shiftMs}
                  onChange={(e) => setOptions((o) => ({ ...o, shiftMs: Number(e.target.value) || 0 }))}
                  className="w-24 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </label>

              <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Load .srt / .vtt / .sbv
                <input
                  type="file"
                  accept=".srt,.vtt,.sbv,.txt"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        </Panel>
        )}

        <div className={`grid gap-4 ${output ? 'lg:grid-cols-2' : ''}`}>
          <Panel
            title="Input Subtitles"
            subtitle="Paste SRT, VTT, or SBV"
            action={
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
                  <Upload className="h-3.5 w-3.5" />
                  Upload File
                  <input
                    type="file"
                    accept=".srt,.vtt,.sbv,.txt"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setInput(SAMPLE_VTT)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Sample
                </button>
                {input && (
                  <button
                    type="button"
                    onClick={() => setInput('')}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            }
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={15}
              spellCheck={false}
              placeholder="Paste .srt, .vtt, or .sbv subtitle text here or upload a file above..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          {output && (
          <Panel
            title="Cleaned Output"
            subtitle={`Formatted as ${format.toUpperCase()}`}
            action={
              <div className="flex items-center gap-2">
                <CopyButton value={output} label="Copy" />
                <button
                  type="button"
                  disabled={!output}
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            }
          >
            <textarea
              readOnly
              value={output}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
          )}
        </div>

        <PipelineBar
          targets={[{ label: 'Count Tokens in LLM Counter', to: '/tools/llm-token-counter', payload: output }]}
        />
      </div>

      <ToolGuide
        toolId="subtitle-cleaner"
        category="Text"
        howToTitle="How to clean and convert subtitles locally"
        howToIntro="Convert SRT, VTT, and Whisper transcripts without uploading video or audio files."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about SRT/VTT conversion, timestamp shifting, and Whisper cleanup."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

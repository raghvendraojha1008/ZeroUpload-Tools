/**
 * Pure TypeScript Subtitle & Whisper Transcript Cleaner / Converter.
 * Supports SRT, WebVTT (.vtt), YouTube (.sbv), and clean plain-text exports.
 */

export type SubtitleFormat = 'srt' | 'vtt' | 'sbv' | 'txt-paragraphs' | 'txt-lines' | 'txt-timestamped'

export interface SubtitleCue {
  index: number
  startMs: number
  endMs: number
  text: string
}

export interface SubtitleCleanOptions {
  stripHtmlTags: boolean
  stripSdhBrackets: boolean
  stripFillerWords: boolean
  dedupeAdjacent: boolean
  shiftMs: number
}

export const DEFAULT_SUBTITLE_OPTIONS: SubtitleCleanOptions = {
  stripHtmlTags: true,
  stripSdhBrackets: true,
  stripFillerWords: false,
  dedupeAdjacent: true,
  shiftMs: 0,
}

export function parseTimestampMs(raw: string): number {
  const clean = raw.trim().replace(',', '.')
  const parts = clean.split(':')
  let hours = 0
  let mins = 0
  let secs = 0
  if (parts.length === 3) {
    hours = Number(parts[0])
    mins = Number(parts[1])
    secs = Number(parts[2])
  } else if (parts.length === 2) {
    mins = Number(parts[0])
    secs = Number(parts[1])
  } else {
    secs = Number(parts[0])
  }
  if (![hours, mins, secs].every(Number.isFinite)) return 0
  return Math.max(0, Math.round((hours * 3600 + mins * 60 + secs) * 1000))
}

export function formatTimestampMs(ms: number, sep: ',' | '.' = ','): string {
  const clamped = Math.max(0, Math.round(ms))
  const hours = Math.floor(clamped / 3_600_000)
  const mins = Math.floor((clamped % 3_600_000) / 60_000)
  const secs = Math.floor((clamped % 60_000) / 1000)
  const millis = clamped % 1000
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}${sep}${String(millis).padStart(3, '0')}`
}

export function parseSubtitles(raw: string): SubtitleCue[] {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim()
  if (!normalized) return []

  const blocks = normalized
    .replace(/^WEBVTT[^\n]*\n+/i, '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  const cues: SubtitleCue[] = []
  let idx = 1

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trimEnd())
    if (lines[0]?.startsWith('NOTE') || lines[0]?.startsWith('STYLE')) continue

    const timeLineIdx = lines.findIndex((l) => l.includes('-->') || /^\d+:\d{2}:\d{2}\.\d+,\d+:\d{2}:\d{2}\.\d+/.test(l))
    if (timeLineIdx === -1) continue

    const timeLine = lines[timeLineIdx]
    let startMs = 0
    let endMs = 0

    if (timeLine.includes('-->')) {
      const [left, right] = timeLine.split('-->')
      startMs = parseTimestampMs(left)
      endMs = parseTimestampMs((right ?? '').trim().split(/\s+/)[0] ?? '')
    } else {
      const [left, right] = timeLine.split(',')
      startMs = parseTimestampMs(left)
      endMs = parseTimestampMs(right ?? '')
    }

    const text = lines.slice(timeLineIdx + 1).join('\n').trim()
    cues.push({ index: idx++, startMs, endMs, text })
  }

  return cues
}

export function cleanCues(cues: SubtitleCue[], options: SubtitleCleanOptions): SubtitleCue[] {
  const out: SubtitleCue[] = []

  for (const cue of cues) {
    let text = cue.text
    if (options.stripHtmlTags) {
      text = text.replace(/<[^>]+>/g, '').replace(/\{\\[^}]+\}/g, '')
    }
    if (options.stripSdhBrackets) {
      text = text
        .replace(/\[[^\]]*\]/g, '')
        .replace(/\([^)]*(?:music|applause|laughter|sigh|cough|cheering|noise)[^)]*\)/gi, '')
        .replace(/[♪♫]+/g, '')
    }
    if (options.stripFillerWords) {
      text = text.replace(/\b(?:uh+|um+|er+|ah+)\b[,.]?/gi, '')
    }

    text = text
      .split('\n')
      .map((l) => l.replace(/\s{2,}/g, ' ').trim())
      .filter(Boolean)
      .join('\n')
      .trim()

    if (!text) continue

    const startMs = Math.max(0, cue.startMs + options.shiftMs)
    const endMs = Math.max(startMs, cue.endMs + options.shiftMs)

    if (options.dedupeAdjacent && out.length > 0 && out[out.length - 1].text === text) {
      out[out.length - 1].endMs = Math.max(out[out.length - 1].endMs, endMs)
      continue
    }

    out.push({ index: out.length + 1, startMs, endMs, text })
  }

  return out
}

export function formatSubtitles(cues: SubtitleCue[], format: SubtitleFormat): string {
  if (cues.length === 0) return ''

  if (format === 'srt') {
    return cues
      .map((c, i) => `${i + 1}\n${formatTimestampMs(c.startMs, ',')} --> ${formatTimestampMs(c.endMs, ',')}\n${c.text}`)
      .join('\n\n')
  }

  if (format === 'vtt') {
    const body = cues
      .map((c) => `${formatTimestampMs(c.startMs, '.')} --> ${formatTimestampMs(c.endMs, '.')}\n${c.text}`)
      .join('\n\n')
    return `WEBVTT\n\n${body}`
  }

  if (format === 'sbv') {
    return cues
      .map((c) => `${formatTimestampMs(c.startMs, '.')},${formatTimestampMs(c.endMs, '.')}\n${c.text}`)
      .join('\n\n')
  }

  if (format === 'txt-timestamped') {
    return cues
      .map((c) => `[${formatTimestampMs(c.startMs, '.').slice(0, 8)}] ${c.text.replace(/\n+/g, ' ')}`)
      .join('\n')
  }

  if (format === 'txt-lines') {
    return cues.map((c) => c.text.replace(/\n+/g, ' ')).join('\n')
  }

  return cues.map((c) => c.text.replace(/\n+/g, ' ')).join(' ')
}

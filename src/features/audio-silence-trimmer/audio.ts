/**
 * Pure TypeScript audio silence detection, peak normalization, and 16-bit PCM WAV encoding.
 * Runs in both browser Web Audio and Node unit tests with zero external dependencies.
 */

export interface SilenceTrimOptions {
  thresholdDb: number
  minSilenceMs: number
  paddingMs: number
  normalizePeak: boolean
}

export const DEFAULT_TRIM_OPTIONS: SilenceTrimOptions = {
  thresholdDb: -35,
  minSilenceMs: 400,
  paddingMs: 80,
  normalizePeak: true,
}

export interface TrimResult {
  samples: Float32Array
  originalDurationSec: number
  trimmedDurationSec: number
  removedSec: number
  keptSegments: number
}

export function dbToAmplitude(db: number): number {
  return 10 ** (db / 20)
}

export function trimSilenceMono(
  input: Float32Array,
  sampleRate: number,
  options: SilenceTrimOptions = DEFAULT_TRIM_OPTIONS,
): TrimResult {
  if (input.length === 0 || sampleRate <= 0) {
    return {
      samples: new Float32Array(0),
      originalDurationSec: 0,
      trimmedDurationSec: 0,
      removedSec: 0,
      keptSegments: 0,
    }
  }

  const threshold = dbToAmplitude(options.thresholdDb)
  const windowSize = Math.max(1, Math.floor((sampleRate * 20) / 1000)) // 20ms RMS/peak windows
  const minSilentWindows = Math.max(1, Math.floor(options.minSilenceMs / 20))
  const padSamples = Math.floor((sampleRate * options.paddingMs) / 1000)

  const totalWindows = Math.ceil(input.length / windowSize)
  const isLoudWindow = new Uint8Array(totalWindows)

  for (let w = 0; w < totalWindows; w++) {
    const start = w * windowSize
    const end = Math.min(input.length, start + windowSize)
    let peak = 0
    for (let i = start; i < end; i++) {
      const a = Math.abs(input[i])
      if (a > peak) peak = a
    }
    if (peak >= threshold) isLoudWindow[w] = 1
  }

  // Bridge short silent gaps (< minSilentWindows) inside speech
  let i = 0
  while (i < totalWindows) {
    if (isLoudWindow[i] === 0) {
      let j = i
      while (j < totalWindows && isLoudWindow[j] === 0) j++
      const gapLen = j - i
      const hasLoudBefore = i > 0
      const hasLoudAfter = j < totalWindows
      if (hasLoudBefore && hasLoudAfter && gapLen < minSilentWindows) {
        for (let k = i; k < j; k++) isLoudWindow[k] = 1
      }
      i = j
    } else {
      i++
    }
  }

  // Collect sample ranges with padding
  const ranges: Array<[number, number]> = []
  let w = 0
  while (w < totalWindows) {
    if (isLoudWindow[w] === 1) {
      let endW = w
      while (endW < totalWindows && isLoudWindow[endW] === 1) endW++
      const sStart = Math.max(0, w * windowSize - padSamples)
      const sEnd = Math.min(input.length, endW * windowSize + padSamples)
      const prev = ranges[ranges.length - 1]
      if (prev && sStart <= prev[1]) {
        prev[1] = Math.max(prev[1], sEnd)
      } else {
        ranges.push([sStart, sEnd])
      }
      w = endW
    } else {
      w++
    }
  }

  const totalOut = ranges.reduce((acc, [s, e]) => acc + (e - s), 0)
  const out = new Float32Array(totalOut)
  let offset = 0
  for (const [s, e] of ranges) {
    out.set(input.subarray(s, e), offset)
    offset += e - s
  }

  if (options.normalizePeak && out.length > 0) {
    let maxPeak = 0
    for (let k = 0; k < out.length; k++) {
      const a = Math.abs(out[k])
      if (a > maxPeak) maxPeak = a
    }
    if (maxPeak > 0.001) {
      const target = dbToAmplitude(-1) // -1 dBFS
      const gain = target / maxPeak
      for (let k = 0; k < out.length; k++) out[k] = Math.max(-1, Math.min(1, out[k] * gain))
    }
  }

  const originalDurationSec = input.length / sampleRate
  const trimmedDurationSec = out.length / sampleRate

  return {
    samples: out,
    originalDurationSec,
    trimmedDurationSec,
    removedSec: Math.max(0, originalDurationSec - trimmedDurationSec),
    keptSegments: ranges.length,
  }
}

export function encodeWavPcm16(samples: Float32Array, sampleRate: number): Uint8Array {
  const numChannels = 1
  const bitsPerSample = 16
  const dataBytes = samples.length * 2
  const buffer = new ArrayBuffer(44 + dataBytes)
  const view = new DataView(buffer)

  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i))
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataBytes, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true) // PCM format
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true)
  view.setUint16(32, numChannels * (bitsPerSample / 8), true)
  view.setUint16(34, bitsPerSample, true)
  writeStr(36, 'data')
  view.setUint32(40, dataBytes, true)

  let offset = 44
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true)
    offset += 2
  }

  return new Uint8Array(buffer)
}

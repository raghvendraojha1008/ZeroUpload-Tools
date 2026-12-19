/**
 * Pure-JS local LLM token & cost estimator.
 * Approximates cl100k_base / o200k_base BPE tokenization without shipping a 2 MB WASM binary.
 */

export interface LlmModelSpec {
  id: string
  name: string
  provider: string
  contextWindow: number
  inputPer1M: number
  outputPer1M: number
}

export const LLM_MODELS: LlmModelSpec[] = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', contextWindow: 128_000, inputPer1M: 2.5, outputPer1M: 10.0 },
  { id: 'gpt-4o-mini', name: 'GPT-4o mini', provider: 'OpenAI', contextWindow: 128_000, inputPer1M: 0.15, outputPer1M: 0.6 },
  { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'Anthropic', contextWindow: 200_000, inputPer1M: 3.0, outputPer1M: 15.0 },
  { id: 'gemini-2-5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', contextWindow: 1_000_000, inputPer1M: 1.25, outputPer1M: 10.0 },
  { id: 'gemini-2-5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', contextWindow: 1_000_000, inputPer1M: 0.15, outputPer1M: 0.6 },
  { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek', contextWindow: 64_000, inputPer1M: 0.55, outputPer1M: 2.19 },
]

export interface TokenAnalysis {
  tokens: number
  characters: number
  words: number
  lines: number
  charsPerToken: number
  segments: string[]
}

/**
 * Splits text into BPE-like chunks: leading-space words, numbers (up to 3 digits per token),
 * punctuation/symbols, newlines, and non-ASCII characters.
 */
export function analyzeTokens(text: string): TokenAnalysis {
  if (!text) {
    return { tokens: 0, characters: 0, words: 0, lines: 0, charsPerToken: 0, segments: [] }
  }

  const rawChunks = text.match(/ ?[A-Za-z]+|\d{1,3}| ?[^\sA-Za-z0-9\n]+|\r?\n|\s+/g) ?? []
  const segments: string[] = []

  for (const chunk of rawChunks) {
    if (/^\s+$/.test(chunk) && !chunk.includes('\n')) {
      // Spaces are mostly merged with next word; long indentation costs ~1 token per 4 spaces
      if (chunk.length >= 4) {
        const count = Math.ceil(chunk.length / 4)
        for (let i = 0; i < count; i++) segments.push(chunk.slice(i * 4, (i + 1) * 4))
      }
      continue
    }
    if (chunk.length <= 6) {
      segments.push(chunk)
    } else {
      // Long words/identifiers split roughly every 4-5 characters in BPE
      for (let i = 0; i < chunk.length; i += 5) {
        segments.push(chunk.slice(i, i + 5))
      }
    }
  }

  const tokens = segments.length
  const characters = text.length
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const lines = text.split(/\r?\n/).length
  const charsPerToken = tokens > 0 ? Number((characters / tokens).toFixed(2)) : 0

  return { tokens, characters, words, lines, charsPerToken, segments }
}

export function estimateModelCostUsd(tokens: number, pricePer1M: number): number {
  return (tokens / 1_000_000) * pricePer1M
}

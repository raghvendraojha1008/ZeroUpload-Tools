/**
 * Reversible Prompt PII Vault:
 * Scrubs emails, JWTs, API keys/tokens, IPv4s, phone numbers, card numbers,
 * and custom sensitive terms into deterministic placeholders ([EMAIL_1], [KEY_1]),
 * then restores original values in the LLM's reply locally.
 */

export interface VaultEntry {
  placeholder: string
  category: string
  original: string
}

export interface ScrubOptions {
  emails: boolean
  secretsAndJwts: boolean
  ips: boolean
  phones: boolean
  cards: boolean
  customTerms: string[]
}

export const DEFAULT_SCRUB_OPTIONS: ScrubOptions = {
  emails: true,
  secretsAndJwts: true,
  ips: true,
  phones: true,
  cards: true,
  customTerms: [],
}

export interface ScrubResult {
  sanitized: string
  entries: VaultEntry[]
}

export function scrubPromptPii(input: string, options: ScrubOptions = DEFAULT_SCRUB_OPTIONS): ScrubResult {
  if (!input) return { sanitized: '', entries: [] }

  const valueToPlaceholder = new Map<string, VaultEntry>()
  const categoryCounters = new Map<string, number>()

  function getOrCreatePlaceholder(original: string, category: string): string {
    const existing = valueToPlaceholder.get(original)
    if (existing) return existing.placeholder
    const next = (categoryCounters.get(category) ?? 0) + 1
    categoryCounters.set(category, next)
    const placeholder = `[${category}_${next}]`
    valueToPlaceholder.set(original, { placeholder, category, original })
    return placeholder
  }

  let out = input

  // 1. Custom terms first (longest first so substrings don't collide)
  const cleanTerms = options.customTerms
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length)

  for (const term of cleanTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    out = out.replace(new RegExp(escaped, 'g'), (match) => getOrCreatePlaceholder(match, 'TERM'))
  }

  // 2. JWTs and common API keys / Bearer tokens
  if (options.secretsAndJwts) {
    out = out.replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b/g, (m) =>
      getOrCreatePlaceholder(m, 'JWT'),
    )
    out = out.replace(
      /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{25,})\b/g,
      (m) => getOrCreatePlaceholder(m, 'KEY'),
    )
    out = out.replace(/\b(Bearer\s+)([A-Za-z0-9._-]{16,})/gi, (_m, prefix, token) => {
      return `${prefix}${getOrCreatePlaceholder(token, 'TOKEN')}`
    })
  }

  // 3. Emails
  if (options.emails) {
    out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, (m) =>
      getOrCreatePlaceholder(m, 'EMAIL'),
    )
  }

  // 4. Credit card numbers (13-19 digits with optional spaces/hyphens)
  if (options.cards) {
    out = out.replace(/\b(?:\d[ -]*?){13,19}\b/g, (m) => {
      const digits = m.replace(/\D/g, '')
      if (digits.length < 13 || digits.length > 19) return m
      return getOrCreatePlaceholder(m, 'CARD')
    })
  }

  // 5. IPv4 addresses
  if (options.ips) {
    out = out.replace(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, (m) =>
      getOrCreatePlaceholder(m, 'IP'),
    )
  }

  // 6. Phone numbers
  if (options.phones) {
    out = out.replace(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, (m) =>
      getOrCreatePlaceholder(m, 'PHONE'),
    )
  }

  return {
    sanitized: out,
    entries: Array.from(valueToPlaceholder.values()),
  }
}

export function restorePromptPii(llmReply: string, entries: VaultEntry[]): string {
  if (!llmReply || entries.length === 0) return llmReply
  let out = llmReply
  for (const entry of entries) {
    out = out.split(entry.placeholder).join(entry.original)
  }
  return out
}

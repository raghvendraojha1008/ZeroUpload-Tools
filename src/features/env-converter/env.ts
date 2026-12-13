export type EnvOutputFormat = 'example' | 'json' | 'yaml' | 'typescript' | 'zod'

export interface EnvEntry {
  key: string
  value: string
  comment?: string
  isSecretLike: boolean
  isEmpty: boolean
}

export interface EnvParseResult {
  entries: EnvEntry[]
  duplicates: string[]
  secretCount: number
  emptyCount: number
}

const SECRET_KEY_PATTERN = /(key|secret|token|pass|pwd|auth|jwt|dsn|uri|url|salt|private|cert|webhook|sid)/i

function isSecretKey(key: string, value: string): boolean {
  if (!value) return false
  if (/^(sk_|pk_|whsec_|ghp_|gho_|xox[bap]-|AIza|AKIA|eyJ)/.test(value)) return true
  return SECRET_KEY_PATTERN.test(key)
}

function unquote(raw: string): string {
  const trimmed = raw.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    const inner = trimmed.slice(1, -1)
    if (trimmed.startsWith('"')) {
      return inner.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\"/g, '"')
    }
    return inner
  }
  // Strip inline comment only when unquoted
  const hashIdx = trimmed.indexOf(' #')
  return hashIdx >= 0 ? trimmed.slice(0, hashIdx).trim() : trimmed
}

export function parseEnv(raw: string): EnvParseResult {
  const lines = raw.split(/\r?\n/)
  const entries: EnvEntry[] = []
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  let pendingComment: string | undefined

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) {
      pendingComment = undefined
      continue
    }
    if (line.startsWith('#')) {
      pendingComment = line.replace(/^#\s*/, '')
      continue
    }

    const cleaned = line.replace(/^export\s+/, '')
    const eqIdx = cleaned.indexOf('=')
    if (eqIdx <= 0) continue

    const key = cleaned.slice(0, eqIdx).trim()
    let rawVal = cleaned.slice(eqIdx + 1).trim()

    // Support multiline double-quoted values
    if (rawVal.startsWith('"') && !rawVal.slice(1).includes('"')) {
      const parts = [rawVal]
      while (i + 1 < lines.length) {
        i++
        parts.push(lines[i])
        if (lines[i].trim().endsWith('"')) break
      }
      rawVal = parts.join('\n')
    }

    const value = unquote(rawVal)
    if (seen.has(key)) duplicates.add(key)
    seen.add(key)

    entries.push({
      key,
      value,
      comment: pendingComment,
      isSecretLike: isSecretKey(key, value),
      isEmpty: value.length === 0,
    })
    pendingComment = undefined
  }

  return {
    entries,
    duplicates: [...duplicates],
    secretCount: entries.filter((e) => e.isSecretLike).length,
    emptyCount: entries.filter((e) => e.isEmpty).length,
  }
}

export function formatEnvOutput(
  parsed: EnvParseResult,
  format: EnvOutputFormat,
  options: { maskAllValues?: boolean; includeComments?: boolean } = {},
): string {
  const { entries } = parsed
  if (entries.length === 0) return ''

  switch (format) {
    case 'example': {
      return entries
        .map((e) => {
          const prefix = options.includeComments && e.comment ? `# ${e.comment}\n` : ''
          const shouldMask = options.maskAllValues || e.isSecretLike
          const placeholder = shouldMask
            ? e.value
              ? `your_${e.key.toLowerCase()}_here`
              : ''
            : e.value.includes(' ')
              ? `"${e.value}"`
              : e.value
          return `${prefix}${e.key}=${placeholder}`
        })
        .join('\n')
    }
    case 'json': {
      const obj: Record<string, string> = {}
      for (const e of entries) obj[e.key] = e.value
      return JSON.stringify(obj, null, 2)
    }
    case 'yaml': {
      const lines = ['environment:']
      for (const e of entries) {
        const safe = /[:#{}[\],&*?|<>=!%@`"\n]/.test(e.value) || e.value === ''
          ? JSON.stringify(e.value)
          : e.value
        lines.push(`  ${e.key}: ${safe}`)
      }
      return lines.join('\n')
    }
    case 'typescript': {
      const lines = ['export interface EnvConfig {']
      for (const e of entries) {
        const opt = e.isEmpty ? '?' : ''
        lines.push(`  readonly ${e.key}${opt}: string;`)
      }
      lines.push('}')
      return lines.join('\n')
    }
    case 'zod': {
      const lines = ["import { z } from 'zod';", '', 'export const envSchema = z.object({']
      for (const e of entries) {
        let rule = 'z.string()'
        if (/^(true|false)$/i.test(e.value)) rule = "z.enum(['true', 'false'])"
        else if (/^\d+$/.test(e.value)) rule = 'z.coerce.number()'
        else if (/^https?:\/\//i.test(e.value)) rule = 'z.string().url()'
        else if (!e.isEmpty) rule = 'z.string().min(1)'
        else rule = 'z.string().optional()'
        lines.push(`  ${e.key}: ${rule},`)
      }
      lines.push('});', '', 'export type Env = z.infer<typeof envSchema>;')
      return lines.join('\n')
    }
  }
}

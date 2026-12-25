/**
 * Pure TypeScript Resume Bullet Impact & Action-Verb Analyzer.
 */

const STRONG_VERBS = new Set([
  'accelerated', 'architected', 'automated', 'built', 'consolidated', 'created', 'cut', 'decreased',
  'delivered', 'designed', 'developed', 'directed', 'doubled', 'drove', 'eliminated', 'engineered',
  'established', 'expanded', 'founded', 'generated', 'grew', 'implemented', 'improved', 'increased',
  'initiated', 'launched', 'led', 'migrated', 'modernized', 'negotiated', 'optimized', 'orchestrated',
  'overhauled', 'pioneered', 'reduced', 'refactored', 'rebuilt', 'resolved', 'scaled', 'shipped',
  'simplified', 'spearheaded', 'standardized', 'streamlined', 'transformed', 'tripled', 'unified',
])

const WEAK_PHRASES = [
  'responsible for',
  'helped with',
  'worked on',
  'assisted with',
  'tasked with',
  'duties included',
  'participated in',
  'handled',
]

export interface BulletAudit {
  text: string
  wordCount: number
  hasStrongVerb: boolean
  hasMetric: boolean
  weakPhrase: string | null
  score: number
  suggestions: string[]
}

export interface ResumeBulletReport {
  bullets: BulletAudit[]
  avgScore: number
  quantifiedCount: number
  strongVerbCount: number
  weakCount: number
}

export function analyzeResumeBullets(rawText: string): ResumeBulletReport {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•]\s*/, '').trim())
    .filter((l) => l.length > 0)

  const bullets: BulletAudit[] = lines.map((text) => {
    const lower = text.toLowerCase()
    const firstWord = (lower.match(/^[a-z]+/) ?? [''])[0]
    const hasStrongVerb = STRONG_VERBS.has(firstWord)
    const hasMetric = /(?:\d+%|\$\d+|\d+[kmb+x]\b|\b\d{2,}\b)/i.test(text)
    const weakPhrase = WEAK_PHRASES.find((p) => lower.includes(p)) ?? null
    const wordCount = text.split(/\s+/).length

    const suggestions: string[] = []
    if (!hasStrongVerb) suggestions.push(`Start with a strong action verb (instead of "${firstWord || 'passive phrasing'}")`)
    if (weakPhrase) suggestions.push(`Replace weak phrase "${weakPhrase}" with direct ownership`)
    if (!hasMetric) suggestions.push('Add a measurable outcome (%, $, time saved, or scale)')
    if (wordCount > 32) suggestions.push('Tighten below ~30 words for faster recruiter scanning')

    let score = 40
    if (hasStrongVerb) score += 25
    if (hasMetric) score += 30
    if (!weakPhrase) score += 5
    if (wordCount > 32) score -= 10
    score = Math.max(0, Math.min(100, score))

    return { text, wordCount, hasStrongVerb, hasMetric, weakPhrase, score, suggestions }
  })

  const avgScore =
    bullets.length > 0 ? Math.round(bullets.reduce((a, b) => a + b.score, 0) / bullets.length) : 0
  const quantifiedCount = bullets.filter((b) => b.hasMetric).length
  const strongVerbCount = bullets.filter((b) => b.hasStrongVerb).length
  const weakCount = bullets.filter((b) => b.weakPhrase !== null).length

  return { bullets, avgScore, quantifiedCount, strongVerbCount, weakCount }
}

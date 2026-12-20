/**
 * Pure TypeScript ATS Resume Keyword & Job-Match Analyzer.
 * Gives exact keyword frequency gaps, missing terms, and ATS plain-text preview.
 */

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'you', 'your', 'will', 'have', 'has',
  'our', 'who', 'what', 'when', 'where', 'which', 'their', 'they', 'them', 'been', 'being', 'into',
  'over', 'under', 'such', 'than', 'then', 'also', 'more', 'most', 'some', 'any', 'all', 'not',
  'but', 'can', 'may', 'should', 'would', 'could', 'about', 'across', 'work', 'working', 'team',
  'years', 'year', 'experience', 'role', 'responsibilities', 'requirements', 'preferred', 'plus',
  'strong', 'ability', 'skills', 'using', 'used', 'including', 'within', 'other', 'new', 'well',
  'need', 'must', 'seeking', 'looking', 'build', 'building',
])

export interface KeywordMatch {
  term: string
  jdCount: number
  resumeCount: number
  matched: boolean
}

export interface AtsAnalysis {
  matchPct: number
  matchedCount: number
  totalTargetTerms: number
  keywords: KeywordMatch[]
  missingTerms: string[]
  wordCount: number
  bulletCount: number
}

function tokenizeTerms(text: string): string[] {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g) ?? [])
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
}

export function analyzeAtsMatch(
  resumeText: string,
  jobDescription: string,
  ignoreTerms: string[] = [],
  topN = 30,
): AtsAnalysis {
  const ignoreSet = new Set(ignoreTerms.map((t) => t.trim().toLowerCase()).filter(Boolean))
  const jdTokens = tokenizeTerms(jobDescription).filter((t) => !ignoreSet.has(t))
  const resumeTokens = tokenizeTerms(resumeText)

  const jdFreq = new Map<string, number>()
  for (const t of jdTokens) jdFreq.set(t, (jdFreq.get(t) ?? 0) + 1)

  const resumeFreq = new Map<string, number>()
  for (const t of resumeTokens) resumeFreq.set(t, (resumeFreq.get(t) ?? 0) + 1)

  const topTerms = Array.from(jdFreq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, topN)

  const keywords: KeywordMatch[] = topTerms.map(([term, jdCount]) => {
    const resumeCount = resumeFreq.get(term) ?? 0
    return { term, jdCount, resumeCount, matched: resumeCount > 0 }
  })

  const matchedCount = keywords.filter((k) => k.matched).length
  const totalTargetTerms = keywords.length
  const matchPct = totalTargetTerms > 0 ? Math.round((matchedCount / totalTargetTerms) * 100) : 0
  const missingTerms = keywords.filter((k) => !k.matched).map((k) => k.term)

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0
  const bulletCount = (resumeText.match(/^\s*[-*•]/gm) ?? []).length

  return {
    matchPct,
    matchedCount,
    totalTargetTerms,
    keywords,
    missingTerms,
    wordCount,
    bulletCount,
  }
}

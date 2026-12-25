export type RiskLevel = 'high' | 'medium' | 'low'

export interface ClauseFinding {
  id: string
  category: string
  level: RiskLevel
  weight: number
  excerpt: string
  whyItMatters: string
  suggestedFix: string
}

export interface ContractScanResult {
  score: number
  verdict: 'Low Risk' | 'Moderate Risk' | 'High Risk'
  wordCount: number
  findings: ClauseFinding[]
  negotiationChecklist: string[]
}

interface RuleDef {
  id: string
  category: string
  level: RiskLevel
  weight: number
  pattern: RegExp
  whyItMatters: string
  suggestedFix: string
}

const RULES: RuleDef[] = [
  {
    id: 'unlimited-liability',
    category: 'Unlimited Liability',
    level: 'high',
    weight: 22,
    pattern: /\b(unlimited liability|no limit on liability|without limit(?:ation)?(?: of liability)?|shall be liable for all (?:direct,? )?indirect|consequential damages)\b/i,
    whyItMatters: 'You could be held financially responsible beyond the value of the contract, including indirect business losses.',
    suggestedFix: 'Cap total liability at the fees paid in the last 3–12 months and exclude indirect/consequential damages.',
  },
  {
    id: 'non-compete',
    category: 'Non-Compete / Exclusivity',
    level: 'high',
    weight: 18,
    pattern: /\b(non-?compete|exclusiv(?:e|ity)|shall not (?:work with|provide services to|engage with) any competitor|restrictive covenant)\b/i,
    whyItMatters: 'Restricts you from taking future clients or jobs in your own industry after or during the engagement.',
    suggestedFix: 'Remove the non-compete entirely or narrow it strictly to the exact named project/client deliverable.',
  },
  {
    id: 'broad-ip',
    category: 'Broad IP Assignment',
    level: 'high',
    weight: 16,
    pattern: /\b(all intellectual property|work(?:s)? made for hire|irrevocabl(?:e|y) assign(?:s|ment)?|pre-?existing (?:ip|tools|code)|all rights,? title,? and interest)\b/i,
    whyItMatters: 'Could accidentally transfer ownership of your reusable templates, boilerplate code, or portfolio work.',
    suggestedFix: 'Carve out pre-existing tools/libraries and transfer deliverable IP only after full payment is received.',
  },
  {
    id: 'auto-renewal',
    category: 'Auto-Renewal Trap',
    level: 'medium',
    weight: 12,
    pattern: /\b(automatically renew|auto-?renew(?:al)?|evergreen|unless (?:either party|written notice) .{0,40}prior to)\b/i,
    whyItMatters: 'Contracts can silently lock you into another full billing cycle if you miss a narrow cancellation window.',
    suggestedFix: 'Replace auto-renewal with mutual written renewal, or shorten notice to 7–15 days with email notice.',
  },
  {
    id: 'indemnity',
    category: 'One-Sided Indemnity',
    level: 'high',
    weight: 14,
    pattern: /\b(indemnif(?:y|ies|ication)|hold harmless|defend and indemnify)\b/i,
    whyItMatters: 'Forces you to pay the other party’s legal fees and claims, sometimes even for issues outside your control.',
    suggestedFix: 'Make indemnification mutual and limit it strictly to gross negligence, willful misconduct, or direct IP infringement.',
  },
  {
    id: 'unilateral-termination',
    category: 'Termination Without Cause / No Kill Fee',
    level: 'medium',
    weight: 10,
    pattern: /\b(terminate (?:at any time|for convenience|without cause)|immediate termination without notice)\b/i,
    whyItMatters: 'The client can stop the project abruptly leaving unbilled work or reserved schedule time unpaid.',
    suggestedFix: 'Require 14–30 days written notice plus payment for all work completed and committed through the exit date.',
  },
  {
    id: 'slow-payment',
    category: 'Slow Payment Terms (Net 60/90+)',
    level: 'medium',
    weight: 10,
    pattern: /\b(net\s*(?:60|75|90|120)|within (?:60|90) days|upon client satisfaction|pay-?when-?paid)\b/i,
    whyItMatters: 'Delays your cash flow by 2–4 months or ties payment to subjective approval.',
    suggestedFix: 'Change to Net 15 or Net 30 with objective milestone acceptance and a small late-payment fee.',
  },
  {
    id: 'perpetual-license',
    category: 'Perpetual / Irrevocable Confidentiality or License',
    level: 'medium',
    weight: 8,
    pattern: /\b(in perpetuity|perpetual(?:ly)?|worldwide,? royalty-?free,? irrevocable)\b/i,
    whyItMatters: 'Creates obligations or usage rights that never expire, even years after the relationship ends.',
    suggestedFix: 'Limit confidentiality terms to 2–3 years and specify exact permitted scope for any license.',
  },
  {
    id: 'governing-law',
    category: 'Foreign Jurisdiction / Binding Arbitration',
    level: 'low',
    weight: 6,
    pattern: /\b(binding arbitration|governing law|exclusive jurisdiction|waive(?:s)? (?:the )?right to (?:a )?jury trial)\b/i,
    whyItMatters: 'Disputes may have to be fought in an expensive foreign court or city.',
    suggestedFix: 'Check that the governing city/country is practical and costs are capped or shared fairly.',
  },
]

export const SAMPLE_CONTRACT = `INDEPENDENT CONTRACTOR & NDA AGREEMENT (SAMPLE)

1. Scope & Term: This Agreement automatically renews for successive 12-month terms unless written notice is provided 60 days prior to expiration.

2. Payment: Client shall pay invoices on a Net 90 basis upon client satisfaction.

3. Intellectual Property: All work product, ideas, pre-existing code, and all intellectual property created during or related to this engagement shall be work made for hire and irrevocably assigned in perpetuity.

4. Non-Compete: Contractor shall not work with any competitor or provide similar services for 24 months after termination.

5. Liability & Indemnity: Contractor agrees to indemnify and hold harmless Client from all claims and accepts unlimited liability including consequential damages.

6. Termination: Client may terminate at any time for convenience without notice.

7. Governing Law: This Agreement is subject to exclusive jurisdiction and binding arbitration in Delaware.`

function getExcerpt(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 45)
  const end = Math.min(text.length, index + length + 95)
  const slice = text.slice(start, end).replace(/\s+/g, ' ').trim()
  return `${start > 0 ? '…' : ''}${slice}${end < text.length ? '…' : ''}`
}

export function scanContractRisks(text: string): ContractScanResult {
  const clean = text.trim()
  if (!clean) {
    return {
      score: 0,
      verdict: 'Low Risk',
      wordCount: 0,
      findings: [],
      negotiationChecklist: [],
    }
  }

  const findings: ClauseFinding[] = []
  let score = 0

  for (const rule of RULES) {
    const match = rule.pattern.exec(clean)
    if (!match) continue
    score += rule.weight
    findings.push({
      id: rule.id,
      category: rule.category,
      level: rule.level,
      weight: rule.weight,
      excerpt: getExcerpt(clean, match.index, match[0].length),
      whyItMatters: rule.whyItMatters,
      suggestedFix: rule.suggestedFix,
    })
  }

  const clamped = Math.min(100, score)
  const verdict = clamped >= 55 ? 'High Risk' : clamped >= 25 ? 'Moderate Risk' : 'Low Risk'
  const sorted = findings.sort((a, b) => b.weight - a.weight)

  return {
    score: clamped,
    verdict,
    wordCount: clean.split(/\s+/).length,
    findings: sorted,
    negotiationChecklist: sorted.map((f) => `- [${f.level.toUpperCase()}] ${f.category}: ${f.suggestedFix}`),
  }
}

export function buildRiskMarkdownReport(result: ContractScanResult): string {
  const lines = [
    '# Contract & NDA Risk Report (Local Scan)',
    '',
    `- **Risk Score:** ${result.score} / 100 (${result.verdict})`,
    `- **Word Count:** ${result.wordCount}`,
    `- **Clauses Flagged:** ${result.findings.length}`,
    '',
    '## Flagged Clauses & Suggested Edits',
    '',
  ]
  for (const f of result.findings) {
    lines.push(`### ${f.category} (${f.level.toUpperCase()})`)
    lines.push(`> "${f.excerpt}"`)
    lines.push(`- **Why it matters:** ${f.whyItMatters}`)
    lines.push(`- **Suggested fix:** ${f.suggestedFix}`)
    lines.push('')
  }
  lines.push('---')
  lines.push('*Scanned 100% locally with CleanDevTools (cleandevtools.com/tools/contract-scanner). Not legal advice.*')
  return lines.join('\n')
}

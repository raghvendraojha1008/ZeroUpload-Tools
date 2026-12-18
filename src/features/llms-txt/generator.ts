export type AiDocMode = 'llms-txt' | 'agents-md'

export interface LlmsTxtInput {
  siteName: string
  tagline: string
  summary: string
  sections: Array<{ title: string; links: Array<{ label: string; url: string; note: string }> }>
}

export interface AgentsMdInput {
  projectName: string
  stack: string
  installCmd: string
  devCmd: string
  testCmd: string
  buildCmd: string
  conventions: string
  boundaries: string
}

export function extractUrlsFromSitemapXml(xml: string): Array<{ label: string; url: string; note: string }> {
  const matches = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
  return matches.slice(0, 40).map((m) => {
    const url = m[1].trim()
    let label = url
    try {
      const u = new URL(url)
      const seg = u.pathname.replace(/\/$/, '').split('/').filter(Boolean).pop()
      label = seg ? seg.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Home'
    } catch {
      /* keep raw url */
    }
    return { label, url, note: '' }
  })
}

export function buildLlmsTxt(input: LlmsTxtInput): string {
  const lines: string[] = [
    `# ${input.siteName.trim() || 'My Project'}`,
    '',
    `> ${input.tagline.trim() || 'Concise summary for AI assistants and crawlers.'}`,
    '',
  ]

  if (input.summary.trim()) {
    lines.push(input.summary.trim(), '')
  }

  for (const sec of input.sections) {
    if (!sec.title.trim() && sec.links.length === 0) continue
    lines.push(`## ${sec.title.trim() || 'Links'}`)
    for (const link of sec.links) {
      if (!link.url.trim()) continue
      const note = link.note.trim() ? `: ${link.note.trim()}` : ''
      lines.push(`- [${link.label.trim() || link.url.trim()}](${link.url.trim()})${note}`)
    }
    lines.push('')
  }

  return lines.join('\n').trim() + '\n'
}

export function buildAgentsMd(input: AgentsMdInput): string {
  return `# AGENTS.md — ${input.projectName.trim() || 'Project'}

## Tech Stack
${input.stack.trim()}

## Commands
- Install: \`${input.installCmd.trim()}\`
- Dev server: \`${input.devCmd.trim()}\`
- Tests: \`${input.testCmd.trim()}\`
- Production build: \`${input.buildCmd.trim()}\`

## Code Conventions
${input.conventions
  .split(/\r?\n/)
  .filter((l) => l.trim())
  .map((l) => (l.trim().startsWith('-') ? l.trim() : `- ${l.trim()}`))
  .join('\n')}

## Safety & Boundaries
${input.boundaries
  .split(/\r?\n/)
  .filter((l) => l.trim())
  .map((l) => (l.trim().startsWith('-') ? l.trim() : `- ${l.trim()}`))
  .join('\n')}
`
}

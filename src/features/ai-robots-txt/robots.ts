/**
 * AI Crawler robots.txt Generator & Merger.
 * Distinguishes between AI Training scrapers and AI Search/Citation bots.
 */

export type BotRole = 'training' | 'search'
export type BotPolicy = 'allow' | 'disallow'
export type PresetId = 'block-training-allow-search' | 'block-all-ai' | 'allow-all-ai'

export interface AiBotInfo {
  userAgent: string
  owner: string
  role: BotRole
  description: string
}

export const AI_BOTS: AiBotInfo[] = [
  {
    userAgent: 'GPTBot',
    owner: 'OpenAI',
    role: 'training',
    description: 'OpenAI web crawler used to collect training data for foundation models.',
  },
  {
    userAgent: 'ClaudeBot',
    owner: 'Anthropic',
    role: 'training',
    description: 'Anthropic crawler used for model training datasets.',
  },
  {
    userAgent: 'Google-Extended',
    owner: 'Google',
    role: 'training',
    description: 'Controls whether your site is used to train Gemini and Vertex AI models (does not affect Google Search).',
  },
  {
    userAgent: 'CCBot',
    owner: 'Common Crawl',
    role: 'training',
    description: 'Open web crawl dataset widely ingested by open-source and commercial LLM training.',
  },
  {
    userAgent: 'Meta-ExternalAgent',
    owner: 'Meta',
    role: 'training',
    description: 'Meta crawler for training AI models and improving product knowledge.',
  },
  {
    userAgent: 'Bytespider',
    owner: 'ByteDance',
    role: 'training',
    description: 'High-volume crawler operated by ByteDance for AI training.',
  },
  {
    userAgent: 'Applebot-Extended',
    owner: 'Apple',
    role: 'training',
    description: 'Controls opt-out for Apple Intelligence generative model training.',
  },
  {
    userAgent: 'Amazonbot',
    owner: 'Amazon',
    role: 'training',
    description: 'Amazon crawler used for Alexa answers and AI model training.',
  },
  {
    userAgent: 'OAI-SearchBot',
    owner: 'OpenAI',
    role: 'search',
    description: 'Powers ChatGPT Search citations and live link results without training models.',
  },
  {
    userAgent: 'ChatGPT-User',
    owner: 'OpenAI',
    role: 'search',
    description: 'Fetches pages on demand when a ChatGPT user asks about a specific URL.',
  },
  {
    userAgent: 'Claude-SearchBot',
    owner: 'Anthropic',
    role: 'search',
    description: 'Indexes pages for Claude search citations and web answers.',
  },
  {
    userAgent: 'Claude-User',
    owner: 'Anthropic',
    role: 'search',
    description: 'Fetches links on demand when a Claude user requests live page context.',
  },
  {
    userAgent: 'PerplexityBot',
    owner: 'Perplexity',
    role: 'search',
    description: 'Indexes content for Perplexity AI search citations and source links.',
  },
  {
    userAgent: 'Applebot',
    owner: 'Apple',
    role: 'search',
    description: 'Powers Siri and Spotlight search results.',
  },
]

export function getPresetPolicies(preset: PresetId): Record<string, BotPolicy> {
  const map: Record<string, BotPolicy> = {}
  for (const bot of AI_BOTS) {
    if (preset === 'block-all-ai') {
      map[bot.userAgent] = 'disallow'
    } else if (preset === 'allow-all-ai') {
      map[bot.userAgent] = 'allow'
    } else {
      map[bot.userAgent] = bot.role === 'training' ? 'disallow' : 'allow'
    }
  }
  return map
}

export interface RobotsConfig {
  policies: Record<string, BotPolicy>
  disallowPaths: string[]
  sitemapUrl: string
  existingRobotsTxt?: string
}

function stripExistingAiBlocks(raw: string, knownAgents: Set<string>): string {
  const blocks = raw.split(/\n\s*\n/)
  const kept: string[] = []
  for (const block of blocks) {
    const lines = block.split(/\r?\n/)
    const agentLine = lines.find((l) => /^User-agent:/i.test(l.trim()))
    if (agentLine) {
      const agent = agentLine.replace(/^User-agent:\s*/i, '').trim()
      if (knownAgents.has(agent)) continue
    }
    const cleaned = lines.filter((l) => !/^Sitemap:/i.test(l.trim())).join('\n').trim()
    if (cleaned) kept.push(cleaned)
  }
  return kept.join('\n\n')
}

export function generateRobotsTxt(config: RobotsConfig): string {
  const knownAgents = new Set(AI_BOTS.map((b) => b.userAgent))
  const sections: string[] = []

  if (config.existingRobotsTxt && config.existingRobotsTxt.trim()) {
    const preserved = stripExistingAiBlocks(config.existingRobotsTxt, knownAgents)
    if (preserved) sections.push(preserved)
  } else {
    const defaultLines = ['User-agent: *', 'Allow: /']
    for (const p of config.disallowPaths) {
      const clean = p.trim()
      if (clean) defaultLines.push(`Disallow: ${clean.startsWith('/') ? clean : `/${clean}`}`)
    }
    sections.push(defaultLines.join('\n'))
  }

  const trainingBots = AI_BOTS.filter((b) => b.role === 'training')
  const searchBots = AI_BOTS.filter((b) => b.role === 'search')

  const trainingLines: string[] = ['# AI Training Crawlers']
  for (const bot of trainingBots) {
    const policy = config.policies[bot.userAgent] ?? 'disallow'
    trainingLines.push(`User-agent: ${bot.userAgent}`)
    trainingLines.push(policy === 'disallow' ? 'Disallow: /' : 'Allow: /')
    trainingLines.push('')
  }
  sections.push(trainingLines.join('\n').trimEnd())

  const searchLines: string[] = ['# AI Search & Citation Crawlers']
  for (const bot of searchBots) {
    const policy = config.policies[bot.userAgent] ?? 'allow'
    searchLines.push(`User-agent: ${bot.userAgent}`)
    searchLines.push(policy === 'disallow' ? 'Disallow: /' : 'Allow: /')
    searchLines.push('')
  }
  sections.push(searchLines.join('\n').trimEnd())

  const sitemap = config.sitemapUrl.trim()
  if (sitemap) {
    sections.push(`Sitemap: ${sitemap}`)
  }

  return `${sections.join('\n\n')}\n`
}

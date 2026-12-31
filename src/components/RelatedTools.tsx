import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { TOOLS, type Tool, type ToolCategory } from '../lib/tools'

interface RelatedToolsProps {
  currentToolId: string
  category?: ToolCategory
}

const WORKFLOW_NEIGHBORS: Record<string, string[]> = {
  'dpdp-ready': ['pii-shield', 'contract-scanner', 'db-anonymizer'],
  'pii-shield': ['dpdp-ready', 'prompt-pii-vault', 'db-anonymizer'],
  'prompt-pii-vault': ['pii-shield', 'image-redactor', 'llm-token-counter'],
  'db-anonymizer': ['pii-shield', 'sql-to-json-csv', 'csv-diff-merge'],
  'image-redactor': ['pii-shield', 'image-optimizer', 'screenshot-beautifier'],
  'contract-scanner': ['sow-proposal-builder', 'pdf-diff', 'dpdp-ready'],
  'invoice-generator': ['gst-vat-calculator', 'sow-proposal-builder', 'freelance-fee-calculator'],
  'gst-vat-calculator': ['gst-rcm-self-invoice', 'invoice-generator', 'roas-rto-calculator'],
  'gst-rcm-self-invoice': ['gst-irp-debugger', 'eway-bill-checker', 'gst-vat-calculator'],
  'gst-irp-debugger': ['gst-rcm-self-invoice', 'eway-bill-checker', 'gst-vat-calculator'],
  'eway-bill-checker': ['gst-irp-debugger', 'gst-rcm-self-invoice', 'csv-column-cleaner'],
  'sow-proposal-builder': ['invoice-generator', 'freelance-hourly-rate', 'contract-scanner'],
  'freelance-hourly-rate': ['sow-proposal-builder', 'freelance-fee-calculator', 'gst-vat-calculator'],
  'roas-rto-calculator': ['omnimargin-calculator', 'gst-vat-calculator', 'invoice-generator'],
  'omnimargin-calculator': ['roas-rto-calculator', 'gst-vat-calculator', 'freelance-fee-calculator'],
  'ats-resume-builder': ['ats-resume-matcher', 'resume-bullet-analyzer', 'markdown-to-pdf'],
  'ats-resume-matcher': ['ats-resume-builder', 'resume-bullet-analyzer', 'pdf-diff'],
  'resume-bullet-analyzer': ['ats-resume-builder', 'ats-resume-matcher', 'email-signature-builder'],
  'accessibility-auditor': ['wcag-palette-fixer', 'csp-generator', 'gha-security-auditor'],
  'wcag-palette-fixer': ['accessibility-auditor', 'svg-optimizer', 'static-qr-studio'],
  'ios-privacy-manifest': ['deep-link-manifest', 'sbom-viewer', 'gha-security-auditor'],
  'deep-link-manifest': ['ios-privacy-manifest', 'url-parser', 'csp-generator'],
  'gha-security-auditor': ['sbom-viewer', 'csp-generator', 'env-converter'],
  'pdf-toolkit': ['pdf-signer', 'pdf-metadata-scrubber', 'pdf-bates-stamp'],
  'pdf-signer': ['pdf-toolkit', 'pdf-bates-stamp', 'pdf-metadata-scrubber'],
  'pdf-metadata-scrubber': ['pdf-toolkit', 'pii-shield', 'pdf-bates-stamp'],
  'pdf-bates-stamp': ['pdf-toolkit', 'pdf-diff', 'pdf-signer'],
  'pdf-table-to-csv': ['csv-diff-merge', 'csv-column-cleaner', 'pdf-toolkit'],
  'mcp-config-generator': ['openapi-to-mcp', 'a2a-agent-card', 'llms-txt-generator'],
  'openapi-to-mcp': ['mcp-config-generator', 'a2a-agent-card', 'openapi-to-ts'],
  'a2a-agent-card': ['mcp-config-generator', 'openapi-to-mcp', 'llms-txt-generator'],
  'llms-txt-generator': ['ai-robots-txt', 'mcp-config-generator', 'a2a-agent-card'],
  'ai-robots-txt': ['llms-txt-generator', 'csp-generator', 'deep-link-manifest'],
  'json-to-toon': ['llm-token-counter', 'json-to-csv', 'jsonl-to-csv'],
  'llm-token-counter': ['json-to-toon', 'prompt-pii-vault', 'jsonl-to-csv'],
  'static-qr-studio': ['print-sheet-maker', 'svg-optimizer', 'url-parser'],
  'gif-clip-maker': ['audio-silence-trimmer', 'subtitle-cleaner', 'image-optimizer'],
  'markdown-to-pdf': ['markdown-table-generator', 'ats-resume-builder', 'pdf-toolkit'],
  'email-signature-builder': ['static-qr-studio', 'svg-optimizer', 'markdown-to-pdf'],
  'spf-dmarc-builder': ['csp-generator', 'ai-robots-txt', 'ssl-csr-decoder'],
  'schema-jsonld-builder': ['llms-txt-generator', 'ai-robots-txt', 'deep-link-manifest'],
  'tailwind-oklch-generator': ['wcag-palette-fixer', 'svg-sprite-bundler', 'screenshot-beautifier'],
  'svg-sprite-bundler': ['svg-optimizer', 'tailwind-oklch-generator', 'static-qr-studio'],
  'bibtex-citation-studio': ['markdown-to-pdf', 'markdown-table-generator', 'pdf-bates-stamp'],
}

export function RelatedTools({ currentToolId, category }: RelatedToolsProps) {
  const current = TOOLS.find((t) => t.id === currentToolId)
  const currentTags = new Set(current?.tags ?? [])
  const explicitIds = WORKFLOW_NEIGHBORS[currentToolId] ?? []
  const byId = new Map(TOOLS.map((t) => [t.id, t]))

  const chosen: Tool[] = []
  for (const id of explicitIds) {
    const t = byId.get(id)
    if (t && t.id !== currentToolId && !chosen.includes(t)) chosen.push(t)
  }

  if (chosen.length < 3) {
    const scored = TOOLS.filter((tool) => tool.id !== currentToolId && !chosen.includes(tool))
      .map((tool) => {
        const tagHits = tool.tags.reduce((n, tag) => n + (currentTags.has(tag) ? 1 : 0), 0)
        const catScore = tool.category === category ? 4 : 0
        return { tool, score: catScore + tagHits * 3 }
      })
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.tool)

    for (const tool of scored) {
      if (chosen.length >= 3) break
      chosen.push(tool)
    }
  }

  const related = chosen.slice(0, 3)

  return (
    <div className="mt-14 border-t border-slate-200/80 pt-10 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
            Related Developer Utilities
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Explore more 100% in-browser, zero-upload tools
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400 dark:hover:text-cyan-300"
        >
          View all {TOOLS.length} tools
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {related.map((tool: Tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.id}
              to={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/60 dark:text-cyan-400 dark:group-hover:bg-cyan-500 dark:group-hover:text-slate-950">
                    <Icon className="size-4" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {tool.category}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold tracking-tight text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-cyan-400">
                  {tool.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-cyan-400">
                Launch tool
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

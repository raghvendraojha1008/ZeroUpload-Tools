import { useMemo, useState } from 'react'
import { Bot, Download, FileText, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/llms-txt/content'
import {
  buildAgentsMd,
  buildLlmsTxt,
  extractUrlsFromSitemapXml,
  type AiDocMode,
} from '../features/llms-txt/generator'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'llms.txt & AGENTS.md Generator',
  description:
    'Generate /llms.txt AI crawler maps (with instant sitemap.xml import) and AGENTS.md coding agent instructions locally.',
  features: [
    'Generates standard /llms.txt Markdown from inputs or pasted sitemap.xml',
    'Generates AGENTS.md for Claude Code, Cursor, Codex, and Windsurf',
    '100% client-side with zero crawl queues',
  ],
})

export function LlmsTxtGenerator() {
  const toast = useToast()
  usePageMeta(PAGE_META.llmsTxtGenerator)

  const [mode, setMode] = useState<AiDocMode>('llms-txt')
  const [siteName, setSiteName] = useState('CleanDevTools')
  const [tagline, setTagline] = useState('Fast, free & 100% private browser-based developer utilities.')
  const [summary, setSummary] = useState('All tools run client-side with zero file uploads.')
  const [sitemapXml, setSitemapXml] = useState('')
  const [links, setLinks] = useState([
    { label: 'JSON to CSV Converter', url: 'https://cleandevtools.com/tools/json-to-csv', note: 'Flatten nested JSON locally' },
    { label: 'PDF Merge & Split', url: 'https://cleandevtools.com/tools/pdf-toolkit', note: 'Unlimited zero-upload PDF editing' },
  ])

  const [projectName, setProjectName] = useState('My App')
  const [stack, setStack] = useState('React 19, TypeScript, Vite, Tailwind CSS v4')
  const [installCmd, setInstallCmd] = useState('npm install')
  const [devCmd, setDevCmd] = useState('npm run dev')
  const [testCmd, setTestCmd] = useState('npm test')
  const [buildCmd, setBuildCmd] = useState('npm run build')
  const [conventions, setConventions] = useState('Keep functions small and single-purpose\nRun typecheck and tests before finishing')
  const [boundaries, setBoundaries] = useState('Never commit .env secrets\nDo not modify production deployment configs without confirmation')

  function importSitemap() {
    const extracted = extractUrlsFromSitemapXml(sitemapXml)
    if (extracted.length === 0) {
      toast('No <loc> URLs found in sitemap XML')
      return
    }
    setLinks(extracted)
    toast(`Imported ${extracted.length} URLs into llms.txt`)
  }

  const output = useMemo(() => {
    if (mode === 'llms-txt') {
      return buildLlmsTxt({
        siteName,
        tagline,
        summary,
        sections: [{ title: 'Core Pages', links }],
      })
    }
    return buildAgentsMd({
      projectName,
      stack,
      installCmd,
      devCmd,
      testCmd,
      buildCmd,
      conventions,
      boundaries,
    })
  }, [mode, siteName, tagline, summary, links, projectName, stack, installCmd, devCmd, testCmd, buildCmd, conventions, boundaries])

  const filename = mode === 'llms-txt' ? 'llms.txt' : 'AGENTS.md'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="llms-txt-app-schema" data={APP_SCHEMA} />
      <JsonLd id="llms-txt-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'llms.txt & AGENTS.md Builder' }]} />

      <ToolHeader
        title="llms.txt &"
        highlight="AGENTS.md Builder"
        description="Create standardized /llms.txt maps for AI crawlers (with instant sitemap.xml import) or AGENTS.md coding rules for Cursor, Claude Code, and Windsurf."
        badges={[
          { icon: ShieldCheck, label: 'Instant sitemap import' },
          { icon: Lock, label: 'Runs in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Target File', value: filename, icon: FileText },
            { label: 'Entries', value: mode === 'llms-txt' ? `${links.length} links` : '6 sections', icon: Bot },
            { label: 'Privacy', value: '100% Local', icon: Lock, tone: 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Configuration"
            icon={Bot}
            action={
              <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMode('llms-txt')}
                  className={cn('rounded-md px-2.5 py-0.5 text-[11px] font-medium', mode === 'llms-txt' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500')}
                >
                  /llms.txt
                </button>
                <button
                  type="button"
                  onClick={() => setMode('agents-md')}
                  className={cn('rounded-md px-2.5 py-0.5 text-[11px] font-medium', mode === 'agents-md' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500')}
                >
                  AGENTS.md
                </button>
              </div>
            }
          >
            {mode === 'llms-txt' ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Site / Product Name</label>
                  <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Tagline</label>
                  <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Summary</label>
                  <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <label className="text-[10px] font-medium uppercase text-slate-500">Paste sitemap.xml to auto-fill links</label>
                  <textarea rows={3} value={sitemapXml} onChange={(e) => setSitemapXml(e.target.value)} placeholder="<urlset><url><loc>https://...</loc></url></urlset>" className="mt-1 w-full rounded border border-slate-300 bg-white p-2 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-900" />
                  <button type="button" onClick={importSitemap} className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    Extract URLs from Sitemap
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Project Name</label>
                    <input value={projectName} onChange={(e) => setProjectName(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Stack</label>
                    <input value={stack} onChange={(e) => setStack(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Install</label>
                    <input value={installCmd} onChange={(e) => setInstallCmd(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Dev</label>
                    <input value={devCmd} onChange={(e) => setDevCmd(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Tests</label>
                    <input value={testCmd} onChange={(e) => setTestCmd(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Build</label>
                    <input value={buildCmd} onChange={(e) => setBuildCmd(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Conventions (one per line)</label>
                  <textarea rows={2} value={conventions} onChange={(e) => setConventions(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Safety Boundaries (one per line)</label>
                  <textarea rows={2} value={boundaries} onChange={(e) => setBoundaries(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>
            )}
          </Panel>

          <Panel
            title={`Generated ${filename}`}
            icon={FileText}
            action={
              <div className="flex items-center gap-2">
                <CopyButton value={output} label="Copy" variant="solid" />
                <button
                  type="button"
                  onClick={() => {
                    triggerDownload(output, filename, 'text/markdown;charset=utf-8')
                    toast(`Downloaded ${filename}`)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="size-3.5" />
                  Download
                </button>
              </div>
            }
          >
            <textarea
              readOnly
              value={output}
              rows={16}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to generate llms.txt and AGENTS.md"
        howToIntro="Create clean AI-ready site maps and agent instructions locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="How llms.txt and AGENTS.md work with AI crawlers and coding assistants."
        faqs={FAQ_ITEMS}
        toolId="llms-txt-generator"
        category="Dev"
      />
    </div>
  )
}

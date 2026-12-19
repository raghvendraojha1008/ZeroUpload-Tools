import { useMemo, useState } from 'react'
import { Bot, Download, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  AI_BOTS,
  generateRobotsTxt,
  getPresetPolicies,
  type BotPolicy,
  type PresetId,
} from '../features/ai-robots-txt/robots'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/ai-robots-txt/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'AI Crawler robots.txt Generator',
  description:
    'Generate robots.txt rules to block AI training scrapers (GPTBot, ClaudeBot, Google-Extended) while keeping AI search bots allowed.',
  features: [
    'Separates AI Training crawlers from AI Search/Citation bots',
    'One-click presets plus individual user-agent toggles',
    'Merges cleanly with your existing robots.txt',
  ],
})

export function AiRobotsTxt() {
  usePageMeta(PAGE_META.aiRobotsTxt)

  const [preset, setPreset] = useState<PresetId>('block-training-allow-search')
  const [policies, setPolicies] = useState<Record<string, BotPolicy>>(() =>
    getPresetPolicies('block-training-allow-search'),
  )
  const [disallowInput, setDisallowInput] = useState('/admin/\n/private/')
  const [sitemapUrl, setSitemapUrl] = useState('https://example.com/sitemap.xml')
  const [existingRobotsTxt, setExistingRobotsTxt] = useState('')

  const applyPreset = (next: PresetId) => {
    setPreset(next)
    setPolicies(getPresetPolicies(next))
  }

  const toggleBot = (ua: string) => {
    setPolicies((prev) => ({
      ...prev,
      [ua]: prev[ua] === 'disallow' ? 'allow' : 'disallow',
    }))
  }

  const output = useMemo(
    () =>
      generateRobotsTxt({
        policies,
        disallowPaths: disallowInput.split(/\r?\n/),
        sitemapUrl,
        existingRobotsTxt,
      }),
    [policies, disallowInput, sitemapUrl, existingRobotsTxt],
  )

  const blockedCount = Object.values(policies).filter((v) => v === 'disallow').length
  const allowedCount = AI_BOTS.length - blockedCount

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'robots.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="ai-robots-app-schema" data={APP_SCHEMA} />
      <JsonLd id="ai-robots-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'AI robots.txt Generator' }]} />

      <ToolHeader
        title="AI Crawler"
        highlight="robots.txt Generator"
        description="Block AI model training scrapers like GPTBot, ClaudeBot, and Google-Extended while keeping AI search citation bots like OAI-SearchBot and PerplexityBot enabled."
        badges={[
          { icon: Bot, label: '14 AI crawlers' },
          { icon: Lock, label: '100% client-side' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['block-training-allow-search', 'Block Training, Allow Search (Recommended)'],
              ['block-all-ai', 'Block All AI Bots'],
              ['allow-all-ai', 'Allow All AI Bots'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                preset === id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <StatStrip
          items={[
            { label: 'Blocked Bots', value: String(blockedCount), icon: ShieldAlert, tone: blockedCount > 0 ? 'warn' : 'default' },
            { label: 'Allowed Bots', value: String(allowedCount), icon: ShieldCheck, tone: 'ok' },
            { label: 'Total Managed', value: `${AI_BOTS.length} bots`, icon: Bot },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <Panel title="AI Bot Policies" subtitle="Click any crawler to toggle Allow / Disallow">
              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {AI_BOTS.map((bot) => {
                  const isBlocked = policies[bot.userAgent] === 'disallow'
                  return (
                    <button
                      key={bot.userAgent}
                      type="button"
                      onClick={() => toggleBot(bot.userAgent)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {bot.userAgent}
                          </span>
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {bot.owner} · {bot.role}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{bot.description}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isBlocked
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {isBlocked ? 'Disallow' : 'Allow'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Panel>

            <Panel title="Sitemap & Optional Merge" subtitle="Configure Sitemap URL or merge an existing robots.txt">
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Sitemap URL
                  </label>
                  <input
                    type="url"
                    value={sitemapUrl}
                    onChange={(e) => setSitemapUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Default Disallow Paths (when not merging)
                  </label>
                  <textarea
                    rows={2}
                    value={disallowInput}
                    onChange={(e) => setDisallowInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Merge Existing robots.txt (optional)
                  </label>
                  <textarea
                    rows={4}
                    value={existingRobotsTxt}
                    onChange={(e) => setExistingRobotsTxt(e.target.value)}
                    placeholder="Paste your current robots.txt to keep custom rules..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            </Panel>
          </div>

          <Panel
            title="Generated robots.txt"
            subtitle="Place at your domain root (/robots.txt)"
            action={
              <div className="flex items-center gap-2">
                <CopyButton value={output} label="Copy" />
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            }
          >
            <textarea
              readOnly
              value={output}
              rows={28}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
        </div>
      </div>

      <ToolGuide
        toolId="ai-robots-txt"
        category="Security"
        howToTitle="How to configure AI crawlers in robots.txt"
        howToIntro="Protect your content from model training scrapers without sacrificing AI search citations."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about GPTBot, ClaudeBot, and AI search crawlers."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

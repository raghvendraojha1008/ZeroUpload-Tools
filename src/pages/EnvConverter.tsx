import { useMemo, useState } from 'react'
import { Download, FileKey2, KeyRound, Lock, ShieldCheck, AlertTriangle } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/env-converter/content'
import { formatEnvOutput, parseEnv, type EnvOutputFormat } from '../features/env-converter/env'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const SAMPLE_ENV = `# App configuration
PORT=3000
NODE_ENV=production
NEXT_PUBLIC_APP_URL="https://cleandevtools.com"

# Secrets (auto-masked in .env.example)
export DATABASE_URL="postgres://admin:supersecret@db.internal:5432/prod"
STRIPE_SECRET_KEY=sk_live_51NxSecretExampleKey
JWT_SECRET=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
ENABLE_TELEMETRY=false`

const FORMATS: Array<{ id: EnvOutputFormat; label: string; ext: string }> = [
  { id: 'example', label: '.env.example', ext: 'env.example' },
  { id: 'json', label: 'JSON', ext: 'json' },
  { id: 'yaml', label: 'Docker YAML', ext: 'yml' },
  { id: 'typescript', label: 'TypeScript', ext: 'd.ts' },
  { id: 'zod', label: 'Zod', ext: 'ts' },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: '.env File Converter & Secret Masker',
  description:
    'Convert .env files into masked .env.example templates, JSON, Docker Compose YAML, TypeScript interfaces, or Zod schemas locally.',
  features: [
    'Smart secret detection and masking for .env.example',
    'Converts dotenv to JSON, Docker YAML, TypeScript, and Zod',
    'Supports export prefixes, inline comments, and multiline values',
    '100% client-side with zero credential uploads',
  ],
})

export function EnvConverter() {
  const toast = useToast()
  usePageMeta(PAGE_META.envConverter)

  const [input, setInput] = useState(SAMPLE_ENV)
  const [format, setFormat] = useState<EnvOutputFormat>('example')
  const [maskAllValues, setMaskAllValues] = useState(false)
  const [includeComments, setIncludeComments] = useState(true)

  const parsed = useMemo(() => parseEnv(input), [input])
  const output = useMemo(
    () => formatEnvOutput(parsed, format, { maskAllValues, includeComments }),
    [parsed, format, maskAllValues, includeComments],
  )

  const stats = [
    { label: 'Variables', value: String(parsed.entries.length), icon: FileKey2 },
    {
      label: 'Secrets Detected',
      value: String(parsed.secretCount),
      icon: KeyRound,
      tone: (parsed.secretCount > 0 ? 'ok' : 'default') as 'ok' | 'default',
    },
    {
      label: 'Duplicates',
      value: String(parsed.duplicates.length),
      icon: AlertTriangle,
      tone: (parsed.duplicates.length > 0 ? 'warn' : 'default') as 'warn' | 'default',
    },
  ]

  function downloadFile() {
    if (!output) return
    const cur = FORMATS.find((f) => f.id === format)
    const filename = format === 'example' ? '.env.example' : `env.${cur?.ext ?? 'txt'}`
    triggerDownload(output, filename, 'text/plain;charset=utf-8')
    toast(`Downloaded ${filename}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="env-converter-app-schema" data={APP_SCHEMA} />
      <JsonLd id="env-converter-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: '.env Converter' }]} />

      <ToolHeader
        title=".env File"
        highlight="Converter & Masker"
        description="Convert .env files into masked .env.example templates, JSON, Docker Compose YAML, TypeScript interfaces, or Zod schemas — without leaking secrets."
        badges={[
          { icon: ShieldCheck, label: 'Auto secret masking' },
          { icon: Lock, label: '0 bytes uploaded' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip items={stats} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Raw .env Input"
            icon={FileKey2}
            subtitle={`${parsed.entries.length} keys`}
            action={
              <button
                type="button"
                onClick={() => setInput(SAMPLE_ENV)}
                className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400 dark:hover:text-cyan-300"
              >
                Reset sample
              </button>
            }
          >
            <div className="space-y-4">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="PORT=3000&#10;DATABASE_URL=postgres://..."
                rows={15}
                spellCheck={false}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              {format === 'example' && (
                <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <Switch checked={maskAllValues} onChange={setMaskAllValues} label="Mask all values" />
                  <Switch checked={includeComments} onChange={setIncludeComments} label="Keep comments" />
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title="Converted Output"
            icon={KeyRound}
            action={
              <div role="group" aria-label="Output format" className="flex flex-wrap rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    aria-pressed={format === f.id}
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
                      format === f.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-4">
              <textarea
                readOnly
                value={output}
                rows={15}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              {output && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <CopyButton value={output} label="Copy Output" variant="solid" />
                  <button
                    type="button"
                    onClick={downloadFile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Download className="size-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to convert and mask .env files safely"
        howToIntro="Turn production .env secrets into safe .env.example files, Docker Compose YAML, JSON, or TypeScript/Zod configs locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Secret detection, multiline PEM values, export prefixes, and Zod validation."
        faqs={FAQ_ITEMS}
        toolId="env-converter"
        category="Security"
      />
    </div>
  )
}

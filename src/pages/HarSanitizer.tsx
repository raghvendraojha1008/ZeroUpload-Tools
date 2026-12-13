import { useMemo, useState } from 'react'
import { Download, Lock, ShieldAlert, ShieldCheck, Globe, AlertCircle } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { FileDropZone } from '../components/FileDropZone'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/har-sanitizer/content'
import { sanitizeHar } from '../features/har-sanitizer/har'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_HAR = JSON.stringify(
  {
    log: {
      version: '1.2',
      entries: [
        {
          serverIPAddress: '104.18.22.10',
          request: {
            method: 'POST',
            url: 'https://api.example.com/v1/checkout?api_key=sk_live_secret123',
            headers: [
              { name: 'Authorization', value: 'Bearer eyJhbGciOiJIUzI1NiJ9.secret' },
              { name: 'Cookie', value: 'session_id=abc123xyz' },
              { name: 'Content-Type', value: 'application/json' },
            ],
            postData: { mimeType: 'application/json', text: '{"amount": 4900}' },
          },
          response: {
            status: 200,
            statusText: 'OK',
            headers: [{ name: 'Set-Cookie', value: 'session_id=rotated999; HttpOnly' }],
          },
        },
      ],
    },
  },
  null,
  2,
)

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'HAR File Sanitizer & Secret Scrubber',
  description:
    'Scrub Authorization headers, Cookies, API keys, and sensitive query tokens from browser .har network captures locally before sharing.',
  features: [
    'Redacts Authorization, Bearer, X-API-Key, Cookie, and Set-Cookie headers',
    'Scrubs sensitive URL query parameters and server IPs',
    'Exports a valid sanitized .har file and redacted cURL snippets',
    '100% client-side — never uploads session cookies',
  ],
})

export function HarSanitizer() {
  const toast = useToast()
  usePageMeta(PAGE_META.harSanitizer)

  const [input, setInput] = useState(SAMPLE_HAR)
  const [fileName, setFileName] = useState<string | null>(null)
  const [stripAuthHeaders, setStripAuthHeaders] = useState(true)
  const [stripCookies, setStripCookies] = useState(true)
  const [stripQuerySecrets, setStripQuerySecrets] = useState(true)
  const [stripPostBodies, setStripPostBodies] = useState(false)
  const [stripServerIps, setStripServerIps] = useState(true)

  const result = useMemo(
    () =>
      sanitizeHar(input, {
        stripAuthHeaders,
        stripCookies,
        stripQuerySecrets,
        stripPostBodies,
        stripServerIps,
      }),
    [input, stripAuthHeaders, stripCookies, stripQuerySecrets, stripPostBodies, stripServerIps],
  )

  function handleFile(file: File) {
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setInput(e.target.result)
        toast(`Loaded ${file.name}`)
      }
    }
    reader.readAsText(file)
  }

  function downloadSanitized() {
    if (!result.sanitizedJson) return
    const outName = fileName ? fileName.replace(/\.har$/i, '') + '-sanitized.har' : 'sanitized.har'
    triggerDownload(result.sanitizedJson, outName, 'application/json;charset=utf-8')
    toast(`Downloaded ${outName}`)
  }

  const stats = [
    { label: 'Requests', value: String(result.entries.length), icon: Globe },
    {
      label: 'Secrets Scrubbed',
      value: String(result.totalRedactions),
      icon: ShieldCheck,
      tone: (result.totalRedactions > 0 ? 'ok' : 'default') as 'ok' | 'default',
    },
    {
      label: 'Status',
      value: result.error ? 'Invalid HAR' : 'Ready to share',
      icon: result.error ? AlertCircle : Lock,
      tone: (result.error ? 'warn' : 'ok') as 'warn' | 'ok',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="har-sanitizer-app-schema" data={APP_SCHEMA} />
      <JsonLd id="har-sanitizer-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'HAR Sanitizer' }]} />

      <ToolHeader
        title="HAR File"
        highlight="Sanitizer & Inspector"
        description="Strip Authorization tokens, session cookies, API keys, and query secrets from Chrome or Firefox .har files before attaching them to bug reports."
        badges={[
          { icon: ShieldCheck, label: 'Scrubs tokens locally' },
          { icon: Lock, label: '0 network calls' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip items={stats} />

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-4">
            <Panel title="Input & Scrub Rules" icon={ShieldAlert}>
              <div className="space-y-4">
                <FileDropZone
                  accept=".har,.json"
                  fileName={fileName}
                  onFile={handleFile}
                  title="Drop a .har network capture"
                  hint="Processed strictly in browser memory"
                />

                <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <Switch checked={stripAuthHeaders} onChange={setStripAuthHeaders} label="Strip Authorization & API keys" />
                  <Switch checked={stripCookies} onChange={setStripCookies} label="Strip Cookie & Set-Cookie" />
                  <Switch checked={stripQuerySecrets} onChange={setStripQuerySecrets} label="Strip ?token / ?api_key params" />
                  <Switch checked={stripServerIps} onChange={setStripServerIps} label="Mask server IP addresses" />
                  <Switch checked={stripPostBodies} onChange={setStripPostBodies} label="Redact POST bodies" />
                </div>

                {result.sanitizedJson && (
                  <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={downloadSanitized}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                    >
                      <Download className="size-3.5" />
                      Download Sanitized .har
                    </button>
                    <CopyButton value={result.sanitizedJson} label="Copy Sanitized JSON" className="w-full justify-center" />
                  </div>
                )}
              </div>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
            <Panel
              title="Captured Requests"
              icon={Globe}
              subtitle={`${result.entries.length} entries`}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setInput(SAMPLE_HAR)
                    setFileName(null)
                  }}
                  className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400"
                >
                  Load sample
                </button>
              }
            >
              {result.error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 text-xs text-rose-800 dark:border-rose-950/60 dark:bg-rose-950/30 dark:text-rose-300">
                  {result.error}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.entries.slice(0, 50).map((item) => (
                    <div key={item.index} className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {item.method}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                            {item.status || '—'}
                          </span>
                          {item.redactedCount > 0 && (
                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-cyan-300">
                              {item.redactedCount} redacted
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {item.url}
                        </p>
                      </div>
                      <CopyButton value={item.curl} label="Copy cURL" variant="ghost" />
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to sanitize a HAR file safely"
        howToIntro="Remove live cookies, Bearer tokens, and API keys from DevTools HAR exports before sharing them with support or coworkers."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="What headers get scrubbed, HAR compatibility, and extracting redacted cURL commands."
        faqs={FAQ_ITEMS}
        toolId="har-sanitizer"
        category="Security"
      />
    </div>
  )
}

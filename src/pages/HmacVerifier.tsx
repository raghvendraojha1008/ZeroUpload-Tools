import { useEffect, useState } from 'react'
import { CheckCircle2, KeySquare, Lock, ShieldCheck, XCircle } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/hmac-verifier/content'
import {
  computeHmac,
  verifySignature,
  type HmacAlgorithm,
  type HmacResult,
  type WebhookPreset,
} from '../features/hmac-verifier/hmac'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/cn'

const PRESETS: Array<{ id: WebhookPreset; label: string }> = [
  { id: 'generic', label: 'Generic HMAC' },
  { id: 'stripe', label: 'Stripe' },
  { id: 'github', label: 'GitHub' },
  { id: 'shopify', label: 'Shopify' },
]

const ALGORITHMS: HmacAlgorithm[] = ['SHA-256', 'SHA-512', 'SHA-384', 'SHA-1']

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'HMAC & Webhook Signature Verifier (Stripe, GitHub, Shopify)',
  description:
    'Compute and verify HMAC-SHA256/512 signatures and Stripe, GitHub, or Shopify webhook headers locally using WebCrypto.',
  features: [
    'Native WebCrypto crypto.subtle HMAC signing',
    'Built-in Stripe, GitHub, and Shopify header formats',
    'Hex and Base64 signature output',
    'Constant-time signature verification with zero server calls',
  ],
})

export function HmacVerifier() {
  usePageMeta(PAGE_META.hmacVerifier)

  const [preset, setPreset] = useState<WebhookPreset>('stripe')
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>('SHA-256')
  const [secret, setSecret] = useState('whsec_test_secret_key')
  const [timestamp, setTimestamp] = useState('1700000000')
  const [payload, setPayload] = useState('{"id":"evt_123","type":"invoice.paid"}')
  const [candidate, setCandidate] = useState('')
  const [result, setResult] = useState<HmacResult>({
    hex: '',
    base64: '',
    formattedHeader: '',
    signedPayload: '',
  })

  useEffect(() => {
    let canceled = false
    computeHmac(secret, payload, algorithm, preset, timestamp).then((res) => {
      if (!canceled) setResult(res)
    })
    return () => {
      canceled = true
    }
  }, [secret, payload, algorithm, preset, timestamp])

  const hasCandidate = candidate.trim().length > 0
  const isMatch = hasCandidate && verifySignature(result, candidate, preset)

  const stats = [
    { label: 'Mode', value: PRESETS.find((p) => p.id === preset)?.label ?? 'HMAC', icon: KeySquare },
    { label: 'Hash', value: preset === 'generic' ? algorithm : 'SHA-256', icon: Lock },
    {
      label: 'Verification',
      value: !hasCandidate ? 'Ready' : isMatch ? 'Valid Match' : 'Mismatch',
      icon: ShieldCheck,
      tone: (!hasCandidate ? 'default' : isMatch ? 'ok' : 'warn') as 'default' | 'ok' | 'warn',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="hmac-verifier-app-schema" data={APP_SCHEMA} />
      <JsonLd id="hmac-verifier-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'HMAC & Webhook Verifier' }]} />

      <ToolHeader
        title="HMAC & Webhook"
        highlight="Signature Verifier"
        description="Generate and verify HMAC signatures and Stripe, GitHub, or Shopify webhook headers locally using the native WebCrypto API — never upload your signing secrets."
        badges={[
          { icon: ShieldCheck, label: 'WebCrypto HMAC' },
          { icon: Lock, label: 'Secrets stay local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip items={stats} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Signing Secret & Payload"
            icon={KeySquare}
            action={
              <div role="group" aria-label="Webhook preset" className="flex flex-wrap rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreset(p.id)}
                    aria-pressed={preset === p.id}
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
                      preset === p.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="hmac-secret" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Signing Secret
                  </label>
                  <input
                    id="hmac-secret"
                    type="text"
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    spellCheck={false}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                {preset === 'stripe' ? (
                  <div>
                    <label htmlFor="stripe-ts" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Stripe Timestamp (t=)
                    </label>
                    <input
                      id="stripe-ts"
                      type="text"
                      value={timestamp}
                      onChange={(e) => setTimestamp(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                ) : preset === 'generic' ? (
                  <div>
                    <label htmlFor="hmac-alg" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Algorithm
                    </label>
                    <select
                      id="hmac-alg"
                      value={algorithm}
                      onChange={(e) => setAlgorithm(e.target.value as HmacAlgorithm)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {ALGORITHMS.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="hmac-payload" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Raw Request Body
                </label>
                <textarea
                  id="hmac-payload"
                  value={payload}
                  onChange={(e) => setPayload(e.target.value)}
                  rows={8}
                  spellCheck={false}
                  className="mt-1 w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                />
              </div>
            </div>
          </Panel>

          <Panel title="Computed Signatures & Verification" icon={ShieldCheck}>
            <div className="space-y-4">
              {preset !== 'generic' && (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Expected Header ({preset === 'stripe' ? 'Stripe-Signature' : preset === 'github' ? 'X-Hub-Signature-256' : 'X-Shopify-Hmac-Sha256'})
                    </span>
                    <CopyButton value={result.formattedHeader} label="Copy" variant="ghost" />
                  </div>
                  <div className="mt-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 font-mono text-xs text-indigo-600 select-all dark:border-slate-800 dark:bg-slate-900/40 dark:text-cyan-400">
                    {result.formattedHeader || '—'}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Hex Digest
                  </span>
                  <CopyButton value={result.hex} label="Copy" variant="ghost" />
                </div>
                <div className="mt-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 font-mono text-xs text-slate-800 select-all dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-200">
                  {result.hex || '—'}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Base64 Digest
                  </span>
                  <CopyButton value={result.base64} label="Copy" variant="ghost" />
                </div>
                <div className="mt-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 font-mono text-xs text-slate-800 select-all dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-200">
                  {result.base64 || '—'}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <label htmlFor="verify-sig" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Verify Incoming Signature / Header
                </label>
                <input
                  id="verify-sig"
                  type="text"
                  value={candidate}
                  onChange={(e) => setCandidate(e.target.value)}
                  placeholder="Paste incoming signature or Stripe-Signature header..."
                  spellCheck={false}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                {hasCandidate && (
                  <div
                    className={cn(
                      'mt-3 flex items-center gap-2 rounded-lg border p-2.5 text-xs font-medium',
                      isMatch
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-950/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-950/60 dark:bg-rose-950/40 dark:text-rose-300',
                    )}
                  >
                    {isMatch ? (
                      <>
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>Signature verified! Constant-time match confirmed.</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        <span>Signature mismatch. Check raw body whitespace, timestamp, or secret.</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to verify HMAC & webhook signatures"
        howToIntro="Debug Stripe, GitHub, Shopify, and custom HMAC-SHA256 webhooks locally without exposing signing secrets."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Stripe timestamped payloads, GitHub vs Shopify encoding, and raw body pitfalls."
        faqs={FAQ_ITEMS}
        toolId="hmac-verifier"
        category="Security"
      />
    </div>
  )
}

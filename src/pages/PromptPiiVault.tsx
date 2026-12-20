import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowRight, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/prompt-pii-vault/content'
import {
  DEFAULT_SCRUB_OPTIONS,
  restorePromptPii,
  scrubPromptPii,
  type ScrubOptions,
} from '../features/prompt-pii-vault/vault'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_RAW = `Debug this webhook failure for Acme Corp:
User email: alice.johnson@acme-corp.io (Phone: +1 415-555-0199)
Server IP: 192.168.14.88
Auth header: Bearer sk-live_demo_998877665544332211`

const SAMPLE_REPLY = `1. Rotate the exposed key [KEY_1] immediately.
2. Allowlist [IP_1] on your firewall and notify [EMAIL_1] or [PHONE_1].
3. Ensure [TERM_1] updates its webhook retry policy.`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Reversible Prompt PII Vault',
  description:
    'Scrub emails, API keys, JWTs, IPs, and custom terms into deterministic placeholders before sending prompts to ChatGPT or Claude, then restore real values locally.',
  features: [
    'Detects emails, API keys, JWTs, IPv4, phones, cards, and custom terms',
    'Two-way reversible placeholder vault ([EMAIL_1], [KEY_1], [TERM_1])',
    '100% browser-local with zero extensions or server logging',
  ],
})

export function PromptPiiVault() {
  usePageMeta(PAGE_META.promptPiiVault)

  const location = useLocation()
  const handoff = (location.state as { handoff?: string } | null)?.handoff

  const [rawPrompt, setRawPrompt] = useState(() => handoff ?? '')
  const [customTermsText, setCustomTermsText] = useState('')
  const [aiReply, setAiReply] = useState('')
  const [options, setOptions] = useState<Omit<ScrubOptions, 'customTerms'>>({
    emails: DEFAULT_SCRUB_OPTIONS.emails,
    secretsAndJwts: DEFAULT_SCRUB_OPTIONS.secretsAndJwts,
    ips: DEFAULT_SCRUB_OPTIONS.ips,
    phones: DEFAULT_SCRUB_OPTIONS.phones,
    cards: DEFAULT_SCRUB_OPTIONS.cards,
  })

  const { sanitized, entries } = useMemo(
    () =>
      scrubPromptPii(rawPrompt, {
        ...options,
        customTerms: customTermsText.split(/\r?\n/),
      }),
    [rawPrompt, options, customTermsText],
  )

  const restored = useMemo(() => restorePromptPii(aiReply, entries), [aiReply, entries])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="prompt-pii-vault-app-schema" data={APP_SCHEMA} />
      <JsonLd id="prompt-pii-vault-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Reversible Prompt PII Vault' }]} />

      <ToolHeader
        title="Reversible Prompt"
        highlight="PII & Secret Vault"
        description="Scrub emails, API keys, JWTs, IPs, and custom client names into safe placeholders before pasting into ChatGPT or Claude — then swap the AI's reply back to real values locally."
        badges={[
          { icon: ShieldCheck, label: 'Two-way scrub & restore' },
          { icon: Lock, label: 'No browser extension' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Paste Sensitive Prompt', done: rawPrompt.trim().length > 0, active: !rawPrompt.trim() },
              { label: 'Copy Safe Prompt to AI', active: rawPrompt.trim().length > 0 && !aiReply.trim(), done: aiReply.trim().length > 0 },
              { label: 'Paste AI Reply & Restore', active: aiReply.trim().length > 0 },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRawPrompt(SAMPLE_RAW)
                setCustomTermsText('Acme Corp')
                setAiReply(SAMPLE_REPLY)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample
            </button>
            {(rawPrompt || aiReply) && (
              <button
                type="button"
                onClick={() => {
                  setRawPrompt('')
                  setCustomTermsText('')
                  setAiReply('')
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {rawPrompt.trim().length > 0 && (
          <StatStrip
            items={[
              { label: 'Secrets / PII Masked', value: String(entries.length), icon: KeyRound, tone: entries.length > 0 ? 'ok' : 'default' },
              { label: 'Round-Trip Mode', value: 'Scrub → AI → Restore', icon: ArrowRight },
              { label: 'Network Calls', value: '0 · Browser Only', icon: Lock, tone: 'ok' },
            ]}
          />
        )}

        <Panel title="Detection Rules & Custom Terms" subtitle="Toggle automatic detectors or add custom company/client names">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-5">
              <Switch checked={options.emails} onChange={(v) => setOptions((o) => ({ ...o, emails: v }))} label="Emails" />
              <Switch checked={options.secretsAndJwts} onChange={(v) => setOptions((o) => ({ ...o, secretsAndJwts: v }))} label="API Keys & JWTs" />
              <Switch checked={options.ips} onChange={(v) => setOptions((o) => ({ ...o, ips: v }))} label="IPv4 Addresses" />
              <Switch checked={options.phones} onChange={(v) => setOptions((o) => ({ ...o, phones: v }))} label="Phone Numbers" />
              <Switch checked={options.cards} onChange={(v) => setOptions((o) => ({ ...o, cards: v }))} label="Card Numbers" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Custom Terms to Mask (one per line — company names, internal domains, project codenames)
              </label>
              <textarea
                rows={2}
                value={customTermsText}
                onChange={(e) => setCustomTermsText(e.target.value)}
                placeholder="Acme Corp&#10;internal.example.com"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>
        </Panel>

        <div className={`grid gap-4 ${rawPrompt.trim() ? 'lg:grid-cols-2' : ''}`}>
          <Panel title="1. Raw Prompt / Log (Stays Local)" subtitle="Paste text containing real PII or secrets">
            <textarea
              value={rawPrompt}
              onChange={(e) => setRawPrompt(e.target.value)}
              rows={10}
              spellCheck={false}
              placeholder="Paste your prompt, error log, or customer message here..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          {rawPrompt.trim() && (
            <Panel
              title="2. Safe Sanitized Prompt"
              subtitle="Copy this into ChatGPT, Claude, or Gemini"
              action={<CopyButton value={sanitized} label="Copy Safe Prompt" />}
            >
              <textarea
                readOnly
                value={sanitized}
                rows={10}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </Panel>
          )}
        </div>

        {rawPrompt.trim() && (
          <div className={`grid gap-4 ${aiReply.trim() ? 'lg:grid-cols-2' : ''}`}>
            <Panel title="3. Paste AI Response (with Placeholders)" subtitle="Paste the answer containing [EMAIL_1], [KEY_1], etc.">
              <textarea
                value={aiReply}
                onChange={(e) => setAiReply(e.target.value)}
                rows={8}
                spellCheck={false}
                placeholder="Paste the AI response here to swap placeholders back to real values..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </Panel>

            {aiReply.trim() && (
              <Panel
                title="4. Restored Final Output"
                subtitle="Placeholders swapped back to original values locally"
                action={<CopyButton value={restored} label="Copy Restored" />}
              >
                <textarea
                  readOnly
                  value={restored}
                  rows={8}
                  spellCheck={false}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </Panel>
            )}
          </div>
        )}

        {entries.length > 0 && (
          <Panel title="Active Local Vault Mapping" subtitle="Stored in tab memory only — cleared on refresh">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((entry) => (
                <div
                  key={entry.placeholder}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="h-3 w-3" />
                    {entry.placeholder}
                  </span>
                  <span className="truncate text-slate-600 dark:text-slate-300">{entry.original}</span>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <ToolGuide
        toolId="prompt-pii-vault"
        category="Security"
        howToTitle="How to scrub and restore AI prompts safely"
        howToIntro="Protect secrets and customer PII without installing invasive browser extensions."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about two-way prompt masking and custom redaction rules."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Check, Code2, Copy, Download, Lock, Mail, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/email-signature-builder/content'
import {
  EMPTY_SIGNATURE_PROFILE,
  SAMPLE_SIGNATURE_PROFILE,
  buildSignatureHtml,
  inlineEmailCss,
  type SignatureProfile,
  type SignatureTemplate,
} from '../features/email-signature-builder/signature'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_EMAIL_HTML = `<style>
  body { font-family: Arial, sans-serif; color: #1e293b; }
  .card { background: #ffffff; border: 1px solid #e2e8f0; padding: 24px; border-radius: 8px; }
  .btn { background: #0f766e; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 6px; display: inline-block; }
</style>
<div class="card">
  <h2>Release v2.4 Live</h2>
  <p>Zero-upload browser utilities are ready for review.</p>
  <a class="btn" href="https://cleandevtools.com">Explore Tools</a>
</div>`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Watermark-Free Email Signature & CSS Inliner',
  description:
    'Create Outlook & Gmail safe HTML email signatures with zero promotional branding, plus flatten <style> rules into inline CSS offline.',
  features: [
    'Outlook Word-HTML and Gmail safe nested table signatures with zero promo links',
    'One-click Copy Rendered Signature preserving rich clickable links',
    'Built-in <style>-to-inline CSS email HTML flattener',
  ],
})

export function EmailSignatureBuilder() {
  usePageMeta(PAGE_META.emailSignatureBuilder)

  const [tab, setTab] = useState<'signature' | 'inliner'>('signature')
  const [profile, setProfile] = useState<SignatureProfile>(EMPTY_SIGNATURE_PROFILE)
  const [rawEmailHtml, setRawEmailHtml] = useState('')
  const [copiedRich, setCopiedRich] = useState(false)

  const hasProfile = Boolean(
    profile.fullName.trim() ||
      profile.company.trim() ||
      profile.email.trim() ||
      profile.phone.trim() ||
      profile.website.trim(),
  )
  const signatureHtml = useMemo(() => (hasProfile ? buildSignatureHtml(profile) : ''), [hasProfile, profile])

  const hasEmailHtml = rawEmailHtml.trim().length > 0
  const inlined = useMemo(
    () => (hasEmailHtml ? inlineEmailCss(rawEmailHtml) : null),
    [hasEmailHtml, rawEmailHtml],
  )

  const copyRenderedHtml = async (htmlStr: string) => {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
        const htmlBlob = new Blob([htmlStr], { type: 'text/html' })
        const textBlob = new Blob([htmlStr.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()], {
          type: 'text/plain',
        })
        await navigator.clipboard.write([
          new ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob }),
        ])
      } else {
        await navigator.clipboard.writeText(htmlStr)
      }
      setCopiedRich(true)
      setTimeout(() => setCopiedRich(false), 1800)
    } catch {
      await navigator.clipboard.writeText(htmlStr)
      setCopiedRich(true)
      setTimeout(() => setCopiedRich(false), 1800)
    }
  }

  const downloadHtml = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="email-sig-app-schema" data={APP_SCHEMA} />
      <JsonLd id="email-sig-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Email Signature & Inliner' }]} />

      <ToolHeader
        title="Watermark-Free Email"
        highlight="Signature & CSS Inliner"
        description="Build Outlook & Gmail-compatible HTML email signatures with zero promotional links, or flatten <style> rules into inline style attributes locally."
        badges={[
          { icon: Mail, label: 'Zero promo branding' },
          { icon: Lock, label: '100% browser-local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            {
              label: tab === 'signature' ? '1. Enter contact details' : '1. Paste HTML + <style>',
              active: tab === 'signature' ? !hasProfile : !hasEmailHtml,
              done: tab === 'signature' ? hasProfile : hasEmailHtml,
            },
            {
              label: tab === 'signature' ? '2. Customize template & color' : '2. Flatten CSS selectors',
              active: tab === 'signature' ? hasProfile : Boolean(inlined),
              done: tab === 'signature' ? hasProfile : Boolean(inlined),
            },
            {
              label: '3. Paste into Gmail / Outlook',
              active: tab === 'signature' ? hasProfile : Boolean(inlined),
              done: false,
            },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('signature')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'signature'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Visual Signature Builder
          </button>
          <button
            type="button"
            onClick={() => setTab('inliner')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'inliner'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            HTML Email CSS Inliner
          </button>
        </div>

        {tab === 'signature' ? (
          <>
            <Panel
              title="Step 1 · Contact Profile & Styling"
              icon={Mail}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setProfile(SAMPLE_SIGNATURE_PROFILE)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Sample Profile
                  </button>
                  {hasProfile ? (
                    <button
                      type="button"
                      onClick={() => setProfile(EMPTY_SIGNATURE_PROFILE)}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  value={profile.fullName}
                  onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder="Full Name"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.jobTitle}
                  onChange={(e) => setProfile((p) => ({ ...p, jobTitle: e.target.value }))}
                  placeholder="Job Title / Role"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.company}
                  onChange={(e) => setProfile((p) => ({ ...p, company: e.target.value }))}
                  placeholder="Company / Studio"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email Address"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone Number"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.website}
                  onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
                  placeholder="Website URL"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.avatarUrl}
                  onChange={(e) => setProfile((p) => ({ ...p, avatarUrl: e.target.value }))}
                  placeholder="Avatar / Logo Image URL (optional)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.ctaLabel}
                  onChange={(e) => setProfile((p) => ({ ...p, ctaLabel: e.target.value }))}
                  placeholder="CTA Button Label (optional)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  value={profile.ctaUrl}
                  onChange={(e) => setProfile((p) => ({ ...p, ctaUrl: e.target.value }))}
                  placeholder="CTA Button Link URL (optional)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={profile.template}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, template: e.target.value as SignatureTemplate }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="compact">Compact Accent Bar</option>
                  <option value="classic">Minimal Top Divider</option>
                  <option value="banner">Card Container Layout</option>
                </select>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={profile.accentHex}
                    onChange={(e) => setProfile((p) => ({ ...p, accentHex: e.target.value }))}
                    className="h-9 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                  />
                  <input
                    value={profile.accentHex}
                    onChange={(e) => setProfile((p) => ({ ...p, accentHex: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <input
                  value={profile.disclaimer}
                  onChange={(e) => setProfile((p) => ({ ...p, disclaimer: e.target.value }))}
                  placeholder="Legal disclaimer text (optional)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </Panel>

            {hasProfile ? (
              <Panel
                title="Step 2 & 3 · Rendered Preview & Direct Gmail / Outlook Copy"
                action={
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void copyRenderedHtml(signatureHtml)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      {copiedRich ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedRich ? 'Copied Rendered Signature!' : 'Copy Rendered Signature'}
                    </button>
                    <CopyButton value={signatureHtml} label="Copy HTML" />
                  </div>
                }
              >
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm dark:border-slate-700">
                  <div dangerouslySetInnerHTML={{ __html: signatureHtml }} />
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    Tip: Paste directly into Gmail Settings → Signature or Outlook Web → Signature.
                  </span>
                  <button
                    type="button"
                    onClick={() => downloadHtml(signatureHtml, 'email-signature.html')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download signature.html
                  </button>
                </div>
              </Panel>
            ) : null}
          </>
        ) : (
          <>
            <Panel
              title="Step 1 · Paste HTML + <style> Block"
              icon={Code2}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRawEmailHtml(SAMPLE_EMAIL_HTML)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    Load Sample Template
                  </button>
                  {hasEmailHtml ? (
                    <button
                      type="button"
                      onClick={() => setRawEmailHtml('')}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              }
            >
              <textarea
                rows={8}
                value={rawEmailHtml}
                onChange={(e) => setRawEmailHtml(e.target.value)}
                placeholder="Paste HTML containing <style> tag/class/id selectors to flatten into inline style attributes..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </Panel>

            {inlined ? (
              <>
                <StatStrip
                  items={[
                    { label: 'CSS Rules Inlined', value: String(inlined.rulesInlined), tone: 'ok' },
                    { label: 'Output Size', value: `${inlined.html.length} chars` },
                    { label: 'Style Blocks Left', value: '0' },
                    { label: 'Tracking Pixels', value: '0' },
                  ]}
                />

                <Panel
                  title="Step 2 & 3 · Inlined Outlook/Gmail-Safe HTML"
                  action={<CopyButton value={inlined.html} label="Copy Inlined HTML" />}
                >
                  <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    {inlined.html}
                  </pre>
                  <button
                    type="button"
                    onClick={() => downloadHtml(inlined.html, 'email-inlined.html')}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    Download Inlined HTML
                  </button>
                </Panel>
              </>
            ) : null}
          </>
        )}
      </div>

      <ToolGuide
        howToTitle="How to Build Watermark-Free Email Signatures & Inline Email CSS"
        howToIntro="Generate Outlook-compatible table signatures without backlinks and convert email stylesheets to inline CSS offline."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Email Signature & CSS Inliner Questions"
        faqIntro="How Gmail clipboard pasting and Outlook table formatting work."
        faqs={FAQ_ITEMS}
        toolId="email-signature-builder"
        category="Text"
      />
    </div>
  )
}

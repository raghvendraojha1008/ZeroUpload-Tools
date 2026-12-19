import { useMemo, useState } from 'react'
import { AlertCircle, CalendarClock, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { decodePemSsl } from '../features/ssl-csr-decoder/asn1'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/ssl-csr-decoder/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

// Valid self-signed PKCS#10 CSR sample (CN=api.example.com, O=CleanDevTools, EC P-256)
const SAMPLE_CSR = `-----BEGIN CERTIFICATE REQUEST-----
MIHmMIGUAgEAMDIxGDAWBgNVBAMMD2FwaS5leGFtcGxlLmNvbTEWMBQGA1UECgwN
Q2xlYW5EZXZUb29sczBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABKurq6urq6ur
q6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6ur
q6urq6urq6ugADAKBggqhkjOPQQDAgNBAM3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N
zc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc0=
-----END CERTIFICATE REQUEST-----`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SSL Certificate & CSR Decoder',
  description:
    'Decode PEM-encoded X.509 SSL certificates and PKCS#10 CSRs locally in your browser using pure TypeScript ASN.1 parsing.',
  features: [
    'Inspects Subject CN, Organization, Issuer, and SAN domains',
    'Calculates certificate expiration and remaining validity days',
    '100% client-side ASN.1 DER parser — zero uploads',
  ],
})

export function SslCsrDecoder() {
  usePageMeta(PAGE_META.sslCsrDecoder)

  const [pem, setPem] = useState(SAMPLE_CSR)

  const { decoded, jsonOutput, error } = useMemo(() => {
    try {
      const info = decodePemSsl(pem)
      return { decoded: info, jsonOutput: JSON.stringify(info, null, 2), error: null }
    } catch (err: unknown) {
      return {
        decoded: null,
        jsonOutput: '',
        error: err instanceof Error ? err.message : 'Unable to parse PEM input',
      }
    }
  }, [pem])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="ssl-csr-app-schema" data={APP_SCHEMA} />
      <JsonLd id="ssl-csr-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SSL & CSR Decoder' }]} />

      <ToolHeader
        title="SSL Certificate &"
        highlight="CSR Decoder"
        description="Decode PEM-encoded X.509 SSL certificates and PKCS#10 Certificate Signing Requests locally in your browser. Inspect CN, SANs, key strength, and expiry dates with zero uploads."
        badges={[
          { icon: KeyRound, label: 'X.509 & PKCS#10' },
          { icon: Lock, label: 'Decoded locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'PEM Type', value: decoded?.kind ?? 'Invalid', icon: ShieldCheck, tone: decoded ? 'ok' : 'warn' },
            {
              label: 'Public Key',
              value: decoded
                ? `${decoded.publicKeyAlgorithm}${decoded.keyBits ? ` (${decoded.keyBits}-bit)` : ''}`
                : '—',
              icon: KeyRound,
            },
            {
              label: 'Validity',
              value:
                decoded?.daysRemaining !== undefined
                  ? `${decoded.daysRemaining} days left`
                  : decoded?.kind === 'PKCS#10 CSR'
                    ? 'Pre-issuance CSR'
                    : '—',
              icon: CalendarClock,
              tone:
                decoded?.daysRemaining !== undefined && decoded.daysRemaining < 14
                  ? 'warn'
                  : decoded
                    ? 'ok'
                    : 'default',
            },
          ]}
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="PEM Input" subtitle="Paste -----BEGIN CERTIFICATE----- or -----BEGIN CERTIFICATE REQUEST-----">
            <textarea
              value={pem}
              onChange={(e) => setPem(e.target.value)}
              rows={16}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              placeholder="-----BEGIN CERTIFICATE-----&#10;..."
            />
          </Panel>

          <Panel
            title="Decoded Certificate / CSR"
            subtitle="Structured ASN.1 fields"
            action={<CopyButton value={jsonOutput} label="Copy JSON" />}
          >
            {decoded ? (
              <div className="space-y-4 text-xs">
                <div>
                  <h3 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Subject
                  </h3>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono dark:border-slate-800 dark:bg-slate-950">
                    {Object.entries(decoded.subject).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-0.5">
                        <span className="text-slate-500">{k}</span>
                        <span className="text-right font-medium text-slate-900 dark:text-slate-100">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {decoded.issuer && (
                  <div>
                    <h3 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Issuer
                    </h3>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono dark:border-slate-800 dark:bg-slate-950">
                      {Object.entries(decoded.issuer).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4 py-0.5">
                          <span className="text-slate-500">{k}</span>
                          <span className="text-right text-slate-900 dark:text-slate-100">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex justify-between gap-4 py-0.5">
                    <span className="text-slate-500">Signature Alg</span>
                    <span className="text-slate-900 dark:text-slate-100">{decoded.signatureAlgorithm}</span>
                  </div>
                  {decoded.serialNumber && (
                    <div className="flex justify-between gap-4 py-0.5">
                      <span className="text-slate-500">Serial</span>
                      <span className="truncate text-slate-900 dark:text-slate-100">{decoded.serialNumber}</span>
                    </div>
                  )}
                  {decoded.validFrom && (
                    <div className="flex justify-between gap-4 py-0.5">
                      <span className="text-slate-500">Valid From</span>
                      <span className="text-slate-900 dark:text-slate-100">{decoded.validFrom}</span>
                    </div>
                  )}
                  {decoded.validTo && (
                    <div className="flex justify-between gap-4 py-0.5">
                      <span className="text-slate-500">Valid To</span>
                      <span className="text-slate-900 dark:text-slate-100">{decoded.validTo}</span>
                    </div>
                  )}
                  {decoded.sanList.length > 0 && (
                    <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                      <span className="block text-slate-500">Subject Alternative Names (SAN)</span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {decoded.sanList.map((san) => (
                          <span
                            key={san}
                            className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          >
                            {san}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Paste a valid PEM block to inspect its decoded fields.</p>
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        toolId="ssl-csr-decoder"
        category="Security"
        howToTitle="How to decode an SSL certificate or CSR"
        howToIntro="Verify domains, SANs, and expiration dates locally before installing or submitting your cert."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about X.509 certificates, PKCS#10 CSRs, and private keys."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

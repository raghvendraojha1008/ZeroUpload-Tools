import { useEffect, useState } from 'react'
import { AlertCircle, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/saml-decoder/content'
import { decodeSamlPayload, type SamlDecodedResult } from '../features/saml-decoder/saml'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_SAML_XML = `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" ID="_demo123" Version="2.0" IssueInstant="2026-12-18T12:00:00Z">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://idp.example.com/sso</saml:Issuer>
  <saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" Version="2.0">
    <saml:Subject>
      <saml:NameID>alex.mercer@example.com</saml:NameID>
    </saml:Subject>
    <saml:Conditions NotBefore="2026-12-18T11:55:00Z" NotOnOrAfter="2026-12-18T12:05:00Z">
      <saml:AudienceRestriction>
        <saml:Audience>https://app.example.com/saml/acs</saml:Audience>
      </saml:AudienceRestriction>
    </saml:Conditions>
    <saml:AttributeStatement>
      <saml:Attribute Name="role"><saml:AttributeValue>admin</saml:AttributeValue></saml:Attribute>
    </saml:AttributeStatement>
  </saml:Assertion>
</samlp:Response>`

const SAMPLE_B64 = typeof btoa === 'function' ? btoa(SAMPLE_SAML_XML) : SAMPLE_SAML_XML

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Zero-Upload SAML Response & Request Decoder',
  description:
    'Decode Base64 and DEFLATE-compressed SAMLRequest/SAMLResponse payloads into pretty XML and extracted SSO claims locally.',
  features: [
    'Auto-unwraps URL encoding, Base64, and DEFLATE-raw',
    'Extracts Issuer, NameID, Audience, Conditions, and Attributes',
    '100% client-side — never leaks enterprise SSO assertions',
  ],
})

export function SamlDecoder() {
  usePageMeta(PAGE_META.samlDecoder)

  const [input, setInput] = useState(SAMPLE_B64)
  const [decoded, setDecoded] = useState<SamlDecodedResult>({
    xml: '',
    issuer: '',
    nameId: '',
    audience: '',
    notBefore: '',
    notOnOrAfter: '',
    attributes: [],
    encodingDetected: 'Base64',
  })

  useEffect(() => {
    let canceled = false
    decodeSamlPayload(input).then((res) => {
      if (!canceled) setDecoded(res)
    })
    return () => {
      canceled = true
    }
  }, [input])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="saml-decoder-app-schema" data={APP_SCHEMA} />
      <JsonLd id="saml-decoder-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SAML Decoder' }]} />

      <ToolHeader
        title="Zero-Upload SAML"
        highlight="Decoder & Inspector"
        description="Decode Base64 and DEFLATE-compressed SAMLResponse / SAMLRequest assertions, inspect Issuer/NameID claims, and format XML locally."
        badges={[
          { icon: ShieldCheck, label: 'Handles DEFLATE + Base64' },
          { icon: Lock, label: 'SSO tokens stay local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Encoding', value: decoded.encodingDetected, icon: KeyRound },
            { label: 'NameID / Subject', value: decoded.nameId || '—', icon: ShieldCheck },
            { label: 'Attributes', value: String(decoded.attributes.length), icon: Lock, tone: decoded.error ? 'warn' : 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="SAML Input (Base64 / URL / XML)"
            icon={KeyRound}
            action={
              <button type="button" onClick={() => setInput(SAMPLE_B64)} className="text-xs font-semibold text-indigo-600 dark:text-cyan-400">
                Reset sample
              </button>
            }
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste Base64 SAMLResponse, SAMLRequest redirect URL, or raw XML..."
              rows={15}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>

          <div className="space-y-4">
            <Panel title="Extracted SSO Claims" icon={ShieldCheck}>
              {decoded.error ? (
                <div className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{decoded.error}</span>
                </div>
              ) : (
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Issuer</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">{decoded.issuer || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">NameID</dt>
                    <dd className="font-mono font-medium text-indigo-600 dark:text-cyan-400 truncate">{decoded.nameId || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Audience</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200 truncate">{decoded.audience || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Valid Window</dt>
                    <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {decoded.notBefore || '—'} → {decoded.notOnOrAfter || '—'}
                    </dd>
                  </div>
                  {decoded.attributes.map((a) => (
                    <div key={a.name} className="flex justify-between gap-2 border-t border-slate-100 pt-1.5 dark:border-slate-800">
                      <dt className="font-mono text-slate-500">{a.name}</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">{a.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Panel>

            <Panel
              title="Pretty XML"
              icon={Lock}
              action={decoded.xml ? <CopyButton value={decoded.xml} label="Copy XML" variant="solid" /> : null}
            >
              <pre className="scroll-slim max-h-64 overflow-auto rounded-lg border border-slate-200 bg-slate-50/70 p-3 font-mono text-[11px] leading-relaxed dark:border-slate-800 dark:bg-slate-900/60">
                {decoded.xml || '—'}
              </pre>
            </Panel>
          </div>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to decode SAML assertions safely"
        howToIntro="Inspect corporate SSO SAMLResponse and DEFLATE-compressed SAMLRequest payloads locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="HTTP-Redirect DEFLATE inflation and zero-upload SSO debugging."
        faqs={FAQ_ITEMS}
        toolId="saml-decoder"
        category="Security"
      />
    </div>
  )
}

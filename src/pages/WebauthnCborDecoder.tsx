import { useMemo, useState } from 'react'
import { AlertCircle, Fingerprint, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/webauthn-cbor-decoder/content'
import { decodeWebAuthnInput } from '../features/webauthn-cbor-decoder/cbor'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

// Sample CBOR map: { "fmt": "none", "authData": <37+ bytes>, "attStmt": {} }
const SAMPLE_CBOR = 'a263666d74646e6f6e656761747453746d74a0'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'WebAuthn Passkey & CBOR Debugger',
  description:
    'Decode Hex, Base64, or Base64URL CBOR payloads, WebAuthn attestationObject, authenticatorData flags, AAGUID, and COSE keys to JWK locally.',
  features: [
    'Full RFC 8949 CBOR decoder for Hex, Base64, and Base64URL',
    'Extracts WebAuthn UP/UV/BE/BS flags, AAGUID, and COSE JWK',
    'Built-in live browser Passkey creation tester',
  ],
})

export function WebauthnCborDecoder() {
  usePageMeta(PAGE_META.webauthnCborDecoder)

  const [input, setInput] = useState(SAMPLE_CBOR)
  const [liveError, setLiveError] = useState<string | null>(null)

  const { decoded, jsonOutput, error } = useMemo(() => {
    if (!input.trim()) return { decoded: null, jsonOutput: '', error: null }
    try {
      const res = decodeWebAuthnInput(input)
      return { decoded: res, jsonOutput: JSON.stringify(res, null, 2), error: null }
    } catch (err: unknown) {
      return {
        decoded: null,
        jsonOutput: '',
        error: err instanceof Error ? err.message : 'Unable to decode CBOR payload',
      }
    }
  }, [input])

  const handleTestPasskey = async () => {
    setLiveError(null)
    if (typeof navigator === 'undefined' || !navigator.credentials?.create) {
      setLiveError('WebAuthn is unavailable in this browser context.')
      return
    }
    try {
      const challenge = new Uint8Array(32)
      crypto.getRandomValues(challenge)
      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'CleanDevTools Passkey Tester', id: window.location.hostname },
          user: {
            id: new Uint8Array([1, 2, 3, 4]),
            name: 'demo@cleandevtools.com',
            displayName: 'Demo User',
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          timeout: 60_000,
          attestation: 'none',
        },
      })) as PublicKeyCredential | null

      if (!cred) return
      const resp = cred.response as AuthenticatorAttestationResponse
      const bytes = new Uint8Array(resp.attestationObject)
      let bin = ''
      for (const b of bytes) bin += String.fromCharCode(b)
      const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
      setInput(b64url)
    } catch (err: unknown) {
      setLiveError(err instanceof Error ? err.message : 'Passkey test cancelled or unsupported')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="webauthn-cbor-app-schema" data={APP_SCHEMA} />
      <JsonLd id="webauthn-cbor-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'WebAuthn & CBOR Debugger' }]} />

      <ToolHeader
        title="WebAuthn Passkey &"
        highlight="CBOR Debugger"
        description="Decode Hex, Base64, or Base64URL CBOR payloads and WebAuthn attestationObjects locally. Inspect UP/UV/BE/BS flags, AAGUID, Credential ID, and COSE public keys in JWK format."
        badges={[
          { icon: Fingerprint, label: 'FIDO2 & RFC 8949' },
          { icon: Lock, label: 'Decoded locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleTestPasskey}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Fingerprint className="h-3.5 w-3.5" />
            Test Passkey in Browser
          </button>
          <button
            type="button"
            onClick={() => setInput(SAMPLE_CBOR)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Load Sample CBOR
          </button>
        </div>

        <StatStrip
          items={[
            { label: 'Payload Kind', value: String(decoded?.kind ?? '—'), icon: KeyRound, tone: decoded ? 'ok' : 'default' },
            {
              label: 'Attestation Format',
              value: decoded?.fmt ? String(decoded.fmt) : 'Generic CBOR',
              icon: ShieldCheck,
            },
            { label: 'Execution', value: 'Zero server logging', icon: Lock, tone: 'ok' },
          ]}
        />

        {(error || liveError) && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error ?? liveError}</span>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="CBOR / AttestationObject Input" subtitle="Hex, Base64, or Base64URL">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          <Panel
            title="Decoded Output & JWK"
            subtitle="Structured flags, AAGUID & COSE key"
            action={<CopyButton value={jsonOutput} label="Copy JSON" />}
          >
            <textarea
              readOnly
              value={jsonOutput}
              rows={15}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
        </div>
      </div>

      <ToolGuide
        toolId="webauthn-cbor-decoder"
        category="Security"
        howToTitle="How to debug WebAuthn & CBOR payloads"
        howToIntro="Inspect Passkey attestation responses and COSE public keys locally in seconds."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about CBOR, authenticatorData flags, and Passkey debugging."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

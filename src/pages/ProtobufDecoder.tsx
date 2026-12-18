import { useMemo, useState } from 'react'
import { AlertCircle, Binary, Cpu, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/protobuf-decoder/content'
import { decodeProtobufWire, parseBytesInput } from '../features/protobuf-decoder/protobuf'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_HEX = '08 96 01 12 0b 43 6c 65 61 6e 44 65 76 54 6f 6f'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Schema-Free Protobuf Wire Decoder',
  description:
    'Decode raw Protocol Buffers Hex or Base64 wire payloads into readable JSON fields and wire types without needing a .proto file.',
  features: [
    'Decodes Hex and Base64 Protobuf wire payloads',
    'Recursive nested message and UTF-8 string detection',
    '100% client-side — zero server uploads',
  ],
})

export function ProtobufDecoder() {
  usePageMeta(PAGE_META.protobufDecoder)

  const [input, setInput] = useState(SAMPLE_HEX)

  const { json, fieldCount, byteLen, error } = useMemo(() => {
    try {
      const bytes = parseBytesInput(input)
      if (bytes.length === 0) return { json: '', fieldCount: 0, byteLen: 0, error: null }
      const fields = decodeProtobufWire(bytes)
      return {
        json: JSON.stringify(fields, null, 2),
        fieldCount: fields.length,
        byteLen: bytes.length,
        error: null,
      }
    } catch (err: unknown) {
      return {
        json: '',
        fieldCount: 0,
        byteLen: 0,
        error: err instanceof Error ? err.message : 'Invalid Protobuf wire payload',
      }
    }
  }, [input])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="protobuf-decoder-app-schema" data={APP_SCHEMA} />
      <JsonLd id="protobuf-decoder-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Protobuf Decoder' }]} />

      <ToolHeader
        title="Schema-Free Protobuf"
        highlight="Wire Decoder"
        description="Decode raw Hex or Base64 Protocol Buffers payloads into structured field numbers, wire types, nested messages, and strings — no .proto file required."
        badges={[
          { icon: ShieldCheck, label: 'No .proto needed' },
          { icon: Lock, label: 'Decoded locally' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Payload Size', value: `${byteLen} bytes`, icon: Binary },
            { label: 'Top Fields', value: String(fieldCount), icon: Cpu, tone: fieldCount > 0 ? 'ok' : 'default' },
            { label: 'Status', value: error ? 'Wire Error' : 'Decoded', icon: ShieldCheck, tone: error ? 'warn' : 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Raw Protobuf (Hex or Base64)"
            icon={Binary}
            action={
              <button type="button" onClick={() => setInput(SAMPLE_HEX)} className="text-xs font-semibold text-indigo-600 dark:text-cyan-400">
                Reset sample
              </button>
            }
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste Hex bytes (08 96 01 ...) or Base64..."
              rows={14}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>

          <Panel
            title="Decoded Wire JSON"
            icon={Cpu}
            action={json ? <CopyButton value={json} label="Copy JSON" variant="solid" /> : null}
          >
            {error ? (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-800 dark:border-rose-950/60 dark:bg-rose-950/30 dark:text-rose-300">
                <AlertCircle className="size-4 shrink-0" />
                <span className="font-mono">{error}</span>
              </div>
            ) : (
              <textarea
                readOnly
                value={json}
                rows={14}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
              />
            )}
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to decode Protobuf wire bytes without a schema"
        howToIntro="Inspect gRPC and binary Protobuf payloads locally in Hex or Base64."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="How Protobuf wire types and nested message detection work."
        faqs={FAQ_ITEMS}
        toolId="protobuf-decoder"
        category="Dev"
      />
    </div>
  )
}

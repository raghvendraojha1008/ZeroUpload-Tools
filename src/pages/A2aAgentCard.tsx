import { useMemo, useState } from 'react'
import { AlertCircle, Bot, CheckCircle2, Download, Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import {
  buildA2aAgentCard,
  validateA2aAgentCard,
  type A2aSkillInput,
  type ProtocolBinding,
} from '../features/a2a-agent-card/a2a'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/a2a-agent-card/content'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'A2A Agent Card Generator & Validator',
  description:
    'Generate and validate A2A v1.0 /.well-known/agent-card.json manifests locally in your browser with zero uploads.',
  features: [
    'Interactive A2A v1.0 Agent Card builder and live JSON validator',
    'Supports JSONRPC, HTTP+JSON, and GRPC protocol bindings',
    'Direct handoff to LLM Token Counter for manifest size checks',
  ],
})

export function A2aAgentCard() {
  usePageMeta(PAGE_META.a2aAgentCard)

  const [mode, setMode] = useState<'build' | 'validate'>('build')
  const [name, setName] = useState('Invoice Audit Agent')
  const [description, setDescription] = useState(
    'Validates freelance invoices, tax fields, and payment fee splits.',
  )
  const [version, setVersion] = useState('1.0.0')
  const [endpointUrl, setEndpointUrl] = useState('https://api.example.com/a2a')
  const [protocolBinding, setProtocolBinding] = useState<ProtocolBinding>('JSONRPC')
  const [streaming, setStreaming] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(false)
  const [skills, setSkills] = useState<A2aSkillInput[]>([
    {
      id: 'audit-invoice',
      name: 'Audit Invoice',
      description: 'Checks line items and tax totals against policy.',
      tags: ['finance', 'invoice'],
    },
  ])
  const [customJson, setCustomJson] = useState('')

  const generatedJson = useMemo(
    () =>
      JSON.stringify(
        buildA2aAgentCard({
          name,
          description,
          version,
          endpointUrl,
          protocolBinding,
          streaming,
          pushNotifications,
          defaultInputModes: ['text/plain', 'application/json'],
          defaultOutputModes: ['application/json'],
          skills,
        }),
        null,
        2,
      ),
    [name, description, version, endpointUrl, protocolBinding, streaming, pushNotifications, skills],
  )

  const activeJson = mode === 'build' ? generatedJson : customJson || generatedJson
  const validation = useMemo(() => validateA2aAgentCard(activeJson), [activeJson])

  const handleDownload = () => {
    const blob = new Blob([activeJson], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'agent-card.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="a2a-agent-card-app-schema" data={APP_SCHEMA} />
      <JsonLd id="a2a-agent-card-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'A2A Agent Card' }]} />

      <ToolHeader
        title="A2A Agent Card"
        highlight="Generator & Validator"
        description="Build and validate A2A v1.0 /.well-known/agent-card.json manifests locally in your browser. Configure protocol bindings, capabilities, and agent skills with zero server uploads."
        badges={[
          { icon: Bot, label: 'A2A v1.0 spec' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('build')}
            className={`rounded-lg border px-3 py-2 text-xs font-medium ${
              mode === 'build'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Visual Builder
          </button>
          <button
            type="button"
            onClick={() => {
              if (!customJson) setCustomJson(generatedJson)
              setMode('validate')
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-medium ${
              mode === 'validate'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Paste &amp; Validate JSON
          </button>
        </div>

        <StatStrip
          items={[
            {
              label: 'A2A v1.0 Status',
              value: validation.valid ? 'Valid Manifest' : 'Needs Fixes',
              icon: validation.valid ? CheckCircle2 : AlertCircle,
              tone: validation.valid ? 'ok' : 'warn',
            },
            { label: 'Binding', value: protocolBinding, icon: Bot },
            { label: 'Skills', value: String(skills.length), icon: ShieldCheck },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          {mode === 'build' ? (
            <Panel title="Agent Card Fields" subtitle="Edit metadata, protocol binding, and skills">
              <div className="space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Agent Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Version</span>
                    <input
                      type="text"
                      value={version}
                      onChange={(e) => setVersion(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono dark:border-slate-800 dark:bg-slate-950"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Description</span>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Endpoint URL</span>
                    <input
                      type="url"
                      value={endpointUrl}
                      onChange={(e) => setEndpointUrl(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono dark:border-slate-800 dark:bg-slate-950"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Binding</span>
                    <select
                      value={protocolBinding}
                      onChange={(e) => setProtocolBinding(e.target.value as ProtocolBinding)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <option value="JSONRPC">JSONRPC</option>
                      <option value="HTTP+JSON">HTTP+JSON</option>
                      <option value="GRPC">GRPC</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap gap-5 pt-1">
                  <Switch checked={streaming} onChange={setStreaming} label="Streaming" />
                  <Switch checked={pushNotifications} onChange={setPushNotifications} label="Push Notifications" />
                </div>

                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Skills</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSkills((prev) => [
                          ...prev,
                          {
                            id: `skill-${prev.length + 1}`,
                            name: 'New Skill',
                            description: 'Describe what this skill handles.',
                            tags: ['a2a'],
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                    >
                      <Plus className="h-3 w-3" /> Add Skill
                    </button>
                  </div>

                  <div className="space-y-2">
                    {skills.map((skill, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={skill.id}
                            placeholder="skill-id"
                            onChange={(e) =>
                              setSkills((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, id: e.target.value } : s)),
                              )
                            }
                            className="w-1/3 rounded border border-slate-200 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-900"
                          />
                          <input
                            type="text"
                            value={skill.name}
                            placeholder="Skill Name"
                            onChange={(e) =>
                              setSkills((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)),
                              )
                            }
                            className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => setSkills((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Remove skill"
                            className="text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={skill.description}
                          placeholder="Skill description"
                          onChange={(e) =>
                            setSkills((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s)),
                            )
                          }
                          className="mt-2 w-full rounded border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="Paste agent-card.json" subtitle="Validate any A2A manifest locally">
              <textarea
                value={customJson}
                onChange={(e) => setCustomJson(e.target.value)}
                rows={18}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </Panel>
          )}

          <div className="space-y-4">
            <Panel
              title="agent-card.json Output"
              subtitle="Serve at /.well-known/agent-card.json"
              action={
                <div className="flex items-center gap-2">
                  <CopyButton value={activeJson} label="Copy JSON" />
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .json
                  </button>
                </div>
              }
            >
              <textarea
                readOnly
                value={activeJson}
                rows={15}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </Panel>

            {validation.issues.length > 0 && (
              <Panel title="Validation Checks" subtitle="A2A v1.0 schema audit">
                <ul className="space-y-1.5 text-xs">
                  {validation.issues.map((issue, idx) => (
                    <li
                      key={idx}
                      className={`rounded-lg px-3 py-1.5 ${
                        issue.level === 'error'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                          : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      }`}
                    >
                      <span className="font-mono font-semibold">{issue.field}</span>: {issue.message}
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
        </div>

        <PipelineBar
          targets={[{ label: 'Check Manifest Tokens', to: '/tools/llm-token-counter', payload: activeJson }]}
        />
      </div>

      <ToolGuide
        toolId="a2a-agent-card"
        category="Dev"
        howToTitle="How to generate and validate an A2A Agent Card"
        howToIntro="Create compliant /.well-known/agent-card.json discovery manifests in three steps."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about A2A v1.0 Agent Cards and protocol bindings."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

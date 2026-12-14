import { useMemo, useState } from 'react'
import { AlertCircle, Download, FileCode2, Lock, ShieldCheck, Workflow } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/openapi-to-ts/content'
import { convertOpenApi, type OpenApiTarget } from '../features/openapi-to-ts/openapi'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const SAMPLE_SPEC = JSON.stringify(
  {
    openapi: '3.0.3',
    info: { title: 'Projects API', version: '1.0.0' },
    servers: [{ url: 'https://api.example.com/v1' }],
    components: {
      schemas: {
        Project: {
          type: 'object',
          required: ['id', 'name', 'status'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            status: { type: 'string', enum: ['active', 'archived'] },
            budgetCents: { type: 'integer' },
          },
        },
        CreateProjectBody: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            budgetCents: { type: 'integer' },
          },
        },
      },
    },
    paths: {
      '/projects/{projectId}': {
        get: {
          operationId: 'getProject',
          parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } } },
          },
        },
      },
      '/projects': {
        post: {
          operationId: 'createProject',
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateProjectBody' } } },
          },
          responses: {
            '201': { content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } } },
          },
        },
      },
    },
  },
  null,
  2,
)

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'OpenAPI / Swagger to TypeScript SDK & Zod Generator',
  description:
    'Convert OpenAPI 3.x JSON specifications into typed TypeScript fetch() clients, interfaces, and Zod validation schemas locally.',
  features: [
    'Generates typed TypeScript fetch() API client functions',
    'Extracts components.schemas into interfaces or Zod schemas',
    'Resolves $ref pointers, enums, path params, and JSON bodies',
    '100% client-side — no SwaggerHub login or paid seats',
  ],
})

export function OpenApiToTs() {
  const toast = useToast()
  usePageMeta(PAGE_META.openApiToTs)

  const [specInput, setSpecInput] = usePersistedState('cdt-openapi-input', SAMPLE_SPEC)
  const [target, setTarget] = useState<OpenApiTarget>('typescript-client')

  const result = useMemo(() => convertOpenApi(specInput, target), [specInput, target])

  function downloadCode() {
    if (!result.code) return
    const filename = target === 'zod' ? 'schemas.ts' : target === 'interfaces-only' ? 'types.d.ts' : 'api-client.ts'
    triggerDownload(result.code, filename, 'text/plain;charset=utf-8')
    toast(`Downloaded ${filename}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="openapi-ts-app-schema" data={APP_SCHEMA} />
      <JsonLd id="openapi-ts-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'OpenAPI to TypeScript' }]} />

      <ToolHeader
        title="OpenAPI / Swagger"
        highlight="to TypeScript SDK"
        description="Paste an OpenAPI 3.x JSON spec to generate typed TypeScript fetch() client functions, interfaces, or Zod schemas locally — no paid SDK seats."
        badges={[
          { icon: ShieldCheck, label: 'Typed fetch() SDK' },
          { icon: Lock, label: 'Private API specs' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Schemas', value: String(result.schemaCount), icon: FileCode2 },
            { label: 'Endpoints', value: String(result.endpointCount), icon: Workflow },
            { label: 'Status', value: result.error ? 'Syntax Error' : 'Valid OpenAPI', icon: ShieldCheck, tone: result.error ? 'warn' : 'ok' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="OpenAPI 3.x JSON Spec"
            icon={Workflow}
            action={
              <button type="button" onClick={() => setSpecInput(SAMPLE_SPEC)} className="text-xs font-semibold text-indigo-600 dark:text-cyan-400">
                Reset sample
              </button>
            }
          >
            <textarea
              value={specInput}
              onChange={(e) => setSpecInput(e.target.value)}
              rows={17}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>

          <Panel
            title="Generated Output"
            icon={FileCode2}
            action={
              <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {([
                  { id: 'typescript-client', label: 'Client SDK' },
                  { id: 'interfaces-only', label: 'Interfaces' },
                  { id: 'zod', label: 'Zod' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTarget(t.id)}
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
                      target === t.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-4">
              {result.error ? (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-800 dark:border-rose-950/60 dark:bg-rose-950/30 dark:text-rose-300">
                  <AlertCircle className="size-4 shrink-0 text-rose-500" />
                  <span className="font-mono">{result.error}</span>
                </div>
              ) : (
                <textarea
                  readOnly
                  value={result.code}
                  rows={15}
                  className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
                />
              )}

              {result.code && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <CopyButton value={result.code} label="Copy Code" variant="solid" />
                  <button
                    type="button"
                    onClick={downloadCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
        howToTitle="How to generate a TypeScript SDK from OpenAPI"
        howToIntro="Turn internal OpenAPI 3.x JSON specifications into typed fetch() clients and Zod schemas locally."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Supported OpenAPI features, $ref resolution, and Zod refinements."
        faqs={FAQ_ITEMS}
        toolId="openapi-to-ts"
        category="Dev"
      />
    </div>
  )
}

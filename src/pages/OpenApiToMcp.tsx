import { useMemo, useState } from 'react'
import { AlertCircle, Code2, Download, Lock, Plug, Workflow } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/openapi-to-mcp/content'
import { convertOpenApiToMcp } from '../features/openapi-to-mcp/mcpGen'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_OPENAPI = JSON.stringify(
  {
    openapi: '3.0.3',
    info: { title: 'Orders API', version: '1.0.0' },
    paths: {
      '/orders/{orderId}': {
        get: {
          operationId: 'getOrder',
          summary: 'Fetch an order by ID',
          parameters: [
            { name: 'orderId', in: 'path', required: true, schema: { type: 'string' }, description: 'Order UUID' },
          ],
        },
      },
      '/orders': {
        post: {
          operationId: 'createOrder',
          summary: 'Create a new customer order',
          requestBody: {
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateOrderInput' },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        CreateOrderInput: {
          type: 'object',
          required: ['customerId', 'amountCents'],
          properties: {
            customerId: { type: 'string', description: 'Customer identifier' },
            amountCents: { type: 'integer', description: 'Order total in cents' },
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
  name: 'OpenAPI to MCP Tool Schema Generator',
  description:
    'Convert OpenAPI 3.x JSON specifications into Model Context Protocol (MCP) tools/list JSON schemas and TypeScript server.tool() stubs locally.',
  features: [
    'Resolves local #/components/schemas $ref definitions',
    'Generates MCP tools/list JSON and TypeScript handler stubs',
    'Direct handoff to LLM Token Counter for prompt budget checks',
  ],
})

export function OpenApiToMcp() {
  usePageMeta(PAGE_META.openApiToMcp)

  const [specInput, setSpecInput] = useState('')
  const [outputTab, setOutputTab] = useState<'json' | 'ts'>('json')

  const { result, error } = useMemo(() => {
    if (!specInput.trim()) return { result: null, error: null }
    try {
      return { result: convertOpenApiToMcp(specInput), error: null }
    } catch (err: unknown) {
      return {
        result: null,
        error: err instanceof Error ? err.message : 'Unable to parse OpenAPI JSON',
      }
    }
  }, [specInput])

  const activeOutput = result ? (outputTab === 'json' ? result.mcpJson : result.tsStubs) : ''

  const handleDownload = () => {
    if (!activeOutput) return
    const ext = outputTab === 'json' ? 'json' : 'ts'
    const blob = new Blob([activeOutput], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mcp-tools.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="openapi-to-mcp-app-schema" data={APP_SCHEMA} />
      <JsonLd id="openapi-to-mcp-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'OpenAPI to MCP' }]} />

      <ToolHeader
        title="OpenAPI to"
        highlight="MCP Tool Schemas"
        description="Convert OpenAPI 3.x REST specifications into Model Context Protocol (MCP) tools/list JSON schemas and TypeScript server.tool() stubs locally in your browser."
        badges={[
          { icon: Plug, label: 'MCP tools/list & TS' },
          { icon: Lock, label: '100% in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: 'Paste OpenAPI 3.x JSON', done: Boolean(result), active: !specInput.trim() },
            { label: 'Switch JSON / TS Stubs', active: Boolean(result) },
            { label: 'Copy or Check Tokens', active: Boolean(result) },
          ]}
        />

        {result && (
          <StatStrip
            items={[
              {
                label: 'MCP Tools Generated',
                value: String(result.tools.length),
                icon: Workflow,
                tone: result.tools.length > 0 ? 'ok' : 'default',
              },
              { label: '$ref Resolution', value: 'Local JSON Pointer', icon: Code2 },
              { label: 'Network Calls', value: '0 · Browser Only', icon: Lock, tone: 'ok' },
            ]}
          />
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className={`grid gap-4 ${result ? 'lg:grid-cols-2' : ''}`}>
          <Panel
            title="OpenAPI 3.x JSON Input"
            subtitle="Paste Swagger / OpenAPI JSON"
            action={
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSpecInput(SAMPLE_OPENAPI)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={() => setSpecInput('')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  Clear
                </button>
              </div>
            }
          >
            <textarea
              value={specInput}
              onChange={(e) => setSpecInput(e.target.value)}
              rows={17}
              spellCheck={false}
              placeholder="Paste your OpenAPI 3.x JSON specification here..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>

          {result && (
          <Panel
            title="MCP Output"
            subtitle="Ready for Claude, Cursor, or your MCP SDK server"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOutputTab('json')}
                  className={`rounded-md px-2 py-1 text-xs font-medium ${
                    outputTab === 'json'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  tools/list JSON
                </button>
                <button
                  type="button"
                  onClick={() => setOutputTab('ts')}
                  className={`rounded-md px-2 py-1 text-xs font-medium ${
                    outputTab === 'ts'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  TypeScript Stubs
                </button>
                <CopyButton value={activeOutput} label="Copy" />
                <button
                  type="button"
                  disabled={!activeOutput}
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  .{outputTab}
                </button>
              </div>
            }
          >
            <textarea
              readOnly
              value={activeOutput}
              rows={17}
              spellCheck={false}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </Panel>
          )}
        </div>

        {result && (
          <PipelineBar
            targets={[
              { label: 'Count Schema Tokens', to: '/tools/llm-token-counter', payload: result.mcpJson },
            ]}
          />
        )}
      </div>

      <ToolGuide
        toolId="openapi-to-mcp"
        category="Dev"
        howToTitle="How to convert OpenAPI specs to MCP tools"
        howToIntro="Turn REST endpoints into AI-callable MCP tool definitions locally in seconds."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about OpenAPI $ref resolution and MCP schema token costs."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

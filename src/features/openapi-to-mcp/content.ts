import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste OpenAPI 3.x JSON',
    body: 'Drop your Swagger / OpenAPI 3.0 or 3.1 JSON specification into the editor.',
  },
  {
    title: 'Inspect MCP tool schemas',
    body: 'Review auto-extracted path, query, and JSON body parameters mapped into MCP inputSchema definitions.',
  },
  {
    title: 'Copy JSON or TypeScript stubs',
    body: 'Copy the tools/list JSON or server.tool() TypeScript handlers, or check token overhead in LLM Token Counter.',
  },
]

export const PRIVACY_INTRO =
  'Internal REST API schemas, private endpoints, and unreleased product specs remain strictly in browser memory.'

export const PRIVACY_POINTS = [
  '100% client-side OpenAPI $ref resolver and MCP schema builder',
  'Zero uploads of proprietary API specifications',
  'Built-in handoff to LLM Token Counter to prevent context bloat',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why check token count for MCP tool schemas?',
    answer:
      'Every MCP tool definition is injected into the LLM system prompt. Sending dozens of large schemas burns context tokens on every turn—our PipelineBar lets you measure token size immediately.',
  },
  {
    question: 'Does it resolve $ref schemas inside OpenAPI specs?',
    answer:
      'Yes. Local #/components/schemas/... references in parameters and application/json request bodies are resolved into flat MCP inputSchema properties.',
  },
  {
    question: 'What outputs are generated?',
    answer:
      'You can toggle between the standard MCP tools/list JSON manifest and ready-to-use TypeScript server.tool() handler stubs.',
  },
]

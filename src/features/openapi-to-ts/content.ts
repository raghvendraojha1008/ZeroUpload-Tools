import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste your OpenAPI 3.x JSON specification',
    body: 'Paste an OpenAPI / Swagger JSON spec containing components.schemas and paths.',
  },
  {
    title: 'Choose Client SDK, Interfaces, or Zod',
    body: 'Generate a complete typed fetch() client with TypeScript interfaces, interfaces only, or Zod validation schemas.',
  },
  {
    title: 'Copy or download the generated TypeScript',
    body: 'Download client.ts or schemas.ts and drop it straight into your frontend or Node.js project.',
  },
]

export const PRIVACY_INTRO =
  'Internal OpenAPI specs reveal unreleased endpoints, admin routes, and data models — generating SDKs in-browser keeps your API architecture confidential.'

export const PRIVACY_POINTS = [
  'OpenAPI schema traversal and code generation execute 100% locally in your browser.',
  'No SwaggerHub login, no paid seats, and zero server uploads.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which OpenAPI features are supported?',
    answer:
      'The generator supports OpenAPI 3.0 / 3.1 JSON specs including components.schemas, $ref pointers, enums, arrays, nested objects, path parameters, JSON request bodies, and typed 200/201 responses.',
  },
  {
    question: 'Does it generate runtime Zod validators too?',
    answer:
      'Yes. Switch to the Zod tab to emit z.object() schemas with email/uuid/url format refinements and inferred TypeScript types.',
  },
]

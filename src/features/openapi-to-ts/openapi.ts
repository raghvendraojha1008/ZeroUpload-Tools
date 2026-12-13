export type OpenApiTarget = 'typescript-client' | 'interfaces-only' | 'zod'

interface SchemaObject {
  type?: string
  format?: string
  items?: SchemaObject
  properties?: Record<string, SchemaObject>
  required?: string[]
  enum?: Array<string | number>
  $ref?: string
  oneOf?: SchemaObject[]
  anyOf?: SchemaObject[]
}

interface OpenApiSpec {
  info?: { title?: string; version?: string }
  servers?: Array<{ url?: string }>
  components?: { schemas?: Record<string, SchemaObject> }
  paths?: Record<
    string,
    Record<
      string,
      {
        operationId?: string
        summary?: string
        parameters?: Array<{ name: string; in: string; required?: boolean; schema?: SchemaObject }>
        requestBody?: {
          content?: { 'application/json'?: { schema?: SchemaObject } }
        }
        responses?: Record<
          string,
          { content?: { 'application/json'?: { schema?: SchemaObject } } }
        >
      }
    >
  >
}

function refName(ref: string): string {
  const parts = ref.split('/')
  return parts[parts.length - 1] || 'Unknown'
}

function toCamel(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+([a-zA-Z0-9])/g, (_, ch) => ch.toUpperCase())
    .replace(/^[^a-zA-Z]+/, '')
}

function schemaToTs(schema: SchemaObject | undefined): string {
  if (!schema) return 'unknown'
  if (schema.$ref) return refName(schema.$ref)
  if (schema.enum && schema.enum.length > 0) {
    return schema.enum.map((v) => JSON.stringify(v)).join(' | ')
  }
  if (schema.oneOf) return schema.oneOf.map(schemaToTs).join(' | ')
  if (schema.anyOf) return schema.anyOf.map(schemaToTs).join(' | ')
  if (schema.type === 'array') return `${schemaToTs(schema.items)}[]`
  if (schema.type === 'integer' || schema.type === 'number') return 'number'
  if (schema.type === 'boolean') return 'boolean'
  if (schema.type === 'string') return 'string'
  if (schema.type === 'object' || schema.properties) {
    if (!schema.properties) return 'Record<string, unknown>'
    const req = new Set(schema.required ?? [])
    const fields = Object.entries(schema.properties).map(
      ([k, v]) => `${k}${req.has(k) ? '' : '?'}: ${schemaToTs(v)}`,
    )
    return `{ ${fields.join('; ')} }`
  }
  return 'unknown'
}

function schemaToZod(schema: SchemaObject | undefined): string {
  if (!schema) return 'z.unknown()'
  if (schema.$ref) return `${refName(schema.$ref)}Schema`
  if (schema.enum && schema.enum.length > 0) {
    const vals = schema.enum.map((v) => JSON.stringify(v))
    if (schema.enum.every((v) => typeof v === 'string')) {
      return `z.enum([${vals.join(', ')}])`
    }
    return `z.union([${vals.map((v) => `z.literal(${v})`).join(', ')}])`
  }
  if (schema.type === 'array') return `z.array(${schemaToZod(schema.items)})`
  if (schema.type === 'integer' || schema.type === 'number') return 'z.number()'
  if (schema.type === 'boolean') return 'z.boolean()'
  if (schema.type === 'string') {
    if (schema.format === 'email') return 'z.string().email()'
    if (schema.format === 'uuid') return 'z.string().uuid()'
    if (schema.format === 'uri' || schema.format === 'url') return 'z.string().url()'
    return 'z.string()'
  }
  if (schema.type === 'object' || schema.properties) {
    if (!schema.properties) return 'z.record(z.string(), z.unknown())'
    const req = new Set(schema.required ?? [])
    const fields = Object.entries(schema.properties).map(
      ([k, v]) => `${k}: ${schemaToZod(v)}${req.has(k) ? '' : '.optional()'}`,
    )
    return `z.object({ ${fields.join(', ')} })`
  }
  return 'z.unknown()'
}

export function convertOpenApi(
  rawJson: string,
  target: OpenApiTarget,
): { code: string; schemaCount: number; endpointCount: number; error?: string } {
  if (!rawJson.trim()) return { code: '', schemaCount: 0, endpointCount: 0 }

  let spec: OpenApiSpec
  try {
    spec = JSON.parse(rawJson)
  } catch (err: unknown) {
    return {
      code: '',
      schemaCount: 0,
      endpointCount: 0,
      error: err instanceof Error ? err.message : 'Invalid OpenAPI JSON',
    }
  }

  const schemas = spec.components?.schemas ?? {}
  const paths = spec.paths ?? {}
  const schemaEntries = Object.entries(schemas)
  const lines: string[] = []

  if (target === 'zod') {
    lines.push("import { z } from 'zod';", '')
    for (const [name, schema] of schemaEntries) {
      lines.push(`export const ${name}Schema = ${schemaToZod(schema)};`)
      lines.push(`export type ${name} = z.infer<typeof ${name}Schema>;\n`)
    }
    return {
      code: lines.join('\n').trim(),
      schemaCount: schemaEntries.length,
      endpointCount: Object.keys(paths).length,
    }
  }

  for (const [name, schema] of schemaEntries) {
    if (schema.type === 'object' || schema.properties) {
      const req = new Set(schema.required ?? [])
      lines.push(`export interface ${name} {`)
      for (const [prop, propSchema] of Object.entries(schema.properties ?? {})) {
        lines.push(`  ${prop}${req.has(prop) ? '' : '?'}: ${schemaToTs(propSchema)};`)
      }
      lines.push('}\n')
    } else {
      lines.push(`export type ${name} = ${schemaToTs(schema)};\n`)
    }
  }

  let endpointCount = 0
  if (target === 'typescript-client') {
    const baseUrl = spec.servers?.[0]?.url || 'https://api.example.com'
    lines.push(`const BASE_URL = ${JSON.stringify(baseUrl)};\n`)

    for (const [routePath, methods] of Object.entries(paths)) {
      for (const [method, op] of Object.entries(methods)) {
        if (!['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) continue
        endpointCount++
        const fnName = op.operationId
          ? toCamel(op.operationId)
          : toCamel(`${method}_${routePath.replace(/[{}]/g, '')}`)

        const pathParams = (op.parameters ?? []).filter((p) => p.in === 'path')
        const bodySchema = op.requestBody?.content?.['application/json']?.schema
        const okResp =
          op.responses?.['200']?.content?.['application/json']?.schema ??
          op.responses?.['201']?.content?.['application/json']?.schema
        const resType = okResp ? schemaToTs(okResp) : 'unknown'

        const args: string[] = pathParams.map((p) => `${p.name}: ${schemaToTs(p.schema)}`)
        if (bodySchema) args.push(`body: ${schemaToTs(bodySchema)}`)

        const interpolatedPath = routePath.replace(/\{([^}]+)\}/g, '${encodeURIComponent(String($1))}')
        lines.push(`export async function ${fnName}(${args.join(', ')}): Promise<${resType}> {`)
        lines.push(`  const res = await fetch(\`\${BASE_URL}${interpolatedPath}\`, {`)
        lines.push(`    method: '${method.toUpperCase()}',`)
        if (bodySchema) {
          lines.push(`    headers: { 'Content-Type': 'application/json' },`)
          lines.push(`    body: JSON.stringify(body),`)
        }
        lines.push(`  });`)
        lines.push(`  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);`)
        lines.push(`  return res.json() as Promise<${resType}>;`)
        lines.push(`}\n`)
      }
    }
  }

  return {
    code: lines.join('\n').trim(),
    schemaCount: schemaEntries.length,
    endpointCount,
  }
}

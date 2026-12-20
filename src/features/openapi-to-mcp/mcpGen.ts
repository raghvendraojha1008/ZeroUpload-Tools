/**
 * Pure TypeScript OpenAPI 3.x -> MCP (Model Context Protocol) Tool Schema Generator.
 */

export interface McpToolDef {
  name: string
  description: string
  method: string
  path: string
  inputSchema: {
    type: 'object'
    properties: Record<string, Record<string, unknown>>
    required: string[]
  }
}

export interface OpenApiToMcpResult {
  tools: McpToolDef[]
  mcpJson: string
  tsStubs: string
}

function resolveRef(doc: Record<string, unknown>, schema: unknown): Record<string, unknown> {
  if (!schema || typeof schema !== 'object') return {}
  const rec = schema as Record<string, unknown>
  if (typeof rec.$ref === 'string' && rec.$ref.startsWith('#/')) {
    const parts = rec.$ref.slice(2).split('/')
    let cur: unknown = doc
    for (const part of parts) {
      if (cur && typeof cur === 'object') cur = (cur as Record<string, unknown>)[part]
      else return {}
    }
    return cur && typeof cur === 'object' ? (cur as Record<string, unknown>) : {}
  }
  return rec
}

function sanitizeToolName(method: string, path: string, operationId?: string): string {
  if (operationId && operationId.trim()) {
    return operationId
      .trim()
      .replace(/[^a-zA-Z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '')
  }
  const slug = path
    .replace(/\{([^}]+)\}/g, 'by_$1')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return `${method.toLowerCase()}_${slug || 'root'}`
}

export function convertOpenApiToMcp(rawJson: string): OpenApiToMcpResult {
  const doc = JSON.parse(rawJson) as Record<string, unknown>
  const paths = doc.paths as Record<string, Record<string, unknown>> | undefined
  if (!paths || typeof paths !== 'object') {
    throw new Error('OpenAPI spec is missing a "paths" object')
  }

  const methods = ['get', 'post', 'put', 'patch', 'delete']
  const tools: McpToolDef[] = []

  for (const [routePath, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue
    for (const method of methods) {
      const op = pathItem[method] as Record<string, unknown> | undefined
      if (!op) continue

      const name = sanitizeToolName(method, routePath, op.operationId as string | undefined)
      const description =
        String(op.summary ?? op.description ?? `${method.toUpperCase()} ${routePath}`).trim()

      const properties: Record<string, Record<string, unknown>> = {}
      const required: string[] = []

      const params = [
        ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
        ...(Array.isArray(op.parameters) ? op.parameters : []),
      ]
      for (const rawParam of params) {
        const param = resolveRef(doc, rawParam)
        const pName = String(param.name ?? '').trim()
        if (!pName) continue
        const pSchema = resolveRef(doc, param.schema)
        properties[pName] = {
          type: pSchema.type ?? 'string',
          ...(param.description ? { description: String(param.description) } : {}),
        }
        if (param.required) required.push(pName)
      }

      if (op.requestBody && typeof op.requestBody === 'object') {
        const reqBody = resolveRef(doc, op.requestBody)
        const content = (reqBody.content ?? {}) as Record<string, Record<string, unknown>>
        const jsonSchema = resolveRef(doc, content['application/json']?.schema)
        if (jsonSchema.properties && typeof jsonSchema.properties === 'object') {
          for (const [propName, propVal] of Object.entries(
            jsonSchema.properties as Record<string, unknown>,
          )) {
            const resolved = resolveRef(doc, propVal)
            properties[propName] = {
              type: resolved.type ?? 'string',
              ...(resolved.description ? { description: String(resolved.description) } : {}),
            }
          }
          if (Array.isArray(jsonSchema.required)) {
            for (const reqField of jsonSchema.required) {
              if (typeof reqField === 'string' && !required.includes(reqField)) required.push(reqField)
            }
          }
        }
      }

      tools.push({
        name,
        description,
        method: method.toUpperCase(),
        path: routePath,
        inputSchema: {
          type: 'object',
          properties,
          required,
        },
      })
    }
  }

  const mcpJson = JSON.stringify(
    {
      tools: tools.map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      })),
    },
    null,
    2,
  )

  const tsStubs = tools
    .map(
      (t) => `server.tool(
  ${JSON.stringify(t.name)},
  ${JSON.stringify(t.description)},
  ${JSON.stringify(t.inputSchema, null, 2)},
  async (args) => {
    // ${t.method} ${t.path}
    return { content: [{ type: 'text', text: JSON.stringify(args) }] }
  },
)`,
    )
    .join('\n\n')

  return { tools, mcpJson, tsStubs }
}

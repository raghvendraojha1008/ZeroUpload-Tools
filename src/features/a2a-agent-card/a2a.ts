/**
 * Pure TypeScript A2A (Agent2Agent v1.0) Agent Card Generator & Validator.
 * Produces compliant /.well-known/agent-card.json manifests and checks required fields.
 */

export type ProtocolBinding = 'JSONRPC' | 'HTTP+JSON' | 'GRPC'

export interface A2aSkillInput {
  id: string
  name: string
  description: string
  tags: string[]
}

export interface A2aCardInput {
  name: string
  description: string
  version: string
  endpointUrl: string
  protocolBinding: ProtocolBinding
  streaming: boolean
  pushNotifications: boolean
  defaultInputModes: string[]
  defaultOutputModes: string[]
  skills: A2aSkillInput[]
}

export interface ValidationIssue {
  level: 'error' | 'warning'
  field: string
  message: string
}

export function buildA2aAgentCard(input: A2aCardInput): Record<string, unknown> {
  return {
    name: input.name.trim(),
    description: input.description.trim(),
    version: input.version.trim() || '1.0.0',
    capabilities: {
      streaming: input.streaming,
      pushNotifications: input.pushNotifications,
    },
    supportedInterfaces: [
      {
        url: input.endpointUrl.trim(),
        protocolBinding: input.protocolBinding,
        protocolVersion: '1.0',
      },
    ],
    defaultInputModes: input.defaultInputModes.length > 0 ? input.defaultInputModes : ['text/plain'],
    defaultOutputModes: input.defaultOutputModes.length > 0 ? input.defaultOutputModes : ['application/json'],
    skills: input.skills.map((s) => ({
      id: s.id.trim(),
      name: s.name.trim(),
      description: s.description.trim(),
      tags: s.tags.filter(Boolean),
    })),
  }
}

export function validateA2aAgentCard(rawJson: string): {
  valid: boolean
  issues: ValidationIssue[]
  parsed: Record<string, unknown> | null
} {
  const issues: ValidationIssue[] = []
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch (err: unknown) {
    return {
      valid: false,
      parsed: null,
      issues: [
        {
          level: 'error',
          field: 'json',
          message: err instanceof Error ? err.message : 'Invalid JSON syntax',
        },
      ],
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      parsed: null,
      issues: [{ level: 'error', field: 'root', message: 'Agent Card must be a JSON object' }],
    }
  }

  const card = parsed as Record<string, unknown>
  const requiredStrings = ['name', 'description', 'version']
  for (const field of requiredStrings) {
    if (typeof card[field] !== 'string' || !String(card[field]).trim()) {
      issues.push({ level: 'error', field, message: `Missing required string field "${field}"` })
    }
  }

  if (!card.capabilities || typeof card.capabilities !== 'object' || Array.isArray(card.capabilities)) {
    issues.push({ level: 'error', field: 'capabilities', message: 'Missing required object "capabilities"' })
  }

  if (!Array.isArray(card.supportedInterfaces) || card.supportedInterfaces.length === 0) {
    issues.push({
      level: 'error',
      field: 'supportedInterfaces',
      message: 'A2A v1.0 requires at least one entry in "supportedInterfaces"',
    })
  } else {
    card.supportedInterfaces.forEach((iface, idx) => {
      if (!iface || typeof iface !== 'object') {
        issues.push({ level: 'error', field: `supportedInterfaces[${idx}]`, message: 'Interface must be an object' })
        return
      }
      const rec = iface as Record<string, unknown>
      if (typeof rec.url !== 'string' || !/^https?:\/\//i.test(rec.url)) {
        issues.push({ level: 'error', field: `supportedInterfaces[${idx}].url`, message: 'Must be an http(s) URL' })
      }
      if (!['JSONRPC', 'HTTP+JSON', 'GRPC'].includes(String(rec.protocolBinding))) {
        issues.push({
          level: 'warning',
          field: `supportedInterfaces[${idx}].protocolBinding`,
          message: 'Recommended binding is JSONRPC, HTTP+JSON, or GRPC',
        })
      }
    })
  }

  if (!Array.isArray(card.defaultInputModes) || card.defaultInputModes.length === 0) {
    issues.push({ level: 'error', field: 'defaultInputModes', message: 'Provide at least one MIME input mode' })
  }
  if (!Array.isArray(card.defaultOutputModes) || card.defaultOutputModes.length === 0) {
    issues.push({ level: 'error', field: 'defaultOutputModes', message: 'Provide at least one MIME output mode' })
  }
  if (!Array.isArray(card.skills)) {
    issues.push({ level: 'error', field: 'skills', message: '"skills" must be an array' })
  } else if (card.skills.length === 0) {
    issues.push({ level: 'warning', field: 'skills', message: 'Add at least one skill for agent discovery' })
  }

  const valid = !issues.some((i) => i.level === 'error')
  return { valid, issues, parsed: card }
}

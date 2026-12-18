export type McpTransport = 'stdio' | 'http'
export type McpClientTarget =
  | 'claude-desktop'
  | 'cursor'
  | 'vscode'
  | 'windsurf'
  | 'claude-code-cli'
  | 'codex-toml'

export interface McpServerConfig {
  serverName: string
  transport: McpTransport
  command: string
  args: string
  url: string
  envPairs: Array<{ key: string; value: string }>
  headerPairs: Array<{ key: string; value: string }>
  maskSecretsAsEnvRef: boolean
}

function parseArgs(raw: string): string[] {
  const tokens: string[] = []
  const re = /[^\s"']+|"([^"]*)"|'([^']*)'/g
  let m: RegExpExecArray | null
  while ((m = re.exec(raw)) !== null) {
    tokens.push(m[1] ?? m[2] ?? m[0])
  }
  return tokens
}

function buildEnvMap(
  pairs: Array<{ key: string; value: string }>,
  maskSecrets: boolean,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const p of pairs) {
    const k = p.key.trim()
    if (!k) continue
    out[k] = maskSecrets ? `\${${k}}` : p.value
  }
  return out
}

export function generateMcpConfig(cfg: McpServerConfig, target: McpClientTarget): string {
  const name = cfg.serverName.trim() || 'my-mcp-server'
  const args = parseArgs(cfg.args)
  const env = buildEnvMap(cfg.envPairs, cfg.maskSecretsAsEnvRef)
  const headers = buildEnvMap(cfg.headerPairs, cfg.maskSecretsAsEnvRef)

  if (target === 'claude-code-cli') {
    const envFlags = Object.entries(env)
      .map(([k, v]) => `-e ${k}=${JSON.stringify(v)}`)
      .join(' ')
    if (cfg.transport === 'http') {
      const hdrFlags = Object.entries(headers)
        .map(([k, v]) => `--header ${JSON.stringify(`${k}: ${v}`)}`)
        .join(' ')
      return `claude mcp add --transport http ${name} ${cfg.url.trim()}${hdrFlags ? ' ' + hdrFlags : ''}`
    }
    return `claude mcp add ${name}${envFlags ? ' ' + envFlags : ''} -- ${cfg.command.trim()} ${args.join(' ')}`.trim()
  }

  if (target === 'codex-toml') {
    const lines = [`[mcp_servers.${name}]`]
    if (cfg.transport === 'http') {
      lines.push(`url = ${JSON.stringify(cfg.url.trim())}`)
      if (Object.keys(headers).length > 0) {
        lines.push(`http_headers = { ${Object.entries(headers).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(', ')} }`)
      }
    } else {
      lines.push(`command = ${JSON.stringify(cfg.command.trim())}`)
      lines.push(`args = [${args.map((a) => JSON.stringify(a)).join(', ')}]`)
      if (Object.keys(env).length > 0) {
        lines.push(`env = { ${Object.entries(env).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(', ')} }`)
      }
    }
    return lines.join('\n')
  }

  const entry: Record<string, unknown> =
    cfg.transport === 'http'
      ? {
          ...(target === 'vscode' ? { type: 'http' } : {}),
          url: cfg.url.trim(),
          ...(Object.keys(headers).length > 0 ? { headers } : {}),
        }
      : {
          ...(target === 'vscode' ? { type: 'stdio' } : {}),
          command: cfg.command.trim(),
          args,
          ...(Object.keys(env).length > 0 ? { env } : {}),
        }

  const rootKey = target === 'vscode' ? 'servers' : 'mcpServers'
  return JSON.stringify({ [rootKey]: { [name]: entry } }, null, 2)
}

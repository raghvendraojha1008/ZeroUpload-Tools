import { useMemo, useState } from 'react'
import { Lock, Plug, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/mcp-config/content'
import {
  generateMcpConfig,
  type McpClientTarget,
  type McpTransport,
} from '../features/mcp-config/mcp'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const CLIENTS: Array<{ id: McpClientTarget; label: string; pathHint: string }> = [
  { id: 'claude-desktop', label: 'Claude Desktop', pathHint: 'claude_desktop_config.json' },
  { id: 'cursor', label: 'Cursor', pathHint: '.cursor/mcp.json' },
  { id: 'vscode', label: 'VS Code', pathHint: '.vscode/mcp.json' },
  { id: 'windsurf', label: 'Windsurf', pathHint: '~/.codeium/windsurf/mcp_config.json' },
  { id: 'claude-code-cli', label: 'Claude Code CLI', pathHint: 'Run in terminal' },
  { id: 'codex-toml', label: 'Codex TOML', pathHint: '~/.codex/config.toml' },
]

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Multi-Client MCP Config Generator',
  description:
    'Generate MCP server configs for Claude Desktop, Cursor, VS Code, Windsurf, Claude Code CLI, and Codex TOML locally without exposing API keys.',
  features: [
    'Supports Stdio and Streamable HTTP / SSE transports',
    'Emits exact schemas for 6 AI clients side-by-side',
    'One-click ${ENV_VAR} secret masking',
    '100% client-side with zero server uploads',
  ],
})

export function McpConfigGenerator() {
  usePageMeta(PAGE_META.mcpConfigGenerator)

  const [serverName, setServerName] = usePersistedState('cdt-mcp-name', 'github')
  const [transport, setTransport] = useState<McpTransport>('stdio')
  const [command, setCommand] = useState('npx')
  const [args, setArgs] = useState('-y @modelcontextprotocol/server-github')
  const [url, setUrl] = useState('https://mcp.example.com/mcp')
  const [envPairs, setEnvPairs] = useState([{ key: 'GITHUB_PERSONAL_ACCESS_TOKEN', value: 'ghp_your_token' }])
  const [headerPairs, setHeaderPairs] = useState([{ key: 'Authorization', value: 'Bearer your_token' }])
  const [maskSecretsAsEnvRef, setMaskSecretsAsEnvRef] = useState(true)
  const [target, setTarget] = useState<McpClientTarget>('claude-desktop')

  const output = useMemo(
    () =>
      generateMcpConfig(
        {
          serverName,
          transport,
          command,
          args,
          url,
          envPairs,
          headerPairs,
          maskSecretsAsEnvRef,
        },
        target,
      ),
    [serverName, transport, command, args, url, envPairs, headerPairs, maskSecretsAsEnvRef, target],
  )

  const activeClient = CLIENTS.find((c) => c.id === target) ?? CLIENTS[0]
  const pairs = transport === 'stdio' ? envPairs : headerPairs
  const setPairs = transport === 'stdio' ? setEnvPairs : setHeaderPairs

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="mcp-config-app-schema" data={APP_SCHEMA} />
      <JsonLd id="mcp-config-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'MCP Config Generator' }]} />

      <ToolHeader
        title="Multi-Client MCP"
        highlight="Config Generator"
        description="Generate exact MCP server configurations for Claude Desktop, Cursor, VS Code, Windsurf, Claude Code CLI, and Codex TOML — with ${VAR} secret masking."
        badges={[
          { icon: ShieldCheck, label: '6 AI clients' },
          { icon: Lock, label: 'Tokens stay local' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={[
            { label: 'Transport', value: transport === 'stdio' ? 'Stdio (Local)' : 'HTTP / SSE', icon: Plug },
            { label: 'Target Client', value: activeClient.label, icon: ShieldCheck },
            { label: 'Secret Masking', value: maskSecretsAsEnvRef ? '${ENV_VAR}' : 'Literal', icon: Lock, tone: maskSecretsAsEnvRef ? 'ok' : 'default' },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="MCP Server Settings"
            icon={Plug}
            action={
              <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {(['stdio', 'http'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTransport(t)}
                    className={cn(
                      'rounded-md px-2.5 py-0.5 text-[11px] font-medium uppercase transition',
                      transport === t ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] font-medium uppercase text-slate-500">Server Name</label>
                <input value={serverName} onChange={(e) => setServerName(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
              </div>

              {transport === 'stdio' ? (
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="text-[10px] font-medium uppercase text-slate-500">Command</label>
                    <input value={command} onChange={(e) => setCommand(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-medium uppercase text-slate-500">Arguments</label>
                    <input value={args} onChange={(e) => setArgs(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[10px] font-medium uppercase text-slate-500">Streamable HTTP / SSE URL</label>
                  <input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900" />
                </div>
              )}

              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    {transport === 'stdio' ? 'Environment Variables' : 'HTTP Headers'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPairs((prev) => [...prev, { key: '', value: '' }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-cyan-400"
                  >
                    <Plus className="size-3.5" /> Add
                  </button>
                </div>
                {pairs.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-11 gap-1.5 items-center">
                    <input
                      placeholder="KEY"
                      value={p.key}
                      onChange={(e) => setPairs((prev) => prev.map((it, i) => (i === idx ? { ...it, key: e.target.value } : it)))}
                      className="col-span-5 rounded border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                    <input
                      placeholder="VALUE"
                      value={p.value}
                      onChange={(e) => setPairs((prev) => prev.map((it, i) => (i === idx ? { ...it, value: e.target.value } : it)))}
                      className="col-span-5 rounded border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setPairs((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 flex justify-center text-rose-500"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <Switch
                  checked={maskSecretsAsEnvRef}
                  onChange={setMaskSecretsAsEnvRef}
                  label="Mask secrets as ${VAR} placeholders"
                />
              </div>
            </div>
          </Panel>

          <Panel
            title="Generated Client Config"
            icon={ShieldCheck}
            subtitle={activeClient.pathHint}
            action={<CopyButton value={output} label="Copy Config" variant="solid" />}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CLIENTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTarget(c.id)}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-[11px] font-medium transition',
                      target === c.id
                        ? 'border-indigo-500 bg-indigo-500 text-white'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <pre className="scroll-slim max-h-[340px] overflow-auto rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                {output}
              </pre>
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to configure MCP servers across AI clients"
        howToIntro="Generate exact JSON, CLI, and TOML MCP server configs without leaking API tokens."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Client schema differences (servers vs mcpServers), CLI flags, and Codex TOML."
        faqs={FAQ_ITEMS}
        toolId="mcp-config-generator"
        category="Dev"
      />
    </div>
  )
}

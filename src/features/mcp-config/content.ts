import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Choose Stdio (command) or Streamable HTTP (URL)',
    body: 'Enter your local MCP server command (e.g. npx -y @modelcontextprotocol/server-filesystem) or remote Streamable HTTP endpoint.',
  },
  {
    title: 'Add environment variables or auth headers safely',
    body: 'Toggle "Mask secrets as ${VAR}" to emit ${API_KEY} placeholders instead of hardcoding live tokens into shared config files.',
  },
  {
    title: 'Copy config for Claude, Cursor, VS Code, Windsurf, or Codex',
    body: 'Switch tabs to get the exact JSON, CLI command, or TOML format each AI client expects.',
  },
]

export const PRIVACY_INTRO =
  'MCP server configs frequently contain personal access tokens, database connection strings, and Bearer keys that should never be sent to an external config generator.'

export const PRIVACY_POINTS = [
  'Config generation runs 100% locally in your browser with zero outbound requests.',
  'Includes one-click ${ENV_VAR} secret masking so you never commit raw API keys.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why is VS Code’s mcp.json different from Claude Desktop and Cursor?',
    answer:
      'VS Code expects a root "servers" object with explicit "type": "stdio" or "type": "http", whereas Claude Desktop, Cursor, and Windsurf expect "mcpServers". This generator handles every client’s exact schema automatically.',
  },
  {
    question: 'Does it support Claude Code CLI and OpenAI Codex TOML?',
    answer:
      'Yes. Switch to the Claude Code CLI or Codex TOML tabs to copy the exact `claude mcp add` command or `[mcp_servers.<name>]` TOML block.',
  },
]

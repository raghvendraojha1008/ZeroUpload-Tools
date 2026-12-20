import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Configure agent metadata & skills',
    body: 'Enter your agent name, endpoint URL, A2A protocol binding (JSONRPC, HTTP+JSON, or GRPC), and skills.',
  },
  {
    title: 'Validate against A2A v1.0',
    body: 'Check required fields, MIME input/output modes, and interface URLs in real time, or paste an existing agent-card.json to audit.',
  },
  {
    title: 'Host at /.well-known/agent-card.json',
    body: 'Copy or download the validated JSON manifest and serve it from your domain root.',
  },
]

export const PRIVACY_INTRO =
  'Internal agent endpoints, staging URLs, and capability manifests stay strictly in your browser.'

export const PRIVACY_POINTS = [
  '100% client-side A2A v1.0 generator and schema validator',
  'Zero server logging of internal API or agent URLs',
  'Includes direct handoff to LLM Token Counter for manifest size checks',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Where should I host my A2A Agent Card?',
    answer:
      'Serve the generated JSON file at https://your-domain.com/.well-known/agent-card.json with Content-Type: application/json so other A2A-compatible agents can discover your capabilities.',
  },
  {
    question: 'What is the difference between A2A agent-card.json and MCP?',
    answer:
      'MCP connects an AI model to local or remote tools and data sources, whereas A2A (Agent2Agent) lets independent AI agents discover each other, advertise skills, and collaborate across services.',
  },
  {
    question: 'Which protocol bindings does A2A v1.0 support?',
    answer:
      'The specification defines JSONRPC, HTTP+JSON, and GRPC bindings inside the supportedInterfaces array.',
  },
]

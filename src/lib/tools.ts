import {
  Binary,
  Bot,
  Calculator,
  CalendarClock,
  Code2,
  Cpu,
  Database,
  DatabaseZap,
  Eraser,
  FileCode2,
  FileJson2,
  FileKey2,
  FileSpreadsheet,
  FileStack,
  FileText,
  Fingerprint,
  Frame,
  GitCompareArrows,
  History,
  Image,
  KeyRound,
  KeySquare,
  Link2,
  Plug,
  ReceiptText,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Table2,
  TableProperties,
  Terminal,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

export type ToolCategory = 'Data' | 'Security' | 'Finance' | 'Text' | 'Dev'
export type CategoryFilter = 'All' | ToolCategory

export interface Tool {
  id: string
  name: string
  description: string
  href: string
  category: ToolCategory
  icon: LucideIcon
  tags: string[]
}

export const CATEGORIES: CategoryFilter[] = ['All', 'Data', 'Security', 'Finance', 'Text', 'Dev']

export const TOOLS: Tool[] = [
  {
    id: 'json-to-csv',
    name: 'JSON to CSV Converter',
    description:
      'Flatten nested JSON into clean, Excel-ready CSV with a live preview and full delimiter control.',
    href: '/tools/json-to-csv',
    category: 'Data',
    icon: Table2,
    tags: ['json', 'csv', 'excel', 'flatten', 'nested', 'spreadsheet', 'convert'],
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    description:
      'Inspect decoded JWT headers, payloads and expiry countdowns without sending the token anywhere.',
    href: '/tools/jwt-decoder',
    category: 'Security',
    icon: KeyRound,
    tags: ['jwt', 'token', 'base64', 'auth', 'decode'],
  },
  {
    id: 'csv-column-cleaner',
    name: 'CSV Column Cleaner',
    description:
      'Pick the columns you need, drop empty or duplicate rows, then export a sanitized spreadsheet.',
    href: '/tools/csv-column-cleaner',
    category: 'Data',
    icon: FileSpreadsheet,
    tags: ['csv', 'clean', 'columns', 'dedupe', 'trim'],
  },
  {
    id: 'freelance-fee-calculator',
    name: 'Freelance Fee Calculator',
    description:
      'Compare Stripe, PayPal and Wise processing fees and work out exactly what to invoice a client.',
    href: '/tools/freelance-fee-calculator',
    category: 'Finance',
    icon: Calculator,
    tags: ['fees', 'stripe', 'paypal', 'wise', 'invoicing', 'net'],
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    description:
      'Test patterns with live highlighting, capture groups, match indexes and a one-click cheat sheet.',
    href: '/tools/regex-tester',
    category: 'Text',
    icon: Code2,
    tags: ['regex', 'pattern', 'match', 'text', 'developer'],
  },
  {
    id: 'sql-to-json-csv',
    name: 'SQL to JSON / CSV',
    description:
      'Turn INSERT statements or a whole table dump into a JSON array or clean CSV, parsed in your browser.',
    href: '/tools/sql-to-json-csv',
    category: 'Data',
    icon: Database,
    tags: ['sql', 'insert', 'dump', 'mysql', 'postgres', 'json', 'csv', 'database', 'convert'],
  },
  {
    id: 'base64-file-converter',
    name: 'Base64 File Converter',
    description:
      'Encode an image, SVG, PDF or text file into Base64 and a data URI — or decode one back to a file.',
    href: '/tools/base64-file-converter',
    category: 'Data',
    icon: Binary,
    tags: ['base64', 'data uri', 'encode', 'decode', 'image', 'svg', 'pdf', 'file'],
  },
  {
    id: 'markdown-table-generator',
    name: 'Markdown Table Generator',
    description:
      'Build GitHub-flavored Markdown tables in a visual grid with per-column alignment and instant output.',
    href: '/tools/markdown-table-generator',
    category: 'Text',
    icon: TableProperties,
    tags: ['markdown', 'md', 'table', 'readme', 'gfm', 'github', 'docs', 'generator'],
  },
  {
    id: 'uuid-generator',
    name: 'UUID / GUID Generator',
    description:
      'Generate up to 100 random v4 or time-ordered v7 identifiers with format toggles and JSON output.',
    href: '/tools/uuid-generator',
    category: 'Dev',
    icon: Fingerprint,
    tags: ['uuid', 'guid', 'v4', 'v7', 'id', 'random', 'generator', 'bulk'],
  },
  {
    id: 'url-parser',
    name: 'URL Parser',
    description:
      'Deconstruct any URL into host, path and query parameters, edit them inline and copy the rebuilt link.',
    href: '/tools/url-parser',
    category: 'Dev',
    icon: Link2,
    tags: ['url', 'query string', 'uri', 'parameters', 'utm', 'oauth', 'redirect', 'parse'],
  },
  {
    id: 'cron-parser',
    name: 'Cron Expression Parser',
    description:
      'Translate cron expressions into human English, inspect 5-field syntax, and calculate upcoming run times.',
    href: '/tools/cron-parser',
    category: 'Dev',
    icon: CalendarClock,
    tags: ['cron', 'crontab', 'schedule', 'parser', 'timer', 'cronjob', 'explainer', 'devops'],
  },
  {
    id: 'json-to-typescript',
    name: 'JSON to TypeScript & Zod',
    description:
      'Transform JSON objects into TypeScript interfaces, types, or Zod schemas with nested type extraction.',
    href: '/tools/json-to-typescript',
    category: 'Dev',
    icon: FileCode2,
    tags: ['json', 'typescript', 'types', 'interfaces', 'zod', 'schema', 'api', 'model'],
  },
  {
    id: 'unix-timestamp-converter',
    name: 'Unix Timestamp Converter',
    description:
      'Convert seconds and milliseconds to local, UTC, and ISO 8601 dates, or turn calendar dates into Unix epoch.',
    href: '/tools/unix-timestamp-converter',
    category: 'Dev',
    icon: History,
    tags: ['timestamp', 'epoch', 'unix', 'time', 'date', 'utc', 'iso8601', 'converter'],
  },
  {
    id: 'curl-to-code',
    name: 'cURL to Code Converter',
    description:
      'Convert cURL commands to JavaScript Fetch, Axios, Python Requests, HTTPX, and Go code locally.',
    href: '/tools/curl-to-code',
    category: 'Dev',
    icon: Terminal,
    tags: ['curl', 'fetch', 'axios', 'python', 'requests', 'httpx', 'golang', 'api', 'convert'],
  },
  {
    id: 'hash-generator',
    name: 'Hash & Checksum Generator',
    description:
      'Compute SHA-256, SHA-512, SHA-1, and MD5 hashes for text and files locally using the native WebCrypto API.',
    href: '/tools/hash-generator',
    category: 'Security',
    icon: ShieldCheck,
    tags: ['hash', 'sha256', 'sha512', 'md5', 'checksum', 'crypto', 'digest', 'integrity'],
  },
  {
    id: 'env-converter',
    name: '.env Converter & Masker',
    description:
      'Convert .env files into masked .env.example templates, JSON, Docker YAML, TypeScript, or Zod schemas locally.',
    href: '/tools/env-converter',
    category: 'Security',
    icon: FileKey2,
    tags: ['env', 'dotenv', 'env.example', 'mask', 'secrets', 'docker', 'yaml', 'zod', 'typescript'],
  },
  {
    id: 'jsonl-to-csv',
    name: 'JSONL / NDJSON to CSV',
    description:
      'Convert newline-delimited JSONL logs and OpenAI batch exports into flattened, Excel-ready CSV or JSON arrays.',
    href: '/tools/jsonl-to-csv',
    category: 'Data',
    icon: FileJson2,
    tags: ['jsonl', 'ndjson', 'json lines', 'csv', 'excel', 'openai', 'logs', 'flatten'],
  },
  {
    id: 'har-sanitizer',
    name: 'HAR File Sanitizer',
    description:
      'Scrub Authorization tokens, cookies, API keys, and query secrets from browser .har captures before sharing.',
    href: '/tools/har-sanitizer',
    category: 'Security',
    icon: ShieldAlert,
    tags: ['har', 'sanitize', 'redact', 'cookies', 'bearer', 'network', 'devtools', 'curl'],
  },
  {
    id: 'sql-to-typescript',
    name: 'SQL to TypeScript / Zod / Prisma',
    description:
      'Convert PostgreSQL, MySQL, and SQLite CREATE TABLE DDL statements into TypeScript, Zod, or Prisma models.',
    href: '/tools/sql-to-typescript',
    category: 'Dev',
    icon: DatabaseZap,
    tags: ['sql', 'create table', 'ddl', 'postgres', 'mysql', 'typescript', 'zod', 'prisma'],
  },
  {
    id: 'hmac-verifier',
    name: 'HMAC & Webhook Verifier',
    description:
      'Generate and verify HMAC signatures and Stripe, GitHub, or Shopify webhook headers locally via WebCrypto.',
    href: '/tools/hmac-verifier',
    category: 'Security',
    icon: KeySquare,
    tags: ['hmac', 'sha256', 'webhook', 'stripe', 'github', 'shopify', 'signature', 'verify'],
  },
  {
    id: 'pdf-toolkit',
    name: 'PDF Merge, Split & Cleaner',
    description:
      'Merge multiple PDFs, split or delete pages, rotate sheets, and strip metadata locally with zero daily limits.',
    href: '/tools/pdf-toolkit',
    category: 'Data',
    icon: FileStack,
    tags: ['pdf', 'merge', 'split', 'delete pages', 'rotate', 'metadata', 'unlimited', 'free'],
  },
  {
    id: 'image-optimizer',
    name: 'Image Optimizer & EXIF Stripper',
    description:
      'Batch-convert PNG/JPEG to WebP, resize dimensions, and strip EXIF/GPS location tags in your browser.',
    href: '/tools/image-optimizer',
    category: 'Data',
    icon: Image,
    tags: ['image', 'webp', 'compress', 'resize', 'exif', 'gps', 'strip metadata', 'optimizer'],
  },
  {
    id: 'csv-diff-merge',
    name: 'CSV Smart Diff & VLOOKUP',
    description:
      'Compare two CSVs by ID/email key even when rows are reordered, or run a VLOOKUP Left/Inner Join locally.',
    href: '/tools/csv-diff-merge',
    category: 'Data',
    icon: GitCompareArrows,
    tags: ['csv', 'diff', 'compare', 'vlookup', 'merge', 'join', 'spreadsheet', 'excel'],
  },
  {
    id: 'invoice-generator',
    name: 'Zero-Watermark Invoice Generator',
    description:
      'Create clean, print-ready PDF invoices with zero watermarks, no sign-ups, and optional Stripe/PayPal fee pass-through.',
    href: '/tools/invoice-generator',
    category: 'Finance',
    icon: ReceiptText,
    tags: ['invoice', 'pdf', 'freelance', 'billing', 'no watermark', 'stripe', 'paypal', 'receipt'],
  },
  {
    id: 'openapi-to-ts',
    name: 'OpenAPI to TypeScript SDK',
    description:
      'Convert OpenAPI 3.x JSON specs into typed TypeScript fetch() clients, interfaces, and Zod schemas locally.',
    href: '/tools/openapi-to-ts',
    category: 'Dev',
    icon: Workflow,
    tags: ['openapi', 'swagger', 'typescript', 'sdk', 'fetch', 'zod', 'api', 'client'],
  },
  {
    id: 'scan-enhancer',
    name: 'Document Scan Enhancer',
    description:
      'Turn dim photos of receipts, IDs, and notes into crisp white-background scans and watermark-free PDFs.',
    href: '/tools/scan-enhancer',
    category: 'Data',
    icon: ScanLine,
    tags: ['scan', 'document', 'receipt', 'camscanner', 'pdf', 'enhance', 'bw', 'contrast'],
  },
  {
    id: 'image-redactor',
    name: 'Screenshot & PII Redactor',
    description:
      'Drag to pixelate, blur, or black out sensitive emails, API keys, and faces locally with EXIF stripped.',
    href: '/tools/image-redactor',
    category: 'Security',
    icon: Eraser,
    tags: ['redact', 'blur', 'pixelate', 'screenshot', 'pii', 'privacy', 'hide', 'censor'],
  },
  {
    id: 'screenshot-beautifier',
    name: 'Screenshot Beautifier',
    description:
      'Wrap raw screenshots in macOS window frames, gradient backgrounds, and shadows — zero watermarks.',
    href: '/tools/screenshot-beautifier',
    category: 'Dev',
    icon: Frame,
    tags: ['screenshot', 'mockup', 'beautifier', 'shots', 'xnapper', 'gradient', 'frame', 'macos'],
  },
  {
    id: 'omnimargin-calculator',
    name: 'OmniMargin Profit & ROAS',
    description:
      'Compare net profit, marketplace fees, break-even ROAS, and target pricing across Amazon FBA, TikTok, Shopify, Etsy & Walmart.',
    href: '/tools/omnimargin-calculator',
    category: 'Finance',
    icon: TrendingUp,
    tags: ['margin', 'profit', 'roas', 'acos', 'amazon fba', 'tiktok shop', 'shopify', 'etsy', 'walmart', 'omnimargin'],
  },
  {
    id: 'mcp-config-generator',
    name: 'MCP Config Generator',
    description:
      'Generate exact MCP server configs for Claude Desktop, Cursor, VS Code, Windsurf, Claude Code CLI, and Codex TOML locally.',
    href: '/tools/mcp-config-generator',
    category: 'Dev',
    icon: Plug,
    tags: ['mcp', 'model context protocol', 'claude', 'cursor', 'vscode', 'windsurf', 'codex', 'config'],
  },
  {
    id: 'llms-txt-generator',
    name: 'llms.txt & AGENTS.md Builder',
    description:
      'Create /llms.txt AI crawler maps from sitemap.xml or AGENTS.md coding rules for Cursor and Claude Code locally.',
    href: '/tools/llms-txt-generator',
    category: 'Dev',
    icon: Bot,
    tags: ['llms.txt', 'agents.md', 'ai', 'crawler', 'sitemap', 'cursor', 'claude code', 'markdown'],
  },
  {
    id: 'saml-decoder',
    name: 'SAML Response Decoder',
    description:
      'Decode Base64 and DEFLATE-compressed SAMLRequest/SAMLResponse XML and extract SSO claims without uploading tokens.',
    href: '/tools/saml-decoder',
    category: 'Security',
    icon: FileText,
    tags: ['saml', 'sso', 'xml', 'deflate', 'base64', 'okta', 'auth', 'decode'],
  },
  {
    id: 'protobuf-decoder',
    name: 'Protobuf Wire Decoder',
    description:
      'Decode raw Hex or Base64 Protocol Buffers payloads into readable JSON fields without needing a .proto schema.',
    href: '/tools/protobuf-decoder',
    category: 'Dev',
    icon: Cpu,
    tags: ['protobuf', 'grpc', 'wire', 'hex', 'base64', 'decode', 'binary', 'json'],
  },
]

export function matchesTool(tool: Tool, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true

  const haystack = [tool.name, tool.description, tool.category, ...tool.tags].join(' ').toLowerCase()
  return needle.split(/\s+/).every((token) => haystack.includes(token))
}

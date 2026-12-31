import {
  Binary,
  BookOpen,
  Bot,
  Calculator,
  CalendarClock,
  Code2,
  Cpu,
  Database,
  DatabaseZap,
  Eraser,
  FileCode2,
  FileCheck2,
  FileJson2,
  FileKey2,
  FileSpreadsheet,
  FileStack,
  FileText,
  Film,
  Fingerprint,
  Frame,
  GitCompareArrows,
  History,
  Image,
  KeyRound,
  KeySquare,
  Layers,
  Link2,
  Mail,
  Palette,
  Plug,
  QrCode,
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
  {
    id: 'json-to-toon',
    name: 'JSON ↔ TOON Converter',
    description:
      'Convert JSON to Token-Oriented Object Notation (TOON) and back in your browser to cut LLM prompt tokens by 30–60%.',
    href: '/tools/json-to-toon',
    category: 'Data',
    icon: FileJson2,
    tags: ['toon', 'json', 'llm', 'tokens', 'compress', 'prompt', 'tabular', 'ai'],
  },
  {
    id: 'ai-robots-txt',
    name: 'AI Crawler robots.txt',
    description:
      'Generate robots.txt rules to block AI training scrapers (GPTBot, ClaudeBot) while keeping AI search bots enabled.',
    href: '/tools/ai-robots-txt',
    category: 'Security',
    icon: Bot,
    tags: ['robots.txt', 'gptbot', 'claudebot', 'perplexitybot', 'google-extended', 'ai', 'crawler', 'seo'],
  },
  {
    id: 'ssl-csr-decoder',
    name: 'SSL & CSR Decoder',
    description:
      'Decode PEM-encoded X.509 SSL certificates and PKCS#10 CSRs locally to inspect CN, SANs, key bits, and expiry dates.',
    href: '/tools/ssl-csr-decoder',
    category: 'Security',
    icon: KeyRound,
    tags: ['ssl', 'tls', 'csr', 'x509', 'certificate', 'pem', 'asn1', 'san', 'decode'],
  },
  {
    id: 'llm-token-counter',
    name: 'LLM Token & Cost Counter',
    description:
      'Count prompt tokens and estimate API input costs for GPT-4o, Claude 3.7, Gemini 2.5, and DeepSeek 100% locally.',
    href: '/tools/llm-token-counter',
    category: 'Dev',
    icon: Calculator,
    tags: ['llm', 'token', 'counter', 'cost', 'gpt', 'claude', 'gemini', 'prompt', 'context'],
  },
  {
    id: 'svg-optimizer',
    name: 'SVG Optimizer & Favicon',
    description:
      'Minify SVGs by stripping metadata and rounding coordinates, and export PNG + multi-size favicon.ico packs locally.',
    href: '/tools/svg-optimizer',
    category: 'Dev',
    icon: Image,
    tags: ['svg', 'optimize', 'minify', 'favicon', 'ico', 'png', 'icon', 'vector'],
  },
  {
    id: 'pdf-signer',
    name: 'PDF Signer & Form Filler',
    description:
      'Sign PDFs, stamp dates or text fields, and add checkmarks locally with zero watermarks, zero sign-ups, and unlimited pages.',
    href: '/tools/pdf-signer',
    category: 'Data',
    icon: FileStack,
    tags: ['pdf', 'sign', 'signature', 'form', 'fill', 'contract', 'no watermark', 'unlimited'],
  },
  {
    id: 'subtitle-cleaner',
    name: 'Subtitle Cleaner & SRT/VTT',
    description:
      'Convert SRT, VTT, SBV, and plain-text transcripts locally. Strip [Music] SDH tags, filler words, and shift timings.',
    href: '/tools/subtitle-cleaner',
    category: 'Text',
    icon: FileText,
    tags: ['srt', 'vtt', 'sbv', 'subtitle', 'whisper', 'transcript', 'captions', 'clean'],
  },
  {
    id: 'webauthn-cbor-decoder',
    name: 'WebAuthn & CBOR Debugger',
    description:
      'Decode Hex/Base64 CBOR payloads, WebAuthn attestationObject, authenticatorData flags, AAGUID, and COSE JWK locally.',
    href: '/tools/webauthn-cbor-decoder',
    category: 'Security',
    icon: Fingerprint,
    tags: ['webauthn', 'passkey', 'fido2', 'cbor', 'cose', 'jwk', 'aaguid', 'auth'],
  },
  {
    id: 'parquet-to-csv',
    name: 'Parquet Viewer & CSV/JSON',
    description:
      'Inspect Apache Parquet schemas, preview rows, and export full CSV or JSON datasets locally with zero file-size caps.',
    href: '/tools/parquet-to-csv',
    category: 'Data',
    icon: Database,
    tags: ['parquet', 'csv', 'json', 'duckdb', 'polars', 'schema', 'huggingface', 'dataset'],
  },
  {
    id: 'pdf-table-to-csv',
    name: 'PDF Bank Statement to CSV',
    description:
      'Extract tables from unlimited multi-page digital PDFs and bank statements into Excel-ready CSV or JSON locally.',
    href: '/tools/pdf-table-to-csv',
    category: 'Finance',
    icon: FileSpreadsheet,
    tags: ['pdf', 'bank statement', 'table', 'csv', 'excel', 'bookkeeping', 'accounting', 'unlimited'],
  },
  {
    id: 'prompt-pii-vault',
    name: 'Reversible Prompt PII Vault',
    description:
      'Scrub emails, API keys, JWTs, IPs, and custom terms before ChatGPT/Claude, then restore real values locally.',
    href: '/tools/prompt-pii-vault',
    category: 'Security',
    icon: ShieldCheck,
    tags: ['pii', 'prompt', 'anonymize', 'chatgpt', 'claude', 'redact', 'restore', 'privacy'],
  },
  {
    id: 'audio-silence-trimmer',
    name: 'Audio Silence Trimmer',
    description:
      'Remove dead-air pauses from podcasts and voice memos and normalize loudness locally with zero minute limits.',
    href: '/tools/audio-silence-trimmer',
    category: 'Text',
    icon: History,
    tags: ['audio', 'silence', 'trim', 'podcast', 'wav', 'normalize', 'voice', 'unlimited'],
  },
  {
    id: 'a2a-agent-card',
    name: 'A2A Agent Card Builder',
    description:
      'Generate and validate A2A v1.0 /.well-known/agent-card.json discovery manifests locally in your browser.',
    href: '/tools/a2a-agent-card',
    category: 'Dev',
    icon: Bot,
    tags: ['a2a', 'agent card', 'agent-card.json', 'ai', 'agent', 'jsonrpc', 'validator'],
  },
  {
    id: 'sbom-viewer',
    name: 'SBOM Viewer & CRA Checker',
    description:
      'Inspect CycloneDX and SPDX SBOM JSONs locally, flag copyleft licenses, and score NTIA / EU CRA readiness.',
    href: '/tools/sbom-viewer',
    category: 'Security',
    icon: ShieldAlert,
    tags: ['sbom', 'cyclonedx', 'spdx', 'cra', 'ntia', 'license', 'gpl', 'security'],
  },
  {
    id: 'openapi-to-mcp',
    name: 'OpenAPI to MCP Generator',
    description:
      'Convert OpenAPI 3.x REST specs into MCP tools/list JSON schemas and TypeScript server.tool() stubs locally.',
    href: '/tools/openapi-to-mcp',
    category: 'Dev',
    icon: Plug,
    tags: ['openapi', 'mcp', 'model context protocol', 'swagger', 'claude', 'cursor', 'schema'],
  },
  {
    id: 'pdf-diff',
    name: 'PDF Diff & Redline Checker',
    description:
      'Compare two PDF revisions line by line with controls to ignore whitespace, case, and shifting page numbers.',
    href: '/tools/pdf-diff',
    category: 'Data',
    icon: GitCompareArrows,
    tags: ['pdf', 'diff', 'compare', 'redline', 'contract', 'changes', 'no upload'],
  },
  {
    id: 'ats-resume-matcher',
    name: 'ATS Resume Keyword Matcher',
    description:
      'Compare your resume against any job description with exact keyword frequencies, missing terms, and custom ignore rules.',
    href: '/tools/ats-resume-matcher',
    category: 'Text',
    icon: FileText,
    tags: ['ats', 'resume', 'job description', 'keywords', 'cv', 'matcher', 'career'],
  },
  {
    id: 'print-sheet-maker',
    name: 'Passport & Print-Sheet Maker',
    description:
      'Tile ID photos onto 4x6, A4, or Letter sheets at 300 DPI with exact mm presets, zoom framing, and cut guides.',
    href: '/tools/print-sheet-maker',
    category: 'Data',
    icon: Image,
    tags: ['passport', 'id photo', '4x6', 'a4', 'print sheet', 'grid', '300 dpi', 'no watermark'],
  },
  {
    id: 'dpdp-ready',
    name: 'DPDP Ready Compliance Kit',
    description:
      'Run a 10-point India DPDP Act audit, generate a multilingual consent banner script, privacy notice, and DSR form locally.',
    href: '/tools/dpdp-ready',
    category: 'Security',
    icon: ShieldCheck,
    tags: ['dpdp', 'india', 'compliance', 'consent banner', 'privacy notice', 'dsr', 'hindi', '2027'],
  },
  {
    id: 'pii-shield',
    name: 'PII Shield Compliance Redactor',
    description:
      'Auto-detect and redact Aadhaar, PAN, GSTIN, IFSC, UPI IDs, cards, phones, and emails locally with SHA-256 proof.',
    href: '/tools/pii-shield',
    category: 'Security',
    icon: ShieldAlert,
    tags: ['pii', 'aadhaar', 'pan', 'gstin', 'upi', 'redact', 'dpdp', 'compliance', 'mask', 'sha256'],
  },
  {
    id: 'db-anonymizer',
    name: 'Local DB Dump Anonymizer',
    description:
      'Replace real emails, phones, PAN, Aadhaar, cards, and IPs in SQL/JSON/CSV dumps with consistent fake values preserving foreign keys.',
    href: '/tools/db-anonymizer',
    category: 'Security',
    icon: Database,
    tags: ['sql', 'anonymize', 'mask', 'staging', 'gdpr', 'dpdp', 'fake data', 'json', 'csv'],
  },
  {
    id: 'contract-scanner',
    name: 'NDA & Contract Risk Scanner',
    description:
      'Flag unlimited liability, non-competes, broad IP transfer, auto-renewals, and Net 90 traps 100% locally with plain-English fixes.',
    href: '/tools/contract-scanner',
    category: 'Security',
    icon: FileText,
    tags: ['nda', 'contract', 'risk', 'redline', 'freelance', 'legal', 'clause', 'scanner', 'private'],
  },
  {
    id: 'pdf-bates-stamp',
    name: 'PDF Page & Bates Stamper',
    description:
      'Add Page X of Y, sequential numbers, or legal Bates numbering (EX-0001) to multi-page PDFs locally with zero watermarks.',
    href: '/tools/pdf-bates-stamp',
    category: 'Data',
    icon: FileStack,
    tags: ['pdf', 'page numbers', 'bates', 'stamp', 'footer', 'header', 'legal', 'no watermark'],
  },
  {
    id: 'resume-bullet-analyzer',
    name: 'Resume Bullet Verb Scorer',
    description:
      'Score resume bullets for strong action verbs, measurable %, $ metrics, and weak passive phrasing locally.',
    href: '/tools/resume-bullet-analyzer',
    category: 'Text',
    icon: FileText,
    tags: ['resume', 'bullets', 'action verbs', 'ats', 'cv', 'impact', 'career', 'score'],
  },
  {
    id: 'csp-generator',
    name: 'CSP Builder & Header Auditor',
    description:
      'Build Content-Security-Policy headers from presets or audit existing policies for XSS and clickjacking gaps.',
    href: '/tools/csp-generator',
    category: 'Security',
    icon: ShieldCheck,
    tags: ['csp', 'content-security-policy', 'xss', 'headers', 'security', 'audit', 'cloudflare'],
  },
  {
    id: 'static-qr-studio',
    name: 'Permanent Static QR Studio',
    description:
      'Generate non-expiring static QR codes for URLs, UPI payments, Wi-Fi, and vCards locally with free SVG and PNG exports.',
    href: '/tools/static-qr-studio',
    category: 'Dev',
    icon: QrCode,
    tags: ['qr', 'upi', 'wifi', 'vcard', 'static', 'svg', 'png', 'no expiry'],
  },
  {
    id: 'pdf-metadata-scrubber',
    name: 'PDF Metadata & Hidden Layer Scrubber',
    description:
      'Inspect and strip Author, Creator, XMP XML, timestamps, comments, attachments, and PDF JS actions locally with SHA-256 proof.',
    href: '/tools/pdf-metadata-scrubber',
    category: 'Security',
    icon: Eraser,
    tags: ['pdf', 'metadata', 'xmp', 'privacy', 'exif', 'sanitize', 'scrub', 'no upload'],
  },
  {
    id: 'ats-resume-builder',
    name: 'ATS Clean Resume PDF Builder',
    description:
      'Build ATS-safe single-column selectable-text vector resume PDFs locally with zero watermarks, zero sign-ups, and JSON backups.',
    href: '/tools/ats-resume-builder',
    category: 'Text',
    icon: FileText,
    tags: ['resume', 'cv', 'ats', 'pdf builder', 'career', 'no watermark', 'free'],
  },
  {
    id: 'gif-clip-maker',
    name: 'Browser Video-to-GIF & Clip Trimmer',
    description:
      'Trim MP4/WebM clips, crop aspect ratios, tune FPS and colors, and encode animated GIFs locally with zero watermarks or upload caps.',
    href: '/tools/gif-clip-maker',
    category: 'Data',
    icon: Film,
    tags: ['gif', 'video trimmer', 'crop', 'mp4 to gif', 'no watermark', 'client side'],
  },
  {
    id: 'markdown-to-pdf',
    name: 'Markdown & Code to Clean PDF',
    description:
      'Convert Markdown docs, specs, and GFM tables into clean vector PDFs or standalone HTML locally with zero watermarks.',
    href: '/tools/markdown-to-pdf',
    category: 'Text',
    icon: FileCode2,
    tags: ['markdown', 'pdf', 'readme', 'code blocks', 'gfm table', 'no watermark'],
  },
  {
    id: 'accessibility-auditor',
    name: 'EU EAA & WCAG Accessibility Auditor',
    description:
      'Audit HTML for missing alt text, unlabeled inputs, skipped headings, and inline contrast locally plus build EAA/ADA statements.',
    href: '/tools/accessibility-auditor',
    category: 'Security',
    icon: FileCheck2,
    tags: ['wcag', 'eaa', 'accessibility', 'ada', 'en 301 549', 'html audit', 'a11y'],
  },
  {
    id: 'wcag-palette-fixer',
    name: 'WCAG 2.2 Palette Matrix & Auto-Fixer',
    description:
      'Evaluate N×N WCAG 2.2 & APCA contrast grids, simulate color blindness, and auto-fix colors with hue-preserving OKLCH math.',
    href: '/tools/wcag-palette-fixer',
    category: 'Dev',
    icon: Palette,
    tags: ['wcag', 'contrast', 'oklch', 'palette', 'apca', 'color blindness', 'aa', 'aaa'],
  },
  {
    id: 'ios-privacy-manifest',
    name: 'iOS PrivacyInfo.xcprivacy & SDK Merger',
    description:
      'Generate Apple Required-Reason API manifests or merge multiple SDK .xcprivacy XML files locally to pass ITMS-91053 review.',
    href: '/tools/ios-privacy-manifest',
    category: 'Dev',
    icon: FileCode2,
    tags: ['ios', 'xcprivacy', 'app store', 'itms-91053', 'privacy manifest', 'xcode', 'plist'],
  },
  {
    id: 'deep-link-manifest',
    name: 'AASA & assetlinks.json Deep Link Builder',
    description:
      'Generate and validate iOS Universal Links and Android assetlinks.json with SHA-256 normalizer and CDN header configs.',
    href: '/tools/deep-link-manifest',
    category: 'Dev',
    icon: Link2,
    tags: ['aasa', 'assetlinks', 'universal links', 'app links', 'deep link', 'ios', 'android'],
  },
  {
    id: 'gha-security-auditor',
    name: 'GitHub Actions Security & SHA Auditor',
    description:
      'Audit workflow YAML locally for unpinned @v4 tags, pull_request_target checkouts, script injection, and token permissions.',
    href: '/tools/gha-security-auditor',
    category: 'Security',
    icon: Terminal,
    tags: ['github actions', 'yaml', 'ci/cd', 'sha pin', 'security', 'script injection'],
  },
  {
    id: 'sow-proposal-builder',
    name: 'Freelance SOW & Change-Order Builder',
    description:
      'Build Statements of Work, proposals, and change orders locally with milestone tables, out-of-scope exclusions, and zero-watermark PDF export.',
    href: '/tools/sow-proposal-builder',
    category: 'Finance',
    icon: FileCheck2,
    tags: ['sow', 'statement of work', 'proposal', 'change order', 'freelance', 'pdf', 'no watermark'],
  },
  {
    id: 'freelance-hourly-rate',
    name: 'True Freelance Hourly & Retainer Calc',
    description:
      'Calculate realistic hourly rates, day rates, and retainers accounting for taxes, overhead, unpaid PTO, and billable utilization.',
    href: '/tools/freelance-hourly-rate',
    category: 'Finance',
    icon: Calculator,
    tags: ['freelance', 'hourly rate', 'retainer', 'utilization', 'day rate', 'pricing'],
  },
  {
    id: 'gst-vat-calculator',
    name: 'GST, VAT & TDS Net-Receivable Calc',
    description:
      'Calculate mixed-slab GST (CGST+SGST, IGST, LUT) and VAT invoices with base-value TDS withholding and exact bank net payout.',
    href: '/tools/gst-vat-calculator',
    category: 'Finance',
    icon: ReceiptText,
    tags: ['gst', 'vat', 'tds', 'cgst', 'sgst', 'igst', '194j', 'net receivable'],
  },
  {
    id: 'roas-rto-calculator',
    name: 'Break-Even ROAS & COD RTO Planner',
    description:
      'Compute true Meta/Google Ads break-even ROAS and max CPA factoring in COD Return-to-Origin decay, reverse freight, and ad-spend GST ITC.',
    href: '/tools/roas-rto-calculator',
    category: 'Finance',
    icon: TrendingUp,
    tags: ['roas', 'rto', 'cod', 'ecommerce', 'd2c', 'cpa', 'itc', 'unit economics'],
  },
  {
    id: 'email-signature-builder',
    name: 'Email Signature & HTML CSS Inliner',
    description:
      'Build Gmail and Outlook-safe table email signatures with zero promo links, or flatten <style> CSS declarations inline locally.',
    href: '/tools/email-signature-builder',
    category: 'Text',
    icon: Mail,
    tags: ['email signature', 'outlook', 'gmail', 'css inliner', 'html email', 'no watermark'],
  },
  {
    id: 'gst-rcm-self-invoice',
    name: 'GST RCM Self-Invoice JSON (v1.2)',
    description:
      'Build and validate Jan 2027 NIC e-Invoice Schema v1.2 payloads for RCMDOM domestic URP supplies and RCMIMP service imports locally.',
    href: '/tools/gst-rcm-self-invoice',
    category: 'Finance',
    icon: ReceiptText,
    tags: ['gst', 'rcmdom', 'rcmimp', 'schema 1.2', 'self invoice', 'einvoice', 'urp', '2027'],
  },
  {
    id: 'gst-irp-debugger',
    name: 'GST IRP e-Invoice Rejection Debugger',
    description:
      'Look up NIC IRP error codes (2150, 2172, 2211, 2265, 3028, 3043) and audit e-Invoice JSON payloads locally to spot failing fields.',
    href: '/tools/gst-irp-debugger',
    category: 'Finance',
    icon: ShieldAlert,
    tags: ['gst', 'irp', 'einvoice', 'error code', '2172', '2265', '2150', 'debugger'],
  },
  {
    id: 'eway-bill-checker',
    name: '14-Digit E-Way Bill & cEWB Validator',
    description:
      'Audit 14-digit EWB and 11-digit cEWB batches locally, flag Excel scientific-notation corruption, and export text-safe CSVs.',
    href: '/tools/eway-bill-checker',
    category: 'Finance',
    icon: FileCheck2,
    tags: ['eway bill', 'ewb', 'cewb', '14 digit', 'gst', 'excel', 'csv', 'logistics'],
  },
  {
    id: 'spf-dmarc-builder',
    name: 'SPF, DKIM & DMARC 10-Lookup Auditor',
    description:
      'Build RFC 7208 SPF and DMARC DNS records or audit existing TXT strings with a live 10-DNS-lookup budget meter and zero email gates.',
    href: '/tools/spf-dmarc-builder',
    category: 'Security',
    icon: ShieldCheck,
    tags: ['spf', 'dmarc', 'dkim', 'dns', '10 lookup', 'email auth', 'rfc 7208'],
  },
  {
    id: 'schema-jsonld-builder',
    name: 'Schema.org @graph JSON-LD Builder',
    description:
      'Compose linked Organization, WebSite, Article, Product, and SoftwareApplication JSON-LD graphs and check Google Rich-Results fields locally.',
    href: '/tools/schema-jsonld-builder',
    category: 'Dev',
    icon: Code2,
    tags: ['schema.org', 'json-ld', 'rich results', 'seo', 'structured data', '@graph'],
  },
  {
    id: 'tailwind-oklch-generator',
    name: 'Tailwind v4 @theme OKLCH & Bento Studio',
    description:
      'Generate perceptual Tailwind v4 @theme OKLCH 50-950 scales with P3 alerts and design responsive Bento CSS Grid layouts cleanly.',
    href: '/tools/tailwind-oklch-generator',
    category: 'Dev',
    icon: Palette,
    tags: ['tailwind v4', 'oklch', '@theme', 'color palette', 'bento grid', 'css grid'],
  },
  {
    id: 'svg-sprite-bundler',
    name: 'SVG Sprite Sheet & TS Component Bundler',
    description:
      'Merge SVG icons locally with collision-proof gradient/clip ID scoping, per-icon currentColor control, icons.d.ts, and React wrapper.',
    href: '/tools/svg-sprite-bundler',
    category: 'Dev',
    icon: Layers,
    tags: ['svg sprite', 'symbol', 'typescript', 'react icon', 'gradient id', 'currentColor'],
  },
  {
    id: 'bibtex-citation-studio',
    name: 'BibTeX, RIS & Citation Studio',
    description:
      'Convert unlimited BibTeX, RIS, and CSL-JSON references, fix unescaped LaTeX characters, and format APA 7, IEEE, MLA 9, and Chicago citations.',
    href: '/tools/bibtex-citation-studio',
    category: 'Text',
    icon: BookOpen,
    tags: ['bibtex', 'ris', 'csl-json', 'apa', 'ieee', 'citation', 'latex', 'academic'],
  },
]

export function matchesTool(tool: Tool, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true

  const haystack = [tool.name, tool.description, tool.category, ...tool.tags].join(' ').toLowerCase()
  return needle.split(/\s+/).every((token) => haystack.includes(token))
}

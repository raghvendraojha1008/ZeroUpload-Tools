/**
 * Single source of truth for per-route SEO copy.
 *
 * Both the React pages (`usePageMeta`) and the build-time prerenderer read
 * from here, so a crawler snapshot and the client-rendered head can never
 * drift apart.
 */
export interface PageMeta {
  /** Page-specific title, without the site suffix. */
  title: string
  description: string
  /** Route path, e.g. "/tools/jwt-decoder". */
  path: string
}

export const PAGE_META = {
  home: {
    title: 'Fast, free & 100% private developer utilities',
    description:
      'Free developer utilities that run entirely in your browser. Convert JSON to CSV, decode JWTs, clean spreadsheets and test regex without uploading a byte.',
    path: '/',
  },
  jsonToCsv: {
    title: 'JSON to CSV Converter — 100% In-Browser & Private [No File Upload]',
    description:
      'Convert JSON to clean CSV or Excel spreadsheet online for free. Auto-flattens nested objects, live table preview, 100% client-side with zero cloud uploads.',
    path: '/tools/json-to-csv',
  },
  jwtDecoder: {
    title: 'JWT Decoder & Inspector — Decode Tokens Online [Zero Token Leak]',
    description:
      'Decode and inspect JSON Web Tokens (JWT) online. View headers, payloads, claims and live expiry countdown timers. 100% private in-browser decoding.',
    path: '/tools/jwt-decoder',
  },
  csvColumnCleaner: {
    title: 'CSV Column Cleaner & Filter — Drop Empty Columns & Rows Online',
    description:
      'Clean, filter and remove CSV columns online for free. Select columns to keep, trim whitespace, drop empty or duplicate rows, and export clean CSVs locally.',
    path: '/tools/csv-column-cleaner',
  },
  freelanceFeeCalculator: {
    title: 'Freelance Fee Calculator — Compare Stripe, PayPal & Wise Fees',
    description:
      'Compare payment processing fees for Stripe, PayPal and Wise. Calculate net profit and find the exact invoice amount needed to hit your desired payout.',
    path: '/tools/freelance-fee-calculator',
  },
  regexTester: {
    title: 'Online Regex Tester & Debugger — Instant Live Matcher & Cheatsheet',
    description:
      'Test and debug regular expressions online with live color highlighting, capture groups breakdown, cheatsheet presets, and replace preview. 100% in-browser.',
    path: '/tools/regex-tester',
  },
  sqlToJsonCsv: {
    title: 'SQL to JSON & CSV Converter — Instant INSERT Query Parser Online',
    description:
      'Convert SQL INSERT statements and table dumps into JSON or clean CSV in your browser. Reads column names, handles NULLs and multi-row values, then copies or downloads instantly.',
    path: '/tools/sql-to-json-csv',
  },
  base64FileConverter: {
    title: 'Base64 to File Decoder & Encoder — Convert Data URIs Locally',
    description:
      'Decode Base64 strings back to downloadable files (PNG, SVG, PDF, ZIP, text) or encode any file to Base64 data URIs. 100% in-browser, zero uploads.',
    path: '/tools/base64-file-converter',
  },
  markdownTableGenerator: {
    title: 'Markdown Table Generator — Visual Spreadsheet to GFM Table Builder',
    description:
      'Create GitHub-flavored Markdown tables in a visual spreadsheet editor. Add rows and columns, set per-column alignment and copy clean, padded Markdown instantly.',
    path: '/tools/markdown-table-generator',
  },
  uuidGenerator: {
    title: 'UUID & GUID Generator — Bulk UUID v4 & Timestamp v7 Online',
    description:
      'Generate up to 100 UUID v4 or timestamp-based v7 identifiers instantly. Toggle uppercase, hyphens and JSON output, then copy or download. Runs fully in your browser.',
    path: '/tools/uuid-generator',
  },
  urlParser: {
    title: 'Parse URL Online — Query Parameter Inspector & Decoder',
    description:
      'Parse any URL online: inspect protocol, host, port, path, fragment and query parameters. Edit params inline and copy the encoded or decoded link. 100% in-browser.',
    path: '/tools/url-parser',
  },
  cronParser: {
    title: 'Cron Expression Parser & Explainer — Human Schedule Builder Online',
    description:
      'Translate cron expressions into human English, inspect 5-field syntax, and calculate upcoming run times in your local timezone. 100% private in-browser tool.',
    path: '/tools/cron-parser',
  },
  jsonToTypescript: {
    title: 'JSON to TypeScript & Zod Schema Generator — 100% Private In-Browser',
    description:
      'Convert JSON payloads into TypeScript interfaces, type aliases, or Zod schemas with nested type extraction. Zero server upload, completely private.',
    path: '/tools/json-to-typescript',
  },
  unixTimestampConverter: {
    title: 'Unix & Linux Timestamp Converter — Epoch to UTC, EST, CST & Local',
    description:
      'Convert 10-digit, 13-digit, and hexadecimal Unix/Linux epoch timestamps to UTC, EST, CST, PST, and ISO 8601 dates. Live current epoch clock, 100% in-browser.',
    path: '/tools/unix-timestamp-converter',
  },
  linuxTimestampConverter: {
    title: 'Linux Timestamp Converter — POSIX Epoch to Human Date & Time Online',
    description:
      'Convert Linux & POSIX timestamps (seconds, milliseconds, or hex) to human-readable local, UTC, and ISO 8601 dates — or convert any date back to Linux time.',
    path: '/tools/linux-timestamp-converter',
  },
  epochToUtc: {
    title: 'Unix Epoch to UTC Converter — Instant Current Epoch & GMT/ISO Time',
    description:
      'Convert any Unix epoch timestamp to exact UTC / GMT and ISO 8601 time, or convert UTC dates back into epoch seconds and milliseconds locally.',
    path: '/tools/epoch-to-utc',
  },
  curlToCode: {
    title: 'cURL to Code Converter — JavaScript Fetch, Axios, Python & Go Online',
    description:
      'Convert cURL terminal commands into production-ready JavaScript Fetch, Axios, Python Requests, HTTPX, and Go code. 100% private in-browser execution.',
    path: '/tools/curl-to-code',
  },
  hashGenerator: {
    title: 'Hash & Checksum Generator — SHA-256, SHA-512, MD5 Online [WebCrypto]',
    description:
      'Generate SHA-256, SHA-512, SHA-384, SHA-1, and MD5 hashes for text and files locally using the native WebCrypto API. Checksum verification with zero server uploads.',
    path: '/tools/hash-generator',
  },
  envConverter: {
    title: '.env File Converter & Secret Masker — .env.example, JSON, YAML & Zod',
    description:
      'Convert .env files into masked .env.example templates, JSON, Docker Compose YAML, TypeScript interfaces, or Zod schemas locally with zero credential leaks.',
    path: '/tools/env-converter',
  },
  jsonlToCsv: {
    title: 'JSONL / NDJSON to CSV & JSON Converter — Flatten Logs Locally',
    description:
      'Convert JSONL and NDJSON files into flattened, Excel-ready CSV or JSON arrays in your browser. Skips broken lines, handles nested objects, zero uploads.',
    path: '/tools/jsonl-to-csv',
  },
  harSanitizer: {
    title: 'HAR File Sanitizer & Secret Scrubber — Strip Tokens & Cookies Locally',
    description:
      'Scrub Authorization headers, session cookies, API keys, and query secrets from browser .har captures before sharing. 100% in-browser, zero uploads.',
    path: '/tools/har-sanitizer',
  },
  sqlToTypescript: {
    title: 'SQL CREATE TABLE to TypeScript, Zod & Prisma Converter Online',
    description:
      'Convert PostgreSQL, MySQL, and SQLite CREATE TABLE DDL statements into TypeScript interfaces, Zod schemas, or Prisma models in your browser.',
    path: '/tools/sql-to-typescript',
  },
  hmacVerifier: {
    title: 'HMAC & Webhook Signature Verifier — Stripe, GitHub & Shopify Online',
    description:
      'Compute and verify HMAC-SHA256/512 signatures and Stripe, GitHub, or Shopify webhook headers locally using WebCrypto without exposing signing secrets.',
    path: '/tools/hmac-verifier',
  },
  pdfToolkit: {
    title: 'Free Private PDF Merge, Split & Page Remover — Unlimited & No Watermark',
    description:
      'Merge PDFs, split or delete pages, rotate sheets, and strip PDF metadata locally in your browser. Unlimited tasks, zero watermarks, 0 server uploads.',
    path: '/tools/pdf-toolkit',
  },
  imageOptimizer: {
    title: 'Batch Image Optimizer & EXIF GPS Stripper — Convert PNG/JPEG to WebP',
    description:
      'Compress and convert unlimited images to WebP, JPEG, or PNG while stripping hidden EXIF and GPS location metadata locally in your browser.',
    path: '/tools/image-optimizer',
  },
  csvDiffMerge: {
    title: 'CSV Key-Based Diff & VLOOKUP Merge Tool — Compare Spreadsheets Locally',
    description:
      'Compare two CSV spreadsheets by ID or email key even when rows are reordered, or run a VLOOKUP Left/Inner Join locally with zero uploads.',
    path: '/tools/csv-diff-merge',
  },
  invoiceGenerator: {
    title: 'Zero-Watermark Freelance Invoice Generator — Free Clean PDF Invoices',
    description:
      'Create clean, watermark-free PDF invoices in your browser with no sign-up, multi-currency totals, tax/discounts, and optional Stripe/PayPal fee pass-through.',
    path: '/tools/invoice-generator',
  },
  openApiToTs: {
    title: 'OpenAPI / Swagger to TypeScript SDK & Zod Generator — 100% In-Browser',
    description:
      'Convert OpenAPI 3.x JSON specifications into typed TypeScript fetch() clients, interfaces, and Zod validation schemas locally with zero login.',
    path: '/tools/openapi-to-ts',
  },
  scanEnhancer: {
    title: 'Multi-Page Document Scan Enhancer — Clean PDF Under 100KB / 200KB Locally',
    description:
      'Turn smartphone photos into crisp white-background multi-page PDFs with straighten controls and automatic under-100KB/200KB portal compression. Zero watermarks.',
    path: '/tools/scan-enhancer',
  },
  imageRedactor: {
    title: 'Screenshot & PII Redactor — Blur, Pixelate & Blackout Images Locally',
    description:
      'Blur, pixelate, or black out sensitive emails, API keys, balances, and faces on screenshots in your browser with EXIF/GPS stripped.',
    path: '/tools/image-redactor',
  },
  screenshotBeautifier: {
    title: 'Screenshot Beautifier & Mockup Studio — Zero-Watermark Gradient Frames',
    description:
      'Wrap product screenshots in macOS window frames, gradients, rounded corners, and shadows locally — export crisp PNG/WebP with zero watermarks.',
    path: '/tools/screenshot-beautifier',
  },
  omniMarginCalculator: {
    title: 'OmniMargin — Amazon FBA, TikTok Shop, Shopify, Etsy & Walmart Profit Calculator',
    description:
      'Compare net profit, dimensional weight fees, break-even ROAS, and reverse target pricing across 5 e-commerce channels locally in your browser.',
    path: '/tools/omnimargin-calculator',
  },
  mcpConfigGenerator: {
    title: 'Multi-Client MCP Config Generator — Claude, Cursor, VS Code & Windsurf',
    description:
      'Generate exact MCP server JSON, CLI, and TOML configurations for Claude Desktop, Cursor, VS Code, Windsurf, Claude Code, and Codex with ${VAR} secret masking.',
    path: '/tools/mcp-config-generator',
  },
  llmsTxtGenerator: {
    title: 'llms.txt & AGENTS.md Generator — AI Crawler Map & Coding Agent Rules',
    description:
      'Generate /llms.txt from your sitemap.xml or build AGENTS.md instructions for Cursor, Claude Code, and Windsurf 100% locally in your browser.',
    path: '/tools/llms-txt-generator',
  },
  samlDecoder: {
    title: 'SAML Decoder & Inspector — Decode Base64 & DEFLATE SAML XML Locally',
    description:
      'Decode SAMLResponse and DEFLATE-compressed SAMLRequest SSO payloads into pretty XML and extracted Issuer/NameID claims with zero server uploads.',
    path: '/tools/saml-decoder',
  },
  protobufDecoder: {
    title: 'Schema-Free Protobuf Wire Decoder — Hex & Base64 to JSON Online',
    description:
      'Decode raw Hex or Base64 Protocol Buffers payloads into readable JSON fields and wire types locally without needing a .proto file.',
    path: '/tools/protobuf-decoder',
  },
  privacyPolicy: {
    title: 'Privacy Policy',
    description:
      'Learn how CleanDevTools protects your data with 100% client-side in-browser processing and zero cloud retention.',
    path: '/privacy',
  },
  termsOfService: {
    title: 'Terms of Service',
    description: 'Terms and conditions for using CleanDevTools free client-side developer utilities.',
    path: '/terms',
  },
  about: {
    title: 'About Us',
    description:
      'Learn why we built CleanDevTools: private, clean, client-side, zero-upload web utilities for developers and creators.',
    path: '/about',
  },
} as const satisfies Record<string, PageMeta>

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
    title: 'Fast, Free & Private Dev Utilities',
    description:
      'Free developer utilities that run entirely in your browser. Convert JSON to CSV, decode JWTs, clean spreadsheets and test regex without uploading a byte.',
    path: '/',
  },
  jsonToCsv: {
    title: 'JSON to CSV Converter (No Upload)',
    description:
      'Convert JSON to clean CSV or Excel spreadsheet online for free. Auto-flattens nested objects, live table preview, 100% client-side with zero cloud uploads.',
    path: '/tools/json-to-csv',
  },
  jwtDecoder: {
    title: 'JWT Decoder & Inspector (Local Only)',
    description:
      'Decode and inspect JSON Web Tokens (JWT) online. View headers, payloads, claims and live expiry countdown timers. 100% private in-browser decoding.',
    path: '/tools/jwt-decoder',
  },
  csvColumnCleaner: {
    title: 'CSV Column Cleaner & Row Filter',
    description:
      'Clean, filter and remove CSV columns online for free. Select columns to keep, trim whitespace, drop empty or duplicate rows, and export clean CSVs locally.',
    path: '/tools/csv-column-cleaner',
  },
  freelanceFeeCalculator: {
    title: 'Stripe, PayPal & Wise Fee Calculator',
    description:
      'Compare payment processing fees for Stripe, PayPal and Wise. Calculate net profit and find the exact invoice amount needed to hit your desired payout.',
    path: '/tools/freelance-fee-calculator',
  },
  regexTester: {
    title: 'Online Regex Tester & Live Debugger',
    description:
      'Test and debug regular expressions online with live color highlighting, capture groups breakdown, cheatsheet presets, and replace preview. 100% in-browser.',
    path: '/tools/regex-tester',
  },
  sqlToJsonCsv: {
    title: 'SQL to JSON & CSV Converter Online',
    description:
      'Convert SQL INSERT statements and table dumps into JSON or clean CSV in your browser. Reads columns, handles NULLs, and copies or downloads cleanly.',
    path: '/tools/sql-to-json-csv',
  },
  base64FileConverter: {
    title: 'Base64 to File Decoder & Encoder',
    description:
      'Decode Base64 strings back to downloadable files (PNG, SVG, PDF, ZIP, text) or encode any file to Base64 data URIs. 100% in-browser, zero uploads.',
    path: '/tools/base64-file-converter',
  },
  markdownTableGenerator: {
    title: 'Markdown Table Generator (Visual)',
    description:
      'Create GitHub-flavored Markdown tables in a visual spreadsheet editor. Add rows and columns, set per-column alignment and copy clean, padded Markdown instantly.',
    path: '/tools/markdown-table-generator',
  },
  uuidGenerator: {
    title: 'Bulk UUID v4 & v7 Generator Online',
    description:
      'Generate up to 1,000 UUID v4 or timestamp-sorted v7 identifiers instantly. Toggle uppercase, hyphens, and JSON output in your browser.',
    path: '/tools/uuid-generator',
  },
  urlParser: {
    title: 'Parse URL & Query Params Inspector',
    description:
      'Parse any URL online: inspect protocol, host, port, path, fragment and query parameters. Edit params inline and copy the encoded or decoded link. 100% in-browser.',
    path: '/tools/url-parser',
  },
  cronParser: {
    title: 'Cron Expression Parser & Explainer',
    description:
      'Translate cron expressions into human English, inspect 5-field syntax, and calculate upcoming run times in your local timezone. 100% private in-browser tool.',
    path: '/tools/cron-parser',
  },
  jsonToTypescript: {
    title: 'JSON to TypeScript & Zod Generator',
    description:
      'Convert JSON payloads into TypeScript interfaces, type aliases, or Zod schemas with nested type extraction. Zero server upload, completely private.',
    path: '/tools/json-to-typescript',
  },
  unixTimestampConverter: {
    title: 'Unix & Linux Timestamp (UTC / IST)',
    description:
      'Convert 10-digit, 13-digit, and hex Unix/Linux epoch timestamps to UTC, IST, EST, PST, and ISO 8601 dates. Live current epoch clock, 100% in-browser.',
    path: '/tools/unix-timestamp-converter',
  },
  linuxTimestampConverter: {
    title: 'Linux Timestamp Converter (POSIX)',
    description:
      'Convert Linux & POSIX timestamps (seconds, milliseconds, or hex) to human-readable local, UTC, and ISO 8601 dates — or convert any date back to Linux time.',
    path: '/tools/linux-timestamp-converter',
  },
  epochToUtc: {
    title: 'Unix Epoch to UTC & ISO Converter',
    description:
      'Convert any Unix epoch timestamp to exact UTC / GMT and ISO 8601 time, or convert UTC dates back into epoch seconds and milliseconds locally.',
    path: '/tools/epoch-to-utc',
  },
  curlToCode: {
    title: 'cURL to Fetch, Python & Go Converter',
    description:
      'Convert cURL terminal commands into production-ready JavaScript Fetch, Axios, Python Requests, HTTPX, and Go code. 100% private in-browser execution.',
    path: '/tools/curl-to-code',
  },
  hashGenerator: {
    title: 'SHA-256, MD5 & SHA-512 Hash Generator',
    description:
      'Generate SHA-256, SHA-512, SHA-384, SHA-1, and MD5 hashes for text and files locally using the native WebCrypto API. Checksum verification with zero server uploads.',
    path: '/tools/hash-generator',
  },
  envConverter: {
    title: '.env Secret Masker & JSON/Zod Tool',
    description:
      'Convert .env files into masked .env.example templates, JSON, Docker Compose YAML, TypeScript interfaces, or Zod schemas locally with zero credential leaks.',
    path: '/tools/env-converter',
  },
  jsonlToCsv: {
    title: 'JSONL / NDJSON to CSV & JSON Tool',
    description:
      'Convert JSONL and NDJSON files into flattened, Excel-ready CSV or JSON arrays in your browser. Skips broken lines, handles nested objects, zero uploads.',
    path: '/tools/jsonl-to-csv',
  },
  harSanitizer: {
    title: 'Strip HAR Secrets & Tokens Locally',
    description:
      'Strip Authorization headers, session cookies, API keys, and query secrets from browser .har captures before sharing. 100% in-browser, zero uploads.',
    path: '/tools/har-sanitizer',
  },
  sqlToTypescript: {
    title: 'SQL DDL to TypeScript, Zod & Prisma',
    description:
      'Convert PostgreSQL, MySQL, and SQLite CREATE TABLE DDL statements into TypeScript interfaces, Zod schemas, or Prisma models in your browser.',
    path: '/tools/sql-to-typescript',
  },
  hmacVerifier: {
    title: 'HMAC & Webhook Signature Verifier',
    description:
      'Compute and verify HMAC-SHA256/512 signatures and Stripe, GitHub, or Shopify webhook headers locally using WebCrypto without exposing signing secrets.',
    path: '/tools/hmac-verifier',
  },
  pdfToolkit: {
    title: 'Private PDF Merge & Split (No Limits)',
    description:
      'Merge PDFs, split or delete pages, rotate sheets, and strip PDF metadata locally in your browser. Unlimited tasks, zero watermarks, 0 server uploads.',
    path: '/tools/pdf-toolkit',
  },
  imageOptimizer: {
    title: 'Batch Image Compressor & EXIF Stripper',
    description:
      'Compress and convert unlimited images to WebP, JPEG, or PNG while stripping hidden EXIF and GPS location metadata locally in your browser.',
    path: '/tools/image-optimizer',
  },
  csvDiffMerge: {
    title: 'CSV Key Diff & VLOOKUP Merge Tool',
    description:
      'Compare two CSV spreadsheets by ID or email key even when rows are reordered, or run a VLOOKUP Left/Inner Join locally with zero uploads.',
    path: '/tools/csv-diff-merge',
  },
  invoiceGenerator: {
    title: 'Free PDF Invoice Generator (No Logo)',
    description:
      'Create clean, watermark-free PDF invoices in your browser with no sign-up, multi-currency totals, tax/discounts, and optional Stripe/PayPal fee pass-through.',
    path: '/tools/invoice-generator',
  },
  openApiToTs: {
    title: 'OpenAPI to TypeScript SDK & Zod',
    description:
      'Convert OpenAPI 3.x JSON specifications into typed TypeScript fetch() clients, interfaces, and Zod validation schemas locally with zero login.',
    path: '/tools/openapi-to-ts',
  },
  scanEnhancer: {
    title: 'Document Scan Enhancer (Under 100KB)',
    description:
      'Turn smartphone photos into crisp white-background multi-page PDFs with straighten controls and automatic under-100KB/200KB portal compression. Zero watermarks.',
    path: '/tools/scan-enhancer',
  },
  imageRedactor: {
    title: 'Screenshot & PII Redactor (Local)',
    description:
      'Blur, pixelate, or black out sensitive emails, API keys, balances, and faces on screenshots in your browser with EXIF/GPS stripped.',
    path: '/tools/image-redactor',
  },
  screenshotBeautifier: {
    title: 'Screenshot Beautifier (No Watermark)',
    description:
      'Wrap product screenshots in macOS window frames, gradient backgrounds, and shadows locally — export crisp PNG/WebP with zero watermarks.',
    path: '/tools/screenshot-beautifier',
  },
  omniMarginCalculator: {
    title: 'OmniMargin: FBA, TikTok & Shopify Fees',
    description:
      'Compare net profit, dimensional weight fees, break-even ROAS, and target pricing across 5 e-commerce channels locally in your browser.',
    path: '/tools/omnimargin-calculator',
  },
  mcpConfigGenerator: {
    title: 'MCP Config Generator (Claude & Cursor)',
    description:
      'Generate exact MCP server JSON, CLI, and TOML configurations for Claude Desktop, Cursor, VS Code, Windsurf, Claude Code, and Codex with ${VAR} secret masking.',
    path: '/tools/mcp-config-generator',
  },
  llmsTxtGenerator: {
    title: 'llms.txt & AGENTS.md Generator',
    description:
      'Generate /llms.txt from your sitemap.xml or build AGENTS.md instructions for Cursor, Claude Code, and Windsurf 100% locally in your browser.',
    path: '/tools/llms-txt-generator',
  },
  samlDecoder: {
    title: 'SAML Decoder & XML Inspector (Local)',
    description:
      'Decode SAMLResponse and DEFLATE-compressed SAMLRequest SSO payloads into pretty XML and extracted Issuer/NameID claims with zero server uploads.',
    path: '/tools/saml-decoder',
  },
  protobufDecoder: {
    title: 'Schema-Free Protobuf Wire Decoder',
    description:
      'Decode raw Hex or Base64 Protocol Buffers payloads into readable JSON fields and wire types locally without needing a .proto file.',
    path: '/tools/protobuf-decoder',
  },
  jsonToToon: {
    title: 'JSON to TOON Converter (Save Tokens)',
    description:
      'Convert JSON to Token-Oriented Object Notation (TOON) and back in your browser. Cut LLM prompt tokens by 30-60% with live byte and token savings.',
    path: '/tools/json-to-toon',
  },
  aiRobotsTxt: {
    title: 'AI Crawler robots.txt Generator',
    description:
      'Generate robots.txt rules to block AI training scrapers (GPTBot, ClaudeBot, Google-Extended) while allowing AI search bots (OAI-SearchBot, PerplexityBot).',
    path: '/tools/ai-robots-txt',
  },
  sslCsrDecoder: {
    title: 'SSL Certificate & CSR Decoder (Local)',
    description:
      'Decode PEM-encoded X.509 SSL certificates and PKCS#10 CSRs locally in your browser. Inspect CN, SANs, expiry dates, and key algorithms with zero uploads.',
    path: '/tools/ssl-csr-decoder',
  },
  llmTokenCounter: {
    title: 'Private LLM Token & Cost Counter',
    description:
      'Count prompt tokens and estimate API costs for GPT, Claude, Gemini, and Llama models 100% locally in your browser with zero prompt logging.',
    path: '/tools/llm-token-counter',
  },
  svgOptimizer: {
    title: 'SVG Optimizer & Favicon Generator',
    description:
      'Minify SVGs by stripping editor metadata and rounding path coordinates, and generate multi-size PNG + favicon.ico icon packs 100% locally in your browser.',
    path: '/tools/svg-optimizer',
  },
  pdfSigner: {
    title: 'Free PDF Signer & Form Filler (Local)',
    description:
      'Sign PDFs, type dates or text fields, and add checkmarks 100% in your browser. Unlimited pages, zero watermarks, zero sign-ups, zero uploads.',
    path: '/tools/pdf-signer',
  },
  subtitleCleaner: {
    title: 'Subtitle Cleaner & SRT/VTT Converter',
    description:
      'Convert SRT, VTT, SBV, and plain-text transcripts locally. Strip [Music] SDH tags, HTML styling, filler words, and shift subtitle timestamps.',
    path: '/tools/subtitle-cleaner',
  },
  webauthnCborDecoder: {
    title: 'WebAuthn Passkey & CBOR Debugger',
    description:
      'Decode Hex, Base64, or Base64URL CBOR payloads, WebAuthn attestationObject, authenticatorData flags, AAGUID, and COSE keys to JWK locally.',
    path: '/tools/webauthn-cbor-decoder',
  },
  parquetToCsv: {
    title: 'Parquet Viewer & CSV/JSON Converter',
    description:
      'Inspect Apache Parquet schemas, preview rows, and export full CSV or JSON 100% locally in your browser with zero file size paywalls.',
    path: '/tools/parquet-to-csv',
  },
  pdfTableToCsv: {
    title: 'PDF Bank Statement & Table to CSV',
    description:
      'Extract tables from multi-page digital PDFs and bank statements into Excel-ready CSV or JSON locally in your browser with zero page caps.',
    path: '/tools/pdf-table-to-csv',
  },
  promptPiiVault: {
    title: 'Reversible Prompt PII & Secret Vault',
    description:
      'Scrub emails, API keys, JWTs, IPs, and custom terms into safe placeholders before ChatGPT or Claude, then restore real values locally.',
    path: '/tools/prompt-pii-vault',
  },
  audioSilenceTrimmer: {
    title: 'Audio Silence Trimmer & WAV Normalizer',
    description:
      'Remove dead-air pauses and normalize audio loudness 100% locally in your browser via Web Audio API with zero minute limits or uploads.',
    path: '/tools/audio-silence-trimmer',
  },
  a2aAgentCard: {
    title: 'A2A Agent Card Generator & Validator',
    description:
      'Build and validate A2A v1.0 /.well-known/agent-card.json manifests locally in your browser with protocol bindings, skills, and zero uploads.',
    path: '/tools/a2a-agent-card',
  },
  sbomViewer: {
    title: 'SBOM Reader, Viewer & CRA Checker',
    description:
      'Free CycloneDX & SPDX SBOM reader and checker in your browser. Inspect dependencies, flag copyleft GPL licenses, score NTIA/CRA compliance, and export CSV.',
    path: '/tools/sbom-viewer',
  },
  openApiToMcp: {
    title: 'OpenAPI to MCP Tool Schema Generator',
    description:
      'Convert OpenAPI 3.x JSON specifications into Model Context Protocol (MCP) tools/list schemas and TypeScript server.tool() stubs locally.',
    path: '/tools/openapi-to-mcp',
  },
  pdfDiff: {
    title: 'Compare Two PDFs & Redline Checker',
    description:
      'Compare two PDF files or contract drafts side-by-side in your browser. Ignore shifting page numbers and whitespace noise with zero uploads or watermarks.',
    path: '/tools/pdf-diff',
  },
  atsResumeMatcher: {
    title: 'ATS Resume Keyword Scanner (Free)',
    description:
      'Free ATS resume keyword scanner & job-match analyzer. Upload PDF/TXT or paste text to spot missing skills and exact keyword counts with zero sign-up.',
    path: '/tools/ats-resume-matcher',
  },
  printSheetMaker: {
    title: 'Passport & ID Print-Sheet Grid Maker',
    description:
      'Create 300 DPI 4x6, A4, or Letter passport and ID photo print sheets locally with exact mm presets, zoom/pan crop framing, and zero watermarks.',
    path: '/tools/print-sheet-maker',
  },
  pdfBatesStamp: {
    title: 'PDF Page Number & Bates Stamper',
    description:
      'Add page numbers, Bates numbers (EX-0001), or custom headers and footers to multi-page PDFs locally with zero watermarks and zero page limits.',
    path: '/tools/pdf-bates-stamp',
  },
  resumeBulletAnalyzer: {
    title: 'Resume Bullet Impact & Verb Scorer',
    description:
      'Score resume bullets for strong action verbs, measurable metrics (%, $), and weak passive phrasing locally with zero sign-up.',
    path: '/tools/resume-bullet-analyzer',
  },
  cspGenerator: {
    title: 'CSP Header Builder & Policy Auditor',
    description:
      'Build Content-Security-Policy (CSP) headers with strict presets or audit existing policies for unsafe-inline, unsafe-eval, and wildcard risks.',
    path: '/tools/csp-generator',
  },
  dpdpReady: {
    title: 'DPDP Ready Kit & Consent Banner Builder',
    description:
      'Free India DPDP Act readiness kit: 10-point audit, 10-language consent banner script, privacy notice, and DSR request form — 100% browser-local.',
    path: '/tools/dpdp-ready',
  },
  piiShield: {
    title: 'PII Shield: Aadhaar & PAN Local Redactor',
    description:
      'Zero-upload PII redactor for Aadhaar, PAN, GSTIN, IFSC, UPI, cards, phones, and emails locally in your browser with SHA-256 verification proof.',
    path: '/tools/pii-shield',
  },
  dbAnonymizer: {
    title: 'Local DB Dump Anonymizer (SQL, JSON & CSV)',
    description:
      'Anonymize SQL INSERT dumps, JSON arrays, and CSV exports in your browser while preserving foreign keys with deterministic fake emails, phones, PAN, Aadhaar, and IPs.',
    path: '/tools/db-anonymizer',
  },
  contractScanner: {
    title: 'Zero-Upload NDA & Contract Risk Scanner',
    description:
      'Scan NDAs and freelance contracts locally in your browser to flag unlimited liability, non-competes, IP traps, auto-renewals, and Net 90 clauses.',
    path: '/tools/contract-scanner',
  },
  staticQrStudio: {
    title: 'Static QR Code Studio (Free SVG & PNG)',
    description:
      'Generate permanent, non-expiring static QR codes for URLs, UPI payments, Wi-Fi logins, and vCards in your browser with free SVG vector and 1200px PNG export.',
    path: '/tools/static-qr-studio',
  },
  pdfMetadataScrubber: {
    title: 'PDF Metadata & Hidden Layer Scrubber',
    description:
      'Inspect and remove Author, Creator, timestamps, hidden XMP XML streams, annotations, and JavaScript triggers from PDFs 100% locally with SHA-256 verification.',
    path: '/tools/pdf-metadata-scrubber',
  },
  atsResumeBuilder: {
    title: 'ATS Clean Resume PDF Builder (Free)',
    description:
      'Build and export selectable-text single-column ATS resume PDFs directly in your browser. Zero watermarks, zero export paywalls, and instant ATS scanner handoff.',
    path: '/tools/ats-resume-builder',
  },
  gifClipMaker: {
    title: 'Video to GIF & Clip Trimmer (No Watermark)',
    description:
      'Trim MP4 and WebM clips, crop aspect ratios, and encode clean animated GIFs 100% locally in your browser with zero watermarks or 100MB upload limits.',
    path: '/tools/gif-clip-maker',
  },
  markdownToPdf: {
    title: 'Markdown to Clean PDF Converter Online',
    description:
      'Convert Markdown docs, fenced code blocks, and GFM tables into clean vector PDFs or standalone HTML in your browser with zero watermarks or daily caps.',
    path: '/tools/markdown-to-pdf',
  },
  accessibilityAuditor: {
    title: 'EAA & WCAG HTML Accessibility Auditor',
    description:
      'Audit HTML markup locally for WCAG 2.2 AA and EU EAA compliance and generate W3C-aligned HTML or Markdown accessibility statements with zero bloat.',
    path: '/tools/accessibility-auditor',
  },
  wcagPaletteFixer: {
    title: 'WCAG 2.2 Palette Contrast Matrix & Fixer',
    description:
      'Test full N x N color palette pairs for WCAG 2.2 AA/AAA and APCA contrast, simulate color blindness, and auto-fix colors with hue-preserving OKLCH lightness math.',
    path: '/tools/wcag-palette-fixer',
  },
  iosPrivacyManifest: {
    title: 'iOS PrivacyInfo.xcprivacy Manifest Builder',
    description:
      'Generate Apple Required-Reason API plists, apply SDK presets, validate ITMS-91053 codes, and merge multiple SDK PrivacyInfo.xcprivacy XML files locally.',
    path: '/tools/ios-privacy-manifest',
  },
  deepLinkManifest: {
    title: 'AASA & assetlinks.json Deep Link Builder',
    description:
      'Generate and validate iOS apple-app-site-association and Android assetlinks.json files locally with SHA-256 normalization and CDN header snippets.',
    path: '/tools/deep-link-manifest',
  },
  ghaSecurityAuditor: {
    title: 'GitHub Actions Security & SHA Pin Auditor',
    description:
      'Audit .github/workflows YAML locally for unpinned mutable action tags, pull_request_target PR checkouts, shell injection, and missing GITHUB_TOKEN permissions.',
    path: '/tools/gha-security-auditor',
  },
  sowProposalBuilder: {
    title: 'SOW, Proposal & Change-Order PDF Builder',
    description:
      'Create client-ready Statements of Work, freelance proposals, and Change Orders in your browser with milestones, out-of-scope protection, and watermark-free PDFs.',
    path: '/tools/sow-proposal-builder',
  },
  freelanceHourlyRate: {
    title: 'True Freelance Hourly Rate Calculator',
    description:
      'Calculate realistic freelance hourly rates, day rates, and retainers accounting for billable utilization, unpaid PTO, taxes, and monthly overhead with zero sign-up.',
    path: '/tools/freelance-hourly-rate',
  },
  gstVatCalculator: {
    title: 'GST, VAT & TDS Net-Receivable Calculator',
    description:
      'Compute mixed-slab GST (CGST+SGST, IGST, LUT) and VAT invoices with statutory base-value TDS deductions to see exact net bank cash and amount in words.',
    path: '/tools/gst-vat-calculator',
  },
  roasRtoCalculator: {
    title: 'Break-Even ROAS & COD RTO Planner',
    description:
      'Calculate real platform break-even ROAS and maximum allowable CPA factoring in COD Return-to-Origin decay, reverse logistics penalties, and ad-spend GST ITC.',
    path: '/tools/roas-rto-calculator',
  },
  emailSignatureBuilder: {
    title: 'Email Signature & HTML CSS Inliner',
    description:
      'Create Gmail and Outlook-safe table email signatures with zero promotional links, plus flatten <style> rules into inline HTML styles 100% locally.',
    path: '/tools/email-signature-builder',
  },
  gstRcmSelfInvoice: {
    title: 'GST RCM Self-Invoice JSON Builder (v1.2)',
    description:
      'Generate and validate Jan 2027 NIC e-Invoice Schema v1.2 JSON for RCMDOM & RCMIMP reverse-charge self-invoices locally with URP & tax-split checks.',
    path: '/tools/gst-rcm-self-invoice',
  },
  gstIrpDebugger: {
    title: 'GST IRP e-Invoice Rejection Debugger',
    description:
      'Look up NIC IRP error codes (2150, 2172, 2211, 2265, 3028, 3043) and inspect e-Invoice JSON payloads locally in your browser before API submission.',
    path: '/tools/gst-irp-debugger',
  },
  ewayBillChecker: {
    title: '14-Digit E-Way Bill & cEWB Validator',
    description:
      'Validate 14-digit E-Way Bill and 11-digit cEWB batches locally, detect Excel E+13 scientific notation damage, and export text-safe CSVs with SQL regex.',
    path: '/tools/eway-bill-checker',
  },
  spfDmarcBuilder: {
    title: 'SPF, DKIM & DMARC Builder + 10-Lookup Audit',
    description:
      'Build and audit SPF and DMARC DNS TXT records locally with a live RFC 7208 10-DNS-lookup PermError meter, multiple-record detection, and zero corporate email gates.',
    path: '/tools/spf-dmarc-builder',
  },
  schemaJsonldBuilder: {
    title: 'Schema.org @graph JSON-LD Builder & Audit',
    description:
      'Generate interconnected Schema.org @graph JSON-LD for Article, Product, SoftwareApplication, and FAQPage, and validate Google Rich-Results required fields locally.',
    path: '/tools/schema-jsonld-builder',
  },
  tailwindOklchGenerator: {
    title: 'Tailwind v4 OKLCH Scale & Bento Grid Tool',
    description:
      'Generate perceptual 50-950 OKLCH shade ramps in Tailwind CSS v4 @theme syntax with P3 gamut flags and visually compose responsive Bento CSS Grids.',
    path: '/tools/tailwind-oklch-generator',
  },
  svgSpriteBundler: {
    title: 'SVG Icon Sprite & TS Component Bundler',
    description:
      'Bundle multiple SVG files locally with auto-namespaced gradient/clip IDs, per-icon currentColor control, icons.d.ts union types, and a React Icon wrapper.',
    path: '/tools/svg-sprite-bundler',
  },
  bibtexCitationStudio: {
    title: 'BibTeX, RIS & Academic Citation Studio',
    description:
      'Convert unlimited BibTeX, RIS, and CSL-JSON bibliographies locally, fix duplicate keys and unescaped LaTeX characters, and format APA 7, IEEE, MLA 9, and Chicago.',
    path: '/tools/bibtex-citation-studio',
  },
  categoryData: {
    title: 'Client-Side Data, PDF & CSV Tools',
    description:
      'Free browser-local tools for JSON, Parquet, CSV cleaning, SQL dumps, Video-to-GIF, PDF signing, Bates stamping, and bank statement CSV extraction.',
    path: '/tools/data',
  },
  categorySecurity: {
    title: 'Zero-Upload Security & Auth Tools',
    description:
      'Decode JWTs, SAML, WebAuthn, inspect SBOMs, run DPDP/PII compliance redaction, scan NDAs, audit GitHub Actions & EAA HTML locally in-browser.',
    path: '/tools/security',
  },
  categoryFinance: {
    title: 'Freelance, Invoice & Margin Tools',
    description:
      'Build watermark-free PDF invoices and SOWs, model GST/VAT/TDS and freelance hourly rates, compare gateway fees, and plan COD RTO break-even ROAS.',
    path: '/tools/finance',
  },
  categoryDev: {
    title: 'In-Browser Developer Utilities',
    description:
      'Generate TypeScript, OpenAPI/MCP, A2A cards, permanent static QR SVGs, iOS privacy manifests, WCAG palettes, TOON payloads, and token counts locally.',
    path: '/tools/dev',
  },
  categoryText: {
    title: 'Markdown, Resume & Audio Tools',
    description:
      'Build ATS-ready resumes and Outlook-safe email signatures, convert Markdown to clean PDF, clean Whisper captions, test regex, and trim audio locally.',
    path: '/tools/text',
  },
  privacyPolicy: {
    title: 'Privacy Policy',
    description:
      'Learn how CleanDevTools protects your data with 100% client-side in-browser processing and zero cloud retention.',
    path: '/privacy',
  },
  termsOfService: {
    title: 'Terms of Service',
    description:
      'Read the CleanDevTools Terms of Service covering free client-side developer, PDF, finance, and compliance utilities with zero accounts.',
    path: '/terms',
  },
  about: {
    title: 'About Us',
    description:
      'Learn why we built CleanDevTools: private, clean, client-side, zero-upload web utilities for developers and creators.',
    path: '/about',
  },
} as const satisfies Record<string, PageMeta>

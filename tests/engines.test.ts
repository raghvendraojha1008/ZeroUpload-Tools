import test from 'node:test'
import assert from 'node:assert/strict'
import { explainCron, getNextRuns } from '../src/features/cron-parser/cron.ts'
import { parseEnv, formatEnvOutput } from '../src/features/env-converter/env.ts'
import { parseJsonl, jsonlToCsv } from '../src/features/jsonl-to-csv/jsonl.ts'
import { parseCsvText, diffCsvByKey, joinCsvByKey } from '../src/features/csv-diff-merge/csvOps.ts'
import { sqlToCode } from '../src/features/sql-to-typescript/sqlTypes.ts'
import { formatTimestamp } from '../src/features/unix-timestamp/converter.ts'
import { CATEGORY_PRESETS, calculateOmnichannel, solveRequiredPrice } from '../src/features/omnimargin/calculator.ts'
import { generateMcpConfig } from '../src/features/mcp-config/mcp.ts'
import { extractUrlsFromSitemapXml, buildLlmsTxt } from '../src/features/llms-txt/generator.ts'
import { decodeSamlPayload } from '../src/features/saml-decoder/saml.ts'
import { decodeProtobufWire, parseBytesInput } from '../src/features/protobuf-decoder/protobuf.ts'
import { jsonToToon, toonToJson, computeToonStats } from '../src/features/json-to-toon/toon.ts'
import { generateRobotsTxt, getPresetPolicies } from '../src/features/ai-robots-txt/robots.ts'
import { decodePemSsl } from '../src/features/ssl-csr-decoder/asn1.ts'
import { analyzeTokens, estimateModelCostUsd } from '../src/features/llm-token-counter/tokens.ts'
import { optimizeSvg, buildIcoFromPngs } from '../src/features/svg-optimizer/optimize.ts'
import { PDFDocument } from 'pdf-lib'
import { inspectPdfPages, applyPdfStamps } from '../src/features/pdf-signer/signer.ts'
import { parseSubtitles, cleanCues, formatSubtitles } from '../src/features/subtitle-cleaner/subtitles.ts'
import { decodeWebAuthnInput, decodeAuthenticatorData } from '../src/features/webauthn-cbor-decoder/cbor.ts'
import { parquetRowsToCsv } from '../src/features/parquet-to-csv/parquet.ts'
import { clusterRowsFromItems, extractTextItemsFromPdfBytes, tableRowsToCsv } from '../src/features/pdf-table-to-csv/tableExtractor.ts'
import { scrubPromptPii, restorePromptPii } from '../src/features/prompt-pii-vault/vault.ts'
import { trimSilenceMono, encodeWavPcm16 } from '../src/features/audio-silence-trimmer/audio.ts'
import { buildA2aAgentCard, validateA2aAgentCard } from '../src/features/a2a-agent-card/a2a.ts'
import { parseSbomJson, sbomToCsv } from '../src/features/sbom-viewer/sbom.ts'
import { convertOpenApiToMcp } from '../src/features/openapi-to-mcp/mcpGen.ts'
import { diffLineArrays } from '../src/features/pdf-diff/diff.ts'
import { analyzeAtsMatch } from '../src/features/ats-resume-matcher/ats.ts'
import { computePrintGrid } from '../src/features/print-sheet-maker/grid.ts'
import { stampPdfNumbers, DEFAULT_BATES_OPTIONS } from '../src/features/pdf-bates-stamp/bates.ts'
import { analyzeResumeBullets } from '../src/features/resume-bullet-analyzer/bullets.ts'
import { auditCspHeader, buildCspHeader, getCspPreset } from '../src/features/csp-generator/csp.ts'
import { DEFAULT_ENABLED_DETECTORS, DEMO_SAMPLE, scrubComplianceText, verhoeffCheck } from '../src/features/pii-shield/shield.ts'
import { DEFAULT_ANON_OPTIONS, SAMPLE_SQL, anonymizeDump } from '../src/features/db-anonymizer/anonymize.ts'
import { SAMPLE_CONTRACT, scanContractRisks } from '../src/features/contract-scanner/scanner.ts'
import {
  contrastRatio,
  encodeQrMatrix,
  formatUpiUri,
  formatWifiPayload,
  renderQrSvg,
} from '../src/features/static-qr-studio/qr.ts'
import { inspectPdfMetadata, scrubPdfMetadata } from '../src/features/pdf-metadata-scrubber/scrubber.ts'
import {
  SAMPLE_RESUME_DRAFT,
  buildAtsResumePdf,
  buildAtsResumePlainText,
  checkResumeAtsReadiness,
} from '../src/features/ats-resume-builder/resumePdf.ts'
import { encodeGifFromRgbaFrames } from '../src/features/gif-clip-maker/gifEncoder.ts'
import { buildMarkdownPdf, buildStandaloneHtml, parseMarkdownBlocks } from '../src/features/markdown-to-pdf/mdPdf.ts'
import { auditAccessibilityHtml, generateAccessibilityStatement } from '../src/features/accessibility-auditor/audit.ts'
import { autoFixContrast, wcagContrastRatio } from '../src/features/wcag-palette-fixer/palette.ts'
import {
  mergeXcprivacyManifests,
  parseXcprivacyXml,
  serializeXcprivacyXml,
  validateXcprivacy,
} from '../src/features/ios-privacy-manifest/xcprivacy.ts'
import {
  buildAasaJson,
  buildAssetLinksJson,
  normalizeSha256Fingerprint,
  validateDeepLinks,
} from '../src/features/deep-link-manifest/deeplink.ts'
import { auditGithubActionsWorkflow, buildShaResolverScript } from '../src/features/gha-security-auditor/ghaAudit.ts'
import { SAMPLE_SOW_DRAFT, buildSowMarkdown, buildSowPdf, calculateSowTotal } from '../src/features/sow-proposal-builder/sowPdf.ts'
import { SAMPLE_RATE_INPUT, calculateTrueFreelanceRate } from '../src/features/freelance-hourly-rate/rateCalc.ts'
import { calculateMixedSlabTaxes } from '../src/features/gst-vat-calculator/taxCalc.ts'
import { SAMPLE_ROAS_INPUT, calculateRoasAndRto } from '../src/features/roas-rto-calculator/roasMath.ts'
import { SAMPLE_SIGNATURE_PROFILE, buildSignatureHtml, inlineEmailCss } from '../src/features/email-signature-builder/signature.ts'
import { LANG_PACK, buildBannerSnippet, buildDsrHtmlFile } from '../src/features/dpdp-ready/dpdp.ts'
import {
  buildRcmSelfInvoicePayload,
  getSampleRcmInput,
  validateRcmSchemaV12,
} from '../src/features/gst-rcm-self-invoice/rcmSchema.ts'
import { SAMPLE_BROKEN_IRP_JSON, diagnoseIrpJson } from '../src/features/gst-irp-debugger/irpCodes.ts'
import {
  SAMPLE_EWB_BATCH,
  auditEwayBillBatch,
  exportSafeEwbCsv,
} from '../src/features/eway-bill-checker/ewb.ts'
import {
  MONETIZATION_FLAGS,
  PARTNER_RECOMMENDATIONS,
  resolveMonetizationState,
} from '../src/lib/site.ts'
import { auditDmarcRecord, auditSpfRecord, buildDmarcRecord, buildSpfRecord } from '../src/features/spf-dmarc-builder/emailAuth.ts'
import { auditJsonLd, buildJsonLdGraph } from '../src/features/schema-jsonld-builder/schemaBuilder.ts'
import { buildBentoGridExports, formatTailwindV4Theme, generateOklchScale } from '../src/features/tailwind-oklch-generator/designTokens.ts'
import { compileSvgSpriteBundle } from '../src/features/svg-sprite-bundler/sprite.ts'
import {
  SAMPLE_BIBTEX,
  formatBibliography,
  lintBibEntries,
  parseBibtex,
  parseRis,
  serializeBibtex,
  serializeRis,
} from '../src/features/bibtex-citation-studio/citations.ts'

test('cron parser explains and computes upcoming runs', () => {
  const res = explainCron('*/15 * * * *')
  assert.equal(res.fields.length, 5)
  assert.match(res.description, /15 minutes/)
  const runs = getNextRuns('*/15 * * * *', 3, new Date('2026-01-01T00:02:00Z'))
  assert.equal(runs.length, 3)
  assert.equal(runs[0].toISOString(), '2026-01-01T00:15:00.000Z')
})

test('env converter masks secrets in .env.example and emits JSON/Zod', () => {
  const parsed = parseEnv('PORT=3000\nexport STRIPE_SECRET_KEY=sk_live_abc123\n')
  assert.equal(parsed.entries.length, 2)
  assert.equal(parsed.secretCount, 1)
  const example = formatEnvOutput(parsed, 'example')
  assert.match(example, /PORT=3000/)
  assert.match(example, /STRIPE_SECRET_KEY=your_stripe_secret_key_here/)
  assert.doesNotMatch(example, /sk_live_abc123/)
})

test('jsonl converter flattens nested objects and skips bad lines', () => {
  const parsed = parseJsonl('{"id":1,"meta":{"ok":true}}\nbad json\n{"id":2,"extra":"hi"}')
  assert.equal(parsed.rows.length, 2)
  assert.equal(parsed.errors.length, 1)
  assert.equal(parsed.errors[0].line, 2)
  const csv = jsonlToCsv(parsed, { includeBom: false })
  assert.match(csv, /^id,meta\.ok,extra/)
})

test('csv diff handles reordered rows by key and VLOOKUP join', () => {
  const left = parseCsvText('id,plan\n1,free\n2,pro')
  const right = parseCsvText('id,plan\n2,pro\n1,enterprise\n3,starter')
  const diff = diffCsvByKey(left, right, 'id')
  assert.equal(diff.added, 1)
  assert.equal(diff.modified, 1)
  assert.equal(diff.unchanged, 1)
  const joined = joinCsvByKey(left, right, 'id', 'inner')
  assert.equal(joined.rows.length, 2)
})

test('sql CREATE TABLE maps Postgres DDL to TypeScript and Prisma', () => {
  const ts = sqlToCode('CREATE TABLE users (id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL, bio TEXT);', {
    target: 'typescript',
    camelCase: true,
    dateAsDateObject: false,
    exportTypes: true,
    readonlyFields: false,
  })
  assert.match(ts, /export interface Users/)
  assert.match(ts, /email: string;/)
  assert.match(ts, /bio: string \| null;/)
})

test('unix timestamp supports seconds, milliseconds, and hex', () => {
  const sec = formatTimestamp('1700000000')
  assert.ok(sec)
  assert.equal(sec.isMilliseconds, false)
  assert.equal(sec.isHex, false)

  const hex = formatTimestamp('0x6553f100')
  assert.ok(hex)
  assert.equal(hex.isHex, true)
  assert.equal(hex.seconds, 1700000000)
})

test('omnimargin compares 5 marketplaces and solves reverse target price', () => {
  const comparison = calculateOmnichannel(CATEGORY_PRESETS.electronics.defaults)
  assert.equal(Object.keys(comparison.results).length, 5)
  assert.ok(comparison.results[comparison.winningChannel].isWinner)
  const solved = solveRequiredPrice(CATEGORY_PRESETS.electronics.defaults, { mode: 'margin', targetValue: 25 })
  assert.ok(solved.shopify.requiredPrice > 0)
  assert.ok(solved.shopify.resultingMargin >= 24.5)
})

test('mcp config generator emits VS Code servers and Claude mcpServers with masked secrets', () => {
  const vscode = generateMcpConfig(
    {
      serverName: 'github',
      transport: 'stdio',
      command: 'npx',
      args: '-y @modelcontextprotocol/server-github',
      url: '',
      envPairs: [{ key: 'TOKEN', value: 'secret123' }],
      headerPairs: [],
      maskSecretsAsEnvRef: true,
    },
    'vscode',
  )
  assert.match(vscode, /"servers"/)
  assert.match(vscode, /\$\{TOKEN\}/)
  assert.doesNotMatch(vscode, /secret123/)
})

test('llms.txt extracts sitemap URLs cleanly', () => {
  const links = extractUrlsFromSitemapXml('<urlset><url><loc>https://cleandevtools.com/tools/pdf-toolkit</loc></url></urlset>')
  assert.equal(links.length, 1)
  const txt = buildLlmsTxt({ siteName: 'Test', tagline: 'Tag', summary: '', sections: [{ title: 'Tools', links }] })
  assert.match(txt, /\[Pdf Toolkit\]\(https:\/\/cleandevtools\.com\/tools\/pdf-toolkit\)/)
})

test('saml decoder extracts Issuer and NameID from Base64 XML', async () => {
  const xml = '<samlp:Response><saml:Issuer>https://idp.test</saml:Issuer><saml:Subject><saml:NameID>u@test.com</saml:NameID></saml:Subject></samlp:Response>'
  const res = await decodeSamlPayload(btoa(xml))
  assert.equal(res.issuer, 'https://idp.test')
  assert.equal(res.nameId, 'u@test.com')
})

test('protobuf decoder parses varint and UTF-8 string fields without .proto', () => {
  const bytes = parseBytesInput('08 96 01 12 03 61 62 63')
  const fields = decodeProtobufWire(bytes)
  assert.equal(fields.length, 2)
  assert.equal(fields[0].fieldNumber, 1)
  assert.equal(fields[0].value, 150)
  assert.equal(fields[1].value, 'abc')
})

test('jsonToToon and toonToJson round-trip tabular arrays and reduce tokens', () => {
  const data = {
    team: 'core',
    users: [
      { id: 1, name: 'Alice', active: true },
      { id: 2, name: 'Bob', active: false },
    ],
  }
  const toon = jsonToToon(data)
  assert.match(toon, /users\[2\]\{id,name,active\}:/)
  const roundTrip = toonToJson(toon)
  assert.deepEqual(roundTrip, data)
  const stats = computeToonStats(JSON.stringify(data, null, 2), toon)
  assert.ok(stats.tokenSavingsPct > 0)
})

test('ai-robots-txt blocks training bots while allowing search bots and merges cleanly', () => {
  const policies = getPresetPolicies('block-training-allow-search')
  const txt = generateRobotsTxt({
    policies,
    disallowPaths: ['/admin'],
    sitemapUrl: 'https://cleandevtools.com/sitemap.xml',
    existingRobotsTxt: 'User-agent: *\nDisallow: /private/\n\nUser-agent: GPTBot\nAllow: /',
  })
  assert.match(txt, /Disallow: \/private\//)
  assert.match(txt, /User-agent: GPTBot\nDisallow: \//)
  assert.match(txt, /User-agent: OAI-SearchBot\nAllow: \//)
  assert.match(txt, /Sitemap: https:\/\/cleandevtools\.com\/sitemap\.xml/)
})

test('ssl-csr-decoder parses PKCS#10 CSR ASN.1 subject and EC public key', () => {
  const csrPem = `-----BEGIN CERTIFICATE REQUEST-----
MIHmMIGUAgEAMDIxGDAWBgNVBAMMD2FwaS5leGFtcGxlLmNvbTEWMBQGA1UECgwN
Q2xlYW5EZXZUb29sczBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABKurq6urq6ur
q6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6urq6ur
q6urq6urq6ugADAKBggqhkjOPQQDAgNBAM3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N
zc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc0=
-----END CERTIFICATE REQUEST-----`
  const info = decodePemSsl(csrPem)
  assert.equal(info.kind, 'PKCS#10 CSR')
  assert.equal(info.subject.CN, 'api.example.com')
  assert.equal(info.subject.O, 'CleanDevTools')
  assert.equal(info.keyBits, 256)
})

test('llm-token-counter estimates tokens and USD cost', () => {
  const res = analyzeTokens('Hello world! Select * from users where id = 42;')
  assert.ok(res.tokens >= 8)
  assert.equal(res.words, 10)
  assert.ok(estimateModelCostUsd(1_000_000, 2.5) === 2.5)
})

test('svg-optimizer strips bloat, rounds decimals, and builds ICO header', () => {
  const raw = '<?xml version="1.0"?><!-- note --><svg viewBox="0 0 24 24"><metadata>x</metadata><path d="M1.2345 2.6789"/><g></g></svg>'
  const res = optimizeSvg(raw)
  assert.doesNotMatch(res.optimized, /metadata/)
  assert.doesNotMatch(res.optimized, /note/)
  assert.match(res.optimized, /M1\.23 2\.68/)
  assert.ok(res.savingsPct > 30)

  const ico = buildIcoFromPngs([{ size: 16, pngBytes: new Uint8Array([1, 2, 3, 4]) }])
  assert.equal(ico.length, 6 + 16 + 4)
  assert.equal(ico[2], 1) // ICO type
  assert.equal(ico[4], 1) // 1 image
})

test('pdf-signer inspects pages and stamps text/checkmarks cleanly', async () => {
  const doc = await PDFDocument.create()
  doc.addPage([600, 800])
  const bytes = await doc.save()
  const pages = await inspectPdfPages(bytes)
  assert.equal(pages.length, 1)
  assert.equal(pages[0].width, 600)
  const signed = await applyPdfStamps(bytes, [
    { id: '1', kind: 'text', pageIndex: 0, xPct: 0.1, yPct: 0.2, widthPct: 0.2, text: 'Signed' },
    { id: '2', kind: 'checkmark', pageIndex: 0, xPct: 0.5, yPct: 0.5, widthPct: 0.1 },
  ])
  assert.ok(signed.length > bytes.length)
})

test('subtitle-cleaner strips SDH/HTML/fillers, shifts timestamps, and converts VTT to SRT', () => {
  const cues = parseSubtitles('WEBVTT\n\n00:00:01.000 --> 00:00:03.000\n<i>[Music]</i> Um, hello world!')
  const cleaned = cleanCues(cues, {
    stripHtmlTags: true,
    stripSdhBrackets: true,
    stripFillerWords: true,
    dedupeAdjacent: true,
    shiftMs: 500,
  })
  const srt = formatSubtitles(cleaned, 'srt')
  assert.match(srt, /00:00:01,500 --> 00:00:03,500/)
  assert.match(srt, /hello world!/)
  assert.doesNotMatch(srt, /Music|Um|<i>/)
})

test('webauthn-cbor-decoder parses CBOR maps and authenticatorData flags', () => {
  const res = decodeWebAuthnInput('a263666d74646e6f6e656761747453746d74a0')
  assert.equal(res.kind, 'CBOR Payload')
  assert.equal((res.decoded as Record<string, unknown>).fmt, 'none')

  const authBuf = new Uint8Array(37)
  authBuf[32] = 0x05 // UP + UV
  authBuf[36] = 7 // signCount = 7
  const auth = decodeAuthenticatorData(authBuf)
  assert.equal(auth.flags.userPresent, true)
  assert.equal(auth.flags.userVerified, true)
  assert.equal(auth.signCount, 7)
})

test('parquetRowsToCsv escapes commas and quotes cleanly', () => {
  const csv = parquetRowsToCsv([{ name: 'Ada, Lovelace', role: 'eng' }], ['name', 'role'])
  assert.equal(csv, 'name,role\n"Ada, Lovelace",eng')
})

test('pdf-table-to-csv clusters row/column coordinates into Excel-ready CSV', async () => {
  const table = clusterRowsFromItems([
    { str: 'Date', x: 50, y: 700, page: 1 },
    { str: 'Amount', x: 300, y: 700, page: 1 },
    { str: '2026-12-01', x: 50, y: 676, page: 1 },
    { str: '+250.00', x: 300, y: 676, page: 1 },
  ])
  assert.equal(table.rows.length, 2)
  assert.equal(table.columnCount, 2)
  const csv = tableRowsToCsv(table.rows, false)
  assert.equal(csv, 'Date,Amount\n2026-12-01,+250.00')

  const pdfDoc = await PDFDocument.create()
  const p = pdfDoc.addPage([600, 800])
  p.drawText('Date', { x: 50, y: 700, size: 10 })
  p.drawText('Total', { x: 250, y: 700, size: 10 })
  p.drawText('2026-12-19', { x: 50, y: 680, size: 10 })
  p.drawText('99.00', { x: 250, y: 680, size: 10 })
  const pdfBytes = await pdfDoc.save()
  const items = await extractTextItemsFromPdfBytes(pdfBytes)
  const extracted = clusterRowsFromItems(items)
  assert.equal(extracted.rows.length, 2)
  assert.equal(extracted.rows[1][1], '99.00')
})

test('prompt-pii-vault scrubs and restores emails, keys, IPs, and custom terms', () => {
  const raw = 'Contact alice@acme.io at 10.0.0.1 with sk-test_1234567890abcdef for Acme Corp.'
  const { sanitized, entries } = scrubPromptPii(raw, {
    emails: true,
    secretsAndJwts: true,
    ips: true,
    phones: true,
    cards: true,
    customTerms: ['Acme Corp'],
  })
  assert.doesNotMatch(sanitized, /alice@acme\.io|10\.0\.0\.1|sk-test_1234567890abcdef|Acme Corp/)
  assert.equal(entries.length, 4)
  const restored = restorePromptPii(sanitized, entries)
  assert.equal(restored, raw)
})

test('audio-silence-trimmer removes dead air and encodes valid RIFF WAV', () => {
  const sr = 1000
  const samples = new Float32Array(sr * 2) // 2 seconds total
  // 0.2s tone at 0.2s..0.4s, silence everywhere else
  for (let i = 200; i < 400; i++) samples[i] = 0.5
  const res = trimSilenceMono(samples, sr, {
    thresholdDb: -30,
    minSilenceMs: 300,
    paddingMs: 50,
    normalizePeak: true,
  })
  assert.ok(res.removedSec > 1.2)
  assert.equal(res.keptSegments, 1)
  const wav = encodeWavPcm16(res.samples, sr)
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF')
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE')
})

test('a2a-agent-card builds and validates A2A v1.0 manifest', () => {
  const card = buildA2aAgentCard({
    name: 'Test Agent',
    description: 'Handles audits',
    version: '1.0.0',
    endpointUrl: 'https://api.example.com/a2a',
    protocolBinding: 'JSONRPC',
    streaming: true,
    pushNotifications: false,
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['application/json'],
    skills: [{ id: 's1', name: 'Audit', description: 'Audits data', tags: ['sec'] }],
  })
  const res = validateA2aAgentCard(JSON.stringify(card))
  assert.equal(res.valid, true)
  assert.equal(res.issues.length, 0)
})

test('sbom-viewer parses CycloneDX, flags GPL copyleft, and exports CSV', () => {
  const sbom = JSON.stringify({
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    metadata: { timestamp: '2026-12-20T00:00:00Z', tools: [{ name: 'syft' }] },
    components: [
      { name: 'mit-pkg', version: '1.0.0', purl: 'pkg:npm/mit-pkg@1.0.0', supplier: { name: 'Co' }, licenses: [{ license: { id: 'MIT' } }] },
      { name: 'gpl-pkg', version: '2.0.0', purl: 'pkg:npm/gpl-pkg@2.0.0', supplier: { name: 'Co' }, licenses: [{ license: { id: 'GPL-3.0-only' } }] },
    ],
    dependencies: [{ ref: 'pkg:npm/mit-pkg@1.0.0' }],
  })
  const summary = parseSbomJson(sbom)
  assert.equal(summary.riskCounts.permissive, 1)
  assert.equal(summary.riskCounts.copyleft, 1)
  assert.equal(summary.ntiaScorePct, 100)
  assert.match(sbomToCsv(summary.components), /gpl-pkg,2\.0\.0,GPL-3\.0-only,copyleft/)
})

test('openapi-to-mcp resolves $ref and emits MCP tools and TS stubs', () => {
  const spec = JSON.stringify({
    openapi: '3.0.3',
    paths: {
      '/items': {
        post: {
          operationId: 'createItem',
          summary: 'Create item',
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ItemIn' } } } },
        },
      },
    },
    components: {
      schemas: {
        ItemIn: { type: 'object', required: ['title'], properties: { title: { type: 'string' } } },
      },
    },
  })
  const res = convertOpenApiToMcp(spec)
  assert.equal(res.tools.length, 1)
  assert.equal(res.tools[0].name, 'createItem')
  assert.deepEqual(res.tools[0].inputSchema.required, ['title'])
  assert.match(res.tsStubs, /server\.tool/)
})

test('pdf-diff ignores page numbers and detects added/removed lines', () => {
  const diff = diffLineArrays(['Header', 'Page 1 of 2', 'Net 30'], ['Header', 'Page 1 of 3', 'Net 15', 'Arbitration'])
  assert.equal(diff.unchanged, 1)
  assert.equal(diff.removed, 1)
  assert.equal(diff.added, 2)
})

test('ats-resume-matcher scores keyword coverage and respects ignore list', () => {
  const res = analyzeAtsMatch('React TypeScript Vite', 'Need React TypeScript Tailwind hiring', ['hiring'])
  assert.equal(res.matchedCount, 2)
  assert.deepEqual(res.missingTerms, ['tailwind'])
})

test('print-sheet-maker computes 300 DPI grid counts for 2x2 on 4x6', () => {
  const grid = computePrintGrid({
    paperWidthMm: 101.6,
    paperHeightMm: 152.4,
    photoWidthMm: 50.8,
    photoHeightMm: 50.8,
    gapMm: 0,
    marginMm: 0,
    dpi: 300,
  })
  assert.equal(grid.cols, 2)
  assert.equal(grid.rows, 3)
  assert.equal(grid.totalTiles, 6)
})

test('pdf-bates-stamp numbers multi-page PDF cleanly', async () => {
  const doc = await PDFDocument.create()
  doc.addPage([600, 800])
  doc.addPage([600, 800])
  const bytes = await doc.save()
  const out = await stampPdfNumbers(bytes, {
    ...DEFAULT_BATES_OPTIONS,
    mode: 'bates',
    prefix: 'EX-',
    digits: 4,
    skipFirstPage: true,
  })
  assert.ok(out.length > bytes.length)
})

test('resume-bullet-analyzer scores strong vs weak bullets', () => {
  const report = analyzeResumeBullets(
    '- Responsible for dashboard.\n- Architected caching cutting latency by 42% for 50k users.',
  )
  assert.equal(report.bullets.length, 2)
  assert.equal(report.weakCount, 1)
  assert.equal(report.quantifiedCount, 1)
  assert.ok(report.bullets[1].score > report.bullets[0].score)
})

test('csp-generator builds presets and audits unsafe-inline', () => {
  const strict = buildCspHeader(getCspPreset('strict'))
  assert.match(strict, /default-src 'none'/)
  const findings = auditCspHeader("default-src 'self'; script-src 'self' 'unsafe-inline'")
  assert.ok(findings.some((f) => f.severity === 'high'))
})

test('pii-shield detects India & global PII without card/aadhaar or gstin/pan collisions', () => {
  const res = scrubComplianceText(DEMO_SAMPLE, {
    enabled: { ...DEFAULT_ENABLED_DETECTORS },
    style: 'label',
    customTerms: 'Apex Diagnostics Pvt Ltd',
  })
  assert.equal(res.counts['Card Number'], 1)
  assert.equal(res.counts['Aadhaar'], 1)
  assert.equal(res.counts['GSTIN'], 1)
  assert.equal(res.counts['PAN Card'], 1)
  assert.equal(res.counts['IFSC'], 1)
  assert.equal(res.counts['UPI ID'], 1)
  assert.equal(res.counts['Email'], 1)
  assert.equal(res.counts['Phone'], 1)
  assert.equal(res.counts['Custom Term'], 1)
  assert.doesNotMatch(res.sanitized, /4532 0151 1283 0366|4582 9103 7745|ABCDE1234F|okhdfcbank/)
})

test('pii-shield rejects 12-digit IDs that fail Aadhaar Verhoeff checksum', () => {
  const res = scrubComplianceText('Invoice ref: 4582 9103 7742', {
    enabled: { ...DEFAULT_ENABLED_DETECTORS },
    style: 'mask',
    customTerms: '',
  })
  assert.equal(res.counts['Aadhaar'] ?? 0, 0)
  assert.match(res.sanitized, /4582 9103 7742/)
})

test('pii-shield Verhoeff checksum validates Aadhaar digits accurately', () => {
  assert.equal(verhoeffCheck('234123412346'), true)
  assert.equal(verhoeffCheck('234123412345'), false)
})

test('db-anonymizer preserves deterministic mapping across SQL tables', () => {
  const res = anonymizeDump(SAMPLE_SQL, { ...DEFAULT_ANON_OPTIONS, customColumns: 'Riya Mehta' })
  assert.ok(res.replacements >= 8)
  assert.doesNotMatch(res.output, /riya\.mehta@acme\.in|Riya Mehta|ABCDE1234F/)
  const matches = res.output.match(/[a-z]+\.[a-z]+\.\d+@example\.test/g) ?? []
  assert.equal(matches.length, 4)
  assert.equal(matches[0], matches[2])
})

test('contract-scanner scores risky clauses and emits negotiation checklist', () => {
  const res = scanContractRisks(SAMPLE_CONTRACT)
  assert.equal(res.verdict, 'High Risk')
  assert.ok(res.findings.length >= 6)
  assert.ok(res.negotiationChecklist.length >= 6)
})

test('static-qr-studio encodes ISO matrix with finder patterns, UPI/WiFi payloads, and SVG', () => {
  const upi = formatUpiUri({ pa: 'shop@okaxis', pn: 'Cafe', am: '250', cu: 'INR' })
  assert.match(upi, /^upi:\/\/pay\?/)
  const wifi = formatWifiPayload({ ssid: 'Lab;WiFi', encryption: 'WPA', password: 'secret' })
  assert.equal(wifi, 'WIFI:T:WPA;S:Lab\\;WiFi;P:secret;;')
  const matrix = encodeQrMatrix('https://cleandevtools.com', 'Q')
  assert.equal(matrix.size, 17 + 4 * matrix.version)
  // Top-left 7x7 finder outer border must be dark
  for (let i = 0; i < 7; i++) {
    assert.equal(matrix.modules[0][i], true)
    assert.equal(matrix.modules[6][i], true)
  }
  const svg = renderQrSvg(matrix, { badgeText: 'SCAN' })
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
  assert.ok(contrastRatio('#0f172a', '#ffffff') > 15)
})

test('pdf-metadata-scrubber inspects and strips author, creator, and dates locally', async () => {
  const doc = await PDFDocument.create()
  doc.setTitle('Public Brief')
  doc.setAuthor('Jane Doe')
  doc.setCreator('Secret Internal Word')
  doc.setProducer('Acme Distiller')
  doc.setCreationDate(new Date('2026-06-01T10:00:00Z'))
  doc.addPage([500, 700])
  const leaky = await doc.save()
  const pre = await inspectPdfMetadata(leaky)
  assert.equal(pre.info.author, 'Jane Doe')
  const { cleanedBytes, after } = await scrubPdfMetadata(leaky)
  assert.ok(cleanedBytes.length > 0)
  assert.equal(after.info.author, '')
  assert.equal(after.info.creator, '')
  assert.equal(after.info.producer, '')
  assert.notEqual(pre.sha256, after.sha256)
})

test('ats-resume-builder generates valid selectable PDF and readiness score', async () => {
  const readiness = checkResumeAtsReadiness(SAMPLE_RESUME_DRAFT)
  assert.equal(readiness.score, 100)
  const txt = buildAtsResumePlainText(SAMPLE_RESUME_DRAFT)
  assert.match(txt, /Alex Rivera/)
  const pdf = await buildAtsResumePdf(SAMPLE_RESUME_DRAFT)
  assert.equal(new TextDecoder().decode(pdf.slice(0, 5)), '%PDF-')
})

test('gif-clip-maker encodes valid animated GIF89a binary frames', () => {
  const w = 16
  const h = 16
  const mkFrame = (r: number) => {
    const rgba = new Uint8ClampedArray(w * h * 4)
    for (let i = 0; i < w * h; i++) {
      rgba[i * 4] = r
      rgba[i * 4 + 1] = 180
      rgba[i * 4 + 2] = 90
      rgba[i * 4 + 3] = 255
    }
    return { rgba }
  }
  const bytes = encodeGifFromRgbaFrames([mkFrame(20), mkFrame(220)], w, h, { delayCs: 10, maxColors: 16 })
  assert.equal(new TextDecoder().decode(bytes.slice(0, 6)), 'GIF89a')
  assert.equal(bytes[bytes.length - 1], 0x3b)
})

test('markdown-to-pdf parses GFM tables/code blocks and builds valid PDF + HTML', async () => {
  const md = '# Spec\n\n| Key | Value |\n|---|---|\n| a | 1 |\n\n```ts\nconst x = 1\n```'
  const blocks = parseMarkdownBlocks(md)
  assert.equal(blocks.length, 3)
  assert.equal(blocks[1].type, 'table')
  const pdf = await buildMarkdownPdf(md)
  assert.equal(new TextDecoder().decode(pdf.slice(0, 5)), '%PDF-')
  const html = buildStandaloneHtml(md)
  assert.match(html, /<table>/)
})

test('accessibility-auditor flags missing alt, unlabeled input, skipped headings, and generates EAA statement', () => {
  const report = auditAccessibilityHtml('<html><body><h1>Hi</h1><h3>Sub</h3><img src="x.png"><input type="text"><button></button></body></html>')
  assert.ok(report.issues.some((i) => i.ruleId === 'img-alt'))
  assert.ok(report.issues.some((i) => i.ruleId === 'label-missing'))
  assert.ok(report.issues.some((i) => i.ruleId === 'heading-order'))
  assert.ok(report.issues.some((i) => i.ruleId === 'button-name'))
  const stmt = generateAccessibilityStatement({
    organization: 'Acme EU',
    websiteUrl: 'https://acme.eu',
    contactEmail: 'a11y@acme.eu',
    standard: 'EAA (EN 301 549 / WCAG 2.2 AA)',
    conformance: 'Fully Conformant',
    dateIso: '2026-12-26',
  })
  assert.match(stmt.html, /Acme EU/)
})

test('wcag-palette-fixer auto-snaps failing foreground color to >= 4.5:1 via OKLCH', () => {
  assert.ok(wcagContrastRatio('#94a3b8', '#ffffff') < 4.5)
  const fixed = autoFixContrast('#94a3b8', '#ffffff', 4.5)
  assert.ok(wcagContrastRatio(fixed, '#ffffff') >= 4.5)
})

test('ios-privacy-manifest merges SDK plists without duplicate reason codes and catches invalid codes', () => {
  const xml1 = '<plist><dict><key>NSPrivacyAccessedAPITypes</key><array><dict><key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string><key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array></dict></array></dict></plist>'
  const xml2 = '<plist><dict><key>NSPrivacyAccessedAPITypes</key><array><dict><key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string><key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string><string>INVALID.9</string></array></dict></array></dict></plist>'
  const merged = mergeXcprivacyManifests([parseXcprivacyXml(xml1), parseXcprivacyXml(xml2)])
  assert.equal(merged.accessedApis[0].reasons.filter((r) => r === 'CA92.1').length, 1)
  const issues = validateXcprivacy(merged)
  assert.ok(issues.some((i) => i.message.includes('INVALID.9')))
  assert.match(serializeXcprivacyXml(merged), /NSPrivacyAccessedAPICategoryUserDefaults/)
})

test('deep-link-manifest normalizes SHA-256 and validates AASA Team ID prefix', () => {
  const norm = normalizeSha256Fingerprint('146de983c5730650d8eeb9952f34fc6416a08342e61dbeaaa88a0d96b0203c4f')
  assert.equal(norm.valid, true)
  assert.match(norm.formatted, /^14:6D:E9/)
  const issues = validateDeepLinks(
    [{ appId: 'BAD.com.app', paths: ['/app/*'], useModernComponents: true }],
    [{ packageName: 'com.app', sha256Fingerprints: ['short'] }],
  )
  assert.equal(issues.length, 2)
  assert.match(buildAasaJson([{ appId: 'AB12CD34EF.com.app', paths: ['/x/*'], useModernComponents: true }]), /components/)
  assert.match(buildAssetLinksJson([{ packageName: 'com.app', sha256Fingerprints: [norm.formatted] }]), /delegate_permission/)
})

test('gha-security-auditor detects unpinned tags, script injection, and pull_request_target checkouts', () => {
  const wf = `on:\n  pull_request_target:\njobs:\n  b:\n    steps:\n      - uses: actions/checkout@v4\n        with:\n          ref: \${{ github.event.pull_request.head.sha }}\n      - run: echo "\${{ github.event.issue.title }}"`
  const audit = auditGithubActionsWorkflow(wf)
  assert.ok(audit.findings.some((f) => f.rule === 'unpinned-action-sha'))
  assert.ok(audit.findings.some((f) => f.rule === 'pwn-request-checkout'))
  assert.ok(audit.findings.some((f) => f.rule === 'script-injection'))
  assert.match(buildShaResolverScript(audit.unpinnedActions), /gh api repos\/actions\/checkout/)
})

test('sow-proposal-builder totals milestones and emits valid watermark-free PDF', async () => {
  assert.equal(calculateSowTotal(SAMPLE_SOW_DRAFT), 8000)
  const md = buildSowMarkdown(SAMPLE_SOW_DRAFT)
  assert.match(md, /Explicit Out-of-Scope/)
  const pdf = await buildSowPdf(SAMPLE_SOW_DRAFT)
  assert.equal(new TextDecoder().decode(pdf.slice(0, 5)), '%PDF-')
})

test('freelance-hourly-rate accounts for utilization and exceeds naive 2080 rate', () => {
  const res = calculateTrueFreelanceRate(SAMPLE_RATE_INPUT)
  assert.ok(res.recommendedHourlyRate > res.minViableHourlyRate)
  assert.ok(res.minViableHourlyRate > res.naiveHourlyRate * 1.5)
  assert.equal(Math.round(res.dayRate8h), Math.round(res.recommendedHourlyRate * 8))
})

test('gst-vat-calculator computes mixed slabs, inclusive extraction, and TDS on base value only', () => {
  const res = calculateMixedSlabTaxes(
    [
      { id: '1', description: 'Consulting', qty: 1, unitPrice: 10000, taxRatePct: 18, isInclusive: false },
      { id: '2', description: 'Handbook', qty: 1, unitPrice: 1120, taxRatePct: 12, isInclusive: true },
    ],
    'gst_intrastate',
    10,
    'Rupees',
  )
  assert.equal(Math.round(res.taxableSubtotal), 11000)
  assert.equal(Math.round(res.cgstTotal), 960)
  assert.equal(Math.round(res.sgstTotal), 960)
  assert.equal(Math.round(res.grossInvoiceTotal), 12920)
  assert.equal(Math.round(res.tdsAmount), 1100)
  assert.equal(Math.round(res.netBankReceivable), 11820)
})

test('roas-rto-calculator computes RTO-adjusted platform ROAS and stress table', () => {
  const res = calculateRoasAndRto(SAMPLE_ROAS_INPUT)
  assert.ok(res.weightedDeliveryRatio < 0.85)
  assert.ok(res.platformBreakEvenRoas > res.deliveredBreakEvenMer)
  assert.equal(res.sensitivityRows.length, 5)
  assert.ok(res.sensitivityRows[4].platformBreakEvenRoas > res.sensitivityRows[0].platformBreakEvenRoas)
})

test('email-signature-builder emits table signature without watermarks and inlines style CSS', () => {
  const sig = buildSignatureHtml(SAMPLE_SIGNATURE_PROFILE)
  assert.match(sig, /<table/)
  assert.doesNotMatch(sig, /created with|powered by/i)
  const inlined = inlineEmailCss('<style>.btn{color:#fff;}</style><a class="btn" href="#">Go</a>')
  assert.equal(inlined.rulesInlined, 1)
  assert.match(inlined.html, /style="color:#fff;"/)
})

test('static-qr-studio and email-signature-builder sanitize untrusted color and URL inputs', () => {
  const matrix = encodeQrMatrix('https://cleandevtools.com', 'L')
  const svg = renderQrSvg(matrix, {
    fgColor: '#000" onload="alert(1)',
    bgColor: 'javascript:alert(1)',
  })
  assert.doesNotMatch(svg, /onload|javascript:/)
  assert.match(svg, /fill="#0f172a"/)

  const xssSig = buildSignatureHtml({
    ...SAMPLE_SIGNATURE_PROFILE,
    avatarUrl: 'javascript:alert(1)',
    ctaUrl: 'javascript:alert(2)',
  })
  assert.doesNotMatch(xssSig, /javascript:/)
  assert.doesNotMatch(xssSig, /<img /)
})

test('dpdp-ready banner & DSR generators escape script breakouts and include withdraw + Consent Mode v2', () => {
  const snippet = buildBannerSnippet({
    brand: '</script><script>alert(1)</script>',
    policy: 'javascript:alert(1)',
    defaultLang: 'en',
    position: 'bottom-right',
    accent: '#4f46e5;background:url(x)',
    switcher: true,
    purposes: 'analytics',
    saveLog: true,
  })
  assert.doesNotMatch(snippet, /"brand":"<\/script>/)
  assert.match(snippet, /dpdp-manage-btn/)
  assert.match(snippet, /gtag\('consent','update'/)
  assert.match(snippet, /"policy":"\/privacy-policy"/)

  const dsr = buildDsrHtmlFile({
    brand: 'Acme & Co </script>',
    mode: 'mailto',
    target: 'privacy+dpdp@example.in',
    sla: 'Within 48 hours',
  })
  assert.match(dsr, /"privacy\+dpdp@example\.in"/)
  assert.doesNotMatch(dsr, /"Acme & Co <\/script>"/)

  const webhookDsr = buildDsrHtmlFile({
    brand: 'Acme',
    mode: 'webhook',
    target: 'https://api.example.com/dsr?a=1&b=2',
    sla: '48h',
  })
  assert.match(webhookDsr, /fetch\("https:\/\/api\.example\.com\/dsr\?a=1&b=2"/)
})

test('dpdp-ready provides 10 Indian languages and pii-shield detects E.164 phone, US SSN, and IBAN', () => {
  assert.equal(Object.keys(LANG_PACK).length, 10)
  assert.ok(LANG_PACK.te && LANG_PACK.kn && LANG_PACK.ml && LANG_PACK.gu && LANG_PACK.pa)

  const res = scrubComplianceText(
    'UK: +44 20 7946 0958 | SSN: 123-45-6789 | IBAN: DE89 3704 0044 0532 0130 00 | InvalidIBAN: DE00 3704 0044 0532 0130 00',
    {
      enabled: { ...DEFAULT_ENABLED_DETECTORS, intl_phone: true, us_ssn: true, iban: true },
      style: 'mask',
      customTerms: '',
    },
  )
  assert.equal(res.counts['Intl Phone (E.164)'], 1)
  assert.equal(res.counts['US SSN'], 1)
  assert.equal(res.counts['IBAN'], 1)
  assert.match(res.sanitized, /DE00 3704 0044 0532 0130 00/)
})

test('gst-rcm-self-invoice builds valid Schema v1.2 RCMDOM/RCMIMP JSON and catches state/tax errors', () => {
  const domPayload = buildRcmSelfInvoicePayload(getSampleRcmInput('RCMDOM'))
  const domRes = validateRcmSchemaV12(JSON.stringify(domPayload))
  assert.equal(domRes.validSyntax, true)
  assert.equal(domRes.issues.filter((i) => i.severity === 'error').length, 0)
  assert.equal(domRes.summary.version, '1.2')
  assert.equal(domRes.summary.sellerGstin, 'URP')

  const impPayload = buildRcmSelfInvoicePayload(getSampleRcmInput('RCMIMP'))
  const impRes = validateRcmSchemaV12(JSON.stringify(impPayload))
  assert.equal(impRes.issues.filter((i) => i.severity === 'error').length, 0)
  assert.equal(impRes.summary.supTyp, 'RCMIMP')

  const broken = JSON.stringify({
    Version: '1.1',
    TranDtls: { SupTyp: 'RCMIMP', RegRev: 'N' },
    SellerDtls: { Gstin: '27ABCDE1234F1Z5', Stcd: '27' },
    BuyerDtls: { Gstin: '27ABCDE1234F1Z5', Stcd: '29', Pos: '27' },
    ItemList: [{ IsSrvc: 'N', CgstAmt: 90, SgstAmt: 90, IgstAmt: 0 }],
  })
  const badRes = validateRcmSchemaV12(broken)
  assert.ok(badRes.issues.some((i) => i.field === 'Version'))
  assert.ok(badRes.issues.some((i) => i.field === 'SellerDtls.Gstin'))
  assert.ok(badRes.issues.some((i) => i.field === 'BuyerDtls.Stcd'))
})

test('gst-irp-debugger catches IRP 2211, 2195, 2265, 2240, 2172, and 2228 triggers locally', () => {
  const diag = diagnoseIrpJson(SAMPLE_BROKEN_IRP_JSON)
  assert.equal(diag.parsedOk, true)
  const codes = new Set(diag.findings.map((f) => f.code))
  for (const expected of ['2211', '2195', '2265', '2240', '2172', '2228']) {
    assert.ok(codes.has(expected), `Expected IRP code ${expected}`)
  }
})

test('eway-bill-checker classifies 14-digit EWB, legacy 12-digit EWB, 11-digit cEWB & Excel E+13 damage', () => {
  const audit = auditEwayBillBatch(SAMPLE_EWB_BATCH)
  assert.equal(audit.counts.ewb14, 2)
  assert.equal(audit.counts.ewb12, 1)
  assert.equal(audit.counts.cewb11, 1)
  assert.equal(audit.counts.cewb10, 1)
  assert.equal(audit.counts.excelDamaged, 1)
  assert.equal(audit.counts.invalid, 1)
  const csv = exportSafeEwbCsv(audit.rows)
  assert.match(csv, /=""14100987654321""/)
})

test('monetization and analytics flags stay strictly dormant by default and activate cleanly via config', () => {
  assert.deepEqual(MONETIZATION_FLAGS, {
    adsEnabled: false,
    analyticsEnabled: false,
    supportBannerEnabled: false,
    affiliateCtasEnabled: false,
    digitalPacksEnabled: false,
  })
  assert.equal(Object.keys(PARTNER_RECOMMENDATIONS).length, 5)

  const defaultState = resolveMonetizationState({ category: 'Finance', toolId: 'dpdp-ready' })
  assert.equal(defaultState.showAds, false)
  assert.equal(defaultState.analyticsActive, false)
  assert.equal(defaultState.showSupport, false)
  assert.equal(defaultState.showPartner, false)
  assert.equal(defaultState.showPack, false)

  const activeState = resolveMonetizationState({
    category: 'Finance',
    toolId: 'dpdp-ready',
    flags: {
      adsEnabled: true,
      analyticsEnabled: true,
      supportBannerEnabled: true,
      affiliateCtasEnabled: true,
      digitalPacksEnabled: true,
    },
    adsenseClientId: 'ca-pub-test',
    gaId: 'G-TEST',
    supportUrl: 'https://buymeacoffee.com/test',
    partners: {
      Finance: { title: 'Test', description: 'Desc', cta: 'Go', url: 'https://example.com/partner' },
    },
    packs: {
      'dpdp-ready': {
        title: 'DPDP Pack',
        subtitle: 'Workbook',
        badge: 'Pro',
        cta: 'Get',
        url: 'https://gumroad.com/l/test',
        priceLabel: '$9',
      },
    },
  })
  assert.equal(activeState.showAds, true)
  assert.equal(activeState.analyticsActive, true)
  assert.equal(activeState.showSupport, true)
  assert.equal(activeState.showPartner, true)
  assert.equal(activeState.showPack, true)
})

test('spf-dmarc-builder counts lookups, catches >10 PermError & ptr, and validates DMARC', () => {
  const spf = buildSpfRecord({
    selectedProviderIds: ['google', 'm365', 'mailchimp', 'ses', 'postmark', 'sendgrid'],
    customIncludes: ['extra.example.com'],
    ipv4s: [],
    ipv6s: [],
    allowMx: true,
    allowA: true,
    allQualifier: '~all',
  })
  const audit = auditSpfRecord(spf)
  assert.ok(audit.totalEstimatedLookups > 10)
  assert.ok(audit.findings.some((f) => f.severity === 'error'))
  const dmarc = buildDmarcRecord({
    policy: 'reject',
    subdomainPolicy: 'reject',
    pct: 100,
    ruaEmails: ['dmarc@example.com'],
    rufEmails: [],
    adkim: 's',
    aspf: 's',
  })
  assert.equal(auditDmarcRecord(dmarc).length, 0)
})

test('schema-jsonld-builder composes linked @graph and flags missing Product offers', () => {
  const graph = buildJsonLdGraph({
    siteUrl: 'https://example.com',
    orgName: 'Example Corp',
    primaryType: 'SoftwareApplication',
    headlineOrName: 'Clean Tool',
    description: 'Runs offline.',
    pageUrl: 'https://example.com/tool',
    price: '0',
    currency: 'USD',
  })
  const okReport = auditJsonLd(graph)
  assert.equal(okReport.validJson, true)
  assert.equal(okReport.usesGraph, true)
  assert.equal(okReport.findings.filter((f) => f.severity === 'error').length, 0)
  const badReport = auditJsonLd('{"@context":"https://schema.org","@type":"Product","name":"X"}')
  assert.ok(badReport.findings.some((f) => f.message.includes('offers')))
})

test('tailwind-oklch-generator produces 11 monotonic shades and Bento Tailwind code', () => {
  const steps = generateOklchScale('#10b981')
  assert.equal(steps.length, 11)
  assert.ok(steps[0].l > steps[10].l)
  const css = formatTailwindV4Theme('brand', steps)
  assert.match(css, /@theme \{/)
  assert.match(css, /--color-brand-500: oklch\(/)
  const bento = buildBentoGridExports([{ id: '1', label: 'Hero', colSpan: 2, rowSpan: 2 }], 4, 16)
  assert.match(bento.tailwindHtml, /md:col-span-2 md:row-span-2/)
})

test('svg-sprite-bundler namespaces colliding internal IDs across symbols', () => {
  const bundle = compileSvgSpriteBundle([
    { id: 'one', useCurrentColor: false, rawSvg: '<svg viewBox="0 0 24 24"><defs><linearGradient id="g"/></defs><rect fill="url(#g)"/></svg>' },
    { id: 'two', useCurrentColor: true, rawSvg: '<svg viewBox="0 0 24 24"><defs><clipPath id="g"/></defs><path clip-path="url(#g)" fill="#000"/></svg>' },
  ])
  assert.equal(bundle.rewrittenIdCount, 2)
  assert.match(bundle.spriteSvg, /id="icon-one__g"/)
  assert.match(bundle.spriteSvg, /id="icon-two__g"/)
  assert.match(bundle.spriteSvg, /fill="currentColor"/)
  assert.match(bundle.dtsTypes, /'icon-one'/)
})

test('bibtex-citation-studio round-trips BibTeX/RIS, lints unescaped LaTeX, and formats IEEE', () => {
  const parsed = parseBibtex(SAMPLE_BIBTEX)
  assert.equal(parsed.length, 2)
  const lint = lintBibEntries(parsed)
  assert.ok(lint.some((l) => l.message.includes('Unescaped LaTeX')))
  const escaped = serializeBibtex(parsed, true)
  assert.match(escaped, /\\& QA/)
  const ris = serializeRis(parsed)
  assert.equal(parseRis(ris).length, 2)
  assert.match(formatBibliography(parsed, 'ieee'), /\[1\]/)
})

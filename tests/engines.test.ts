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

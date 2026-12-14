import { useMemo, useState } from 'react'
import { DatabaseZap, Download, FileCode2, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { Switch } from '../components/Switch'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/sql-to-typescript/content'
import { parseCreateTables, sqlToCode, type SqlOutputTarget } from '../features/sql-to-typescript/sqlTypes'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const SAMPLE_SQL = `CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  full_name TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  order_id UUID PRIMARY KEY,
  user_id BIGINT NOT NULL,
  total_cents INT NOT NULL,
  shipped_at TIMESTAMP
);`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'SQL CREATE TABLE to TypeScript, Zod & Prisma Converter',
  description:
    'Convert PostgreSQL, MySQL, and SQLite CREATE TABLE DDL statements into TypeScript interfaces, Zod schemas, or Prisma models.',
  features: [
    'Supports PostgreSQL, MySQL, and SQLite DDL syntax',
    'Generates TypeScript interfaces, Zod schemas, and Prisma models',
    'Detects NOT NULL, PRIMARY KEY, and multi-table dumps',
    'camelCase conversion and @map annotations for Prisma',
  ],
})

export function SqlToTypescript() {
  const toast = useToast()
  usePageMeta(PAGE_META.sqlToTypescript)

  const [sql, setSql] = usePersistedState('cdt-sql-to-ts-input', SAMPLE_SQL)
  const [target, setTarget] = useState<SqlOutputTarget>('typescript')
  const [camelCase, setCamelCase] = useState(true)
  const [dateAsDateObject, setDateAsDateObject] = useState(false)
  const [exportTypes, setExportTypes] = useState(true)
  const [readonlyFields, setReadonlyFields] = useState(false)

  const tables = useMemo(() => parseCreateTables(sql), [sql])
  const output = useMemo(
    () => sqlToCode(sql, { target, camelCase, dateAsDateObject, exportTypes, readonlyFields }),
    [sql, target, camelCase, dateAsDateObject, exportTypes, readonlyFields],
  )

  const totalCols = tables.reduce((sum, t) => sum + t.columns.length, 0)

  function downloadFile() {
    if (!output) return
    const filename = target === 'prisma' ? 'schema.prisma' : target === 'zod' ? 'schema.ts' : 'models.d.ts'
    triggerDownload(output, filename, 'text/plain;charset=utf-8')
    toast(`Downloaded ${filename}`)
  }

  const stats = [
    { label: 'Tables Found', value: String(tables.length), icon: DatabaseZap, tone: (tables.length > 0 ? 'ok' : 'warn') as 'ok' | 'warn' },
    { label: 'Columns Mapped', value: String(totalCols), icon: FileCode2 },
    { label: 'Target', value: target === 'typescript' ? 'TypeScript' : target === 'zod' ? 'Zod' : 'Prisma', icon: Lock },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="sql-to-ts-app-schema" data={APP_SCHEMA} />
      <JsonLd id="sql-to-ts-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'SQL to TypeScript' }]} />

      <ToolHeader
        title="SQL CREATE TABLE"
        highlight="to TypeScript, Zod & Prisma"
        description="Paste PostgreSQL, MySQL, or SQLite CREATE TABLE statements to generate strongly-typed TypeScript interfaces, Zod schemas, or Prisma models."
        badges={[
          { icon: ShieldCheck, label: 'Multi-table DDL' },
          { icon: Lock, label: 'Runs in-browser' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip items={stats} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="SQL DDL Input"
            icon={DatabaseZap}
            subtitle={`${tables.length} table(s)`}
            action={
              <button
                type="button"
                onClick={() => setSql(SAMPLE_SQL)}
                className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400"
              >
                Reset sample
              </button>
            }
          >
            <div className="space-y-4">
              <textarea
                value={sql}
                onChange={(e) => setSql(e.target.value)}
                placeholder="CREATE TABLE users (id SERIAL PRIMARY KEY, ...);"
                rows={15}
                spellCheck={false}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                <Switch checked={camelCase} onChange={setCamelCase} label="camelCase fields" />
                {target !== 'prisma' && (
                  <>
                    <Switch checked={dateAsDateObject} onChange={setDateAsDateObject} label="Date object" />
                    <Switch checked={exportTypes} onChange={setExportTypes} label="Export" />
                  </>
                )}
                {target === 'typescript' && (
                  <Switch checked={readonlyFields} onChange={setReadonlyFields} label="Readonly" />
                )}
              </div>
            </div>
          </Panel>

          <Panel
            title="Generated Schema"
            icon={FileCode2}
            action={
              <div role="group" aria-label="Target format" className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
                {(['typescript', 'zod', 'prisma'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTarget(t)}
                    aria-pressed={target === t}
                    className={cn(
                      'rounded-md px-2.5 py-0.5 text-[11px] font-medium capitalize transition',
                      target === t
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-4">
              <textarea
                readOnly
                value={output}
                placeholder="Paste valid CREATE TABLE statements on the left..."
                rows={15}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />

              {output && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <CopyButton value={output} label="Copy Schema" variant="solid" />
                  <button
                    type="button"
                    onClick={downloadFile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Download className="size-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <ToolGuide
        howToTitle="How to convert SQL DDL to TypeScript, Zod & Prisma"
        howToIntro="Map PostgreSQL, MySQL, and SQLite CREATE TABLE definitions into type-safe models without uploading your database schema."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Dialect support, nullability rules, multi-table dumps, and Prisma @map annotations."
        faqs={FAQ_ITEMS}
        toolId="sql-to-typescript"
        category="Dev"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Download, GitCompareArrows, Lock, ShieldCheck, Table2 } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { useToast } from '../components/Toast'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/csv-diff-merge/content'
import { diffCsvByKey, joinCsvByKey, parseCsvText, serializeCsv } from '../features/csv-diff-merge/csvOps'
import { triggerDownload } from '../lib/download'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'
import { usePersistedState } from '../lib/usePersistedState'
import { cn } from '../lib/cn'

const SAMPLE_LEFT = `id,name,plan,mrr
101,Alice,Starter,29
102,Bob,Pro,99
103,Charlie,Starter,29`

const SAMPLE_RIGHT = `id,name,plan,mrr
103,Charlie,Starter,29
101,Alice,Pro,99
104,Diana,Enterprise,299`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'CSV Key-Based Diff & VLOOKUP Merge Tool',
  description:
    'Compare two CSV spreadsheets by ID/email key to spot added, deleted, and modified cells — or run a VLOOKUP Left/Inner Join locally.',
  features: [
    'Key-based CSV diff immune to row reordering',
    'Cell-level before/after change inspection',
    'VLOOKUP-style Left Join and Inner Join CSV export',
    '100% client-side with zero spreadsheet uploads',
  ],
})

export function CsvDiffMerge() {
  const toast = useToast()
  usePageMeta(PAGE_META.csvDiffMerge)

  const [mode, setMode] = useState<'diff' | 'join'>('diff')
  const [joinType, setJoinType] = useState<'left' | 'inner'>('left')
  const [leftRaw, setLeftRaw] = usePersistedState('cdt-csv-diff-left', SAMPLE_LEFT)
  const [rightRaw, setRightRaw] = usePersistedState('cdt-csv-diff-right', SAMPLE_RIGHT)
  const [selectedKey, setSelectedKey] = useState('id')

  const left = useMemo(() => parseCsvText(leftRaw), [leftRaw])
  const right = useMemo(() => parseCsvText(rightRaw), [rightRaw])
  const sharedHeaders = useMemo(
    () => left.headers.filter((h) => right.headers.includes(h)),
    [left.headers, right.headers],
  )
  const activeKey = sharedHeaders.includes(selectedKey) ? selectedKey : (sharedHeaders[0] ?? left.headers[0] ?? '')

  const diff = useMemo(
    () => (activeKey ? diffCsvByKey(left, right, activeKey) : null),
    [left, right, activeKey],
  )
  const joined = useMemo(
    () => (activeKey ? joinCsvByKey(left, right, activeKey, joinType) : { headers: [], rows: [] }),
    [left, right, activeKey, joinType],
  )
  const joinedCsv = useMemo(() => serializeCsv(joined.headers, joined.rows), [joined])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="csv-diff-app-schema" data={APP_SCHEMA} />
      <JsonLd id="csv-diff-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'CSV Diff & VLOOKUP Merge' }]} />

      <ToolHeader
        title="CSV Smart Diff &"
        highlight="VLOOKUP Joiner"
        description="Compare two CSV spreadsheets by primary key (even when rows are reordered) or merge them with a VLOOKUP Left/Inner Join — 100% in-browser."
        badges={[
          { icon: ShieldCheck, label: 'Handles reordered rows' },
          { icon: Lock, label: 'Zero sheet upload' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StatStrip
          items={
            mode === 'diff' && diff
              ? [
                  { label: 'Added', value: String(diff.added), icon: GitCompareArrows, tone: 'ok' },
                  { label: 'Modified', value: String(diff.modified), icon: Table2 },
                  { label: 'Removed', value: String(diff.removed), icon: GitCompareArrows, tone: diff.removed > 0 ? 'warn' : 'default' },
                ]
              : [
                  { label: 'Left Rows', value: String(left.rows.length), icon: Table2 },
                  { label: 'Joined Rows', value: String(joined.rows.length), icon: GitCompareArrows, tone: 'ok' },
                  { label: 'Columns', value: String(joined.headers.length), icon: Table2 },
                ]
          }
        />

        <Panel
          title="Configuration"
          icon={GitCompareArrows}
          action={
            <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setMode('diff')}
                className={cn(
                  'rounded-md px-3 py-1 text-[11px] font-medium transition',
                  mode === 'diff' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400',
                )}
              >
                Smart Diff
              </button>
              <button
                type="button"
                onClick={() => setMode('join')}
                className={cn(
                  'rounded-md px-3 py-1 text-[11px] font-medium transition',
                  mode === 'join' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400',
                )}
              >
                VLOOKUP Merge
              </button>
            </div>
          }
        >
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label htmlFor="csv-key-col" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                Matching Key Column
              </label>
              <select
                id="csv-key-col"
                value={activeKey}
                onChange={(e) => setSelectedKey(e.target.value)}
                className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {(sharedHeaders.length > 0 ? sharedHeaders : left.headers).map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            {mode === 'join' && (
              <div>
                <label htmlFor="csv-join-type" className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  Join Type
                </label>
                <select
                  id="csv-join-type"
                  value={joinType}
                  onChange={(e) => setJoinType(e.target.value as 'left' | 'inner')}
                  className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="left">Left Join (Keep all Left rows)</option>
                  <option value="inner">Inner Join (Only matching keys)</option>
                </select>
              </div>
            )}
          </div>
        </Panel>

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Left CSV (Base)" icon={Table2} subtitle={`${left.rows.length} rows`}>
            <textarea
              value={leftRaw}
              onChange={(e) => setLeftRaw(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>
          <Panel title="Right CSV (Updated / Lookup)" icon={Table2} subtitle={`${right.rows.length} rows`}>
            <textarea
              value={rightRaw}
              onChange={(e) => setRightRaw(e.target.value)}
              rows={9}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>
        </div>

        {mode === 'diff' && diff ? (
          <Panel title="Diff Results" icon={GitCompareArrows} subtitle={`${diff.items.length} changed · ${diff.unchanged} unchanged`}>
            {diff.items.length === 0 ? (
              <p className="text-xs text-slate-500">No differences found for key "{activeKey}".</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {diff.items.slice(0, 100).map((item) => (
                  <div key={`${item.status}-${item.key}`} className="py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.5 text-[10px] font-bold uppercase',
                          item.status === 'added'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : item.status === 'removed'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
                        )}
                      >
                        {item.status}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {activeKey}: {item.key}
                      </span>
                    </div>
                    {item.changes.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-2 pl-2">
                        {item.changes.map((c) => (
                          <span key={c.column} className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-900">
                            {c.column}: <span className="text-rose-600 line-through">{c.before || '∅'}</span> → <span className="text-emerald-600">{c.after || '∅'}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        ) : (
          <Panel
            title="Merged CSV Output"
            icon={Table2}
            action={
              joinedCsv ? (
                <div className="flex items-center gap-2">
                  <CopyButton value={joinedCsv} label="Copy CSV" variant="solid" />
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(joinedCsv, 'merged.csv', 'text/csv;charset=utf-8')
                      toast('Downloaded merged.csv')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="size-3.5" />
                    Download .csv
                  </button>
                </div>
              ) : null
            }
          >
            <textarea
              readOnly
              value={joinedCsv}
              rows={10}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/60"
            />
          </Panel>
        )}
      </div>

      <ToolGuide
        howToTitle="How to diff or VLOOKUP-merge CSV files"
        howToIntro="Compare spreadsheets by ID or email without uploading customer or payroll records."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Why key-based diff beats plain text diff, and Left vs Inner joins."
        faqs={FAQ_ITEMS}
        toolId="csv-diff-merge"
        category="Data"
      />
    </div>
  )
}

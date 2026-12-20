import { useMemo, useState } from 'react'
import { CheckCircle2, FileSearch, Lock, Sparkles, Upload, XCircle } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { analyzeAtsMatch } from '../features/ats-resume-matcher/ats'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/ats-resume-matcher/content'
import { clusterRowsFromItems, extractTextItemsFromPdfBytes } from '../features/pdf-table-to-csv/tableExtractor'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const SAMPLE_RESUME = `Alex Rivera — Senior Frontend Engineer
- Built React 19 and TypeScript web applications serving 2M+ monthly users.
- Optimized Core Web Vitals, Vite bundling, and Cloudflare edge caching.
- Collaborated with product and backend teams on REST APIs and accessibility.`

const SAMPLE_JD = `We are hiring a Senior Frontend Engineer to build fast React and TypeScript applications.
Requirements:
- Strong expertise in React, TypeScript, Tailwind CSS, and Vite.
- Experience with Core Web Vitals, GraphQL or REST APIs, and automated testing (Playwright or Jest).
- Familiarity with Cloudflare Workers, CI/CD pipelines, and accessibility (WCAG).`

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'ATS Resume Keyword & Job-Match Analyzer',
  description:
    'Compare your resume against any job description locally in your browser. See exact keyword frequency gaps and missing terms with zero sign-up.',
  features: [
    'Extracts top domain keywords and exact frequencies from job postings',
    'Shows missing skills and live ATS match score as you edit',
    'Custom ignore-word list for full user control',
  ],
})

export function AtsResumeMatcher() {
  usePageMeta(PAGE_META.atsResumeMatcher)

  const [resume, setResume] = useState('')
  const [jd, setJd] = useState('')
  const [ignoreInput, setIgnoreInput] = useState('')
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return
    setUploadError(null)
    try {
      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        const items = await extractTextItemsFromPdfBytes(new Uint8Array(await file.arrayBuffer()))
        const table = clusterRowsFromItems(items, 4, 8)
        const text = table.rows.map((r) => r.filter(Boolean).join(' ').trim()).filter(Boolean).join('\n')
        if (!text) {
          setUploadError('No embedded text found in this PDF (image-only scans cannot be read without OCR).')
          return
        }
        setResume(text)
      } else {
        setResume(await file.text())
      }
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Could not read resume file')
    }
  }

  const hasBothInputs = resume.trim().length > 0 && jd.trim().length > 0
  const analysis = useMemo(
    () => (hasBothInputs ? analyzeAtsMatch(resume, jd, ignoreInput.split(','), 30) : null),
    [hasBothInputs, resume, jd, ignoreInput],
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="ats-matcher-app-schema" data={APP_SCHEMA} />
      <JsonLd id="ats-matcher-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'ATS Resume Keyword Matcher' }]} />

      <ToolHeader
        title="ATS Resume"
        highlight="Keyword & Gap Analyzer"
        description="Compare your resume against any job description with full control—see exact missing skills, keyword frequency counts, and live match updates without generic AI rewrites."
        badges={[
          { icon: FileSearch, label: 'Exact keyword gaps' },
          { icon: Lock, label: 'Zero account wall' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepRoadmap
            steps={[
              { label: 'Add Resume & Job Description', done: hasBothInputs, active: !hasBothInputs },
              { label: 'Review Keyword Gaps', active: hasBothInputs, done: Boolean(analysis && analysis.matchPct >= 70) },
              { label: 'Tailor & Copy Missing Terms', active: Boolean(analysis && analysis.missingTerms.length > 0) },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setResume(SAMPLE_RESUME)
                setJd(SAMPLE_JD)
                setIgnoreInput('hiring, applications')
                setUploadError(null)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Load Sample
            </button>
            {(resume || jd) && (
              <button
                type="button"
                onClick={() => {
                  setResume('')
                  setJd('')
                  setIgnoreInput('')
                  setUploadError(null)
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
        {uploadError && <p className="text-xs text-rose-600 dark:text-rose-400">{uploadError}</p>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="1. Your Resume Text (Edit Live)"
            subtitle="Paste text or upload a .pdf / .txt / .md resume"
            action={
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Upload PDF/TXT
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  className="hidden"
                  onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                />
              </label>
            }
          >
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              rows={12}
              placeholder="Paste your resume text here or upload your PDF resume above..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
            />
          </Panel>

          <Panel title="2. Target Job Description" subtitle="Paste the full job posting">
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={12}
              placeholder="Paste the job description you are applying for..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
            />
          </Panel>
        </div>

        {analysis && (
          <>
            <StatStrip
              items={[
                {
                  label: 'ATS Keyword Match',
                  value: `${analysis.matchPct}% (${analysis.matchedCount}/${analysis.totalTargetTerms})`,
                  icon: Sparkles,
                  tone: analysis.matchPct >= 70 ? 'ok' : 'warn',
                },
                {
                  label: 'Missing Terms',
                  value: String(analysis.missingTerms.length),
                  icon: XCircle,
                  tone: analysis.missingTerms.length === 0 ? 'ok' : 'warn',
                },
                { label: 'Resume Words / Bullets', value: `${analysis.wordCount} / ${analysis.bulletCount}`, icon: FileSearch },
              ]}
            />

            <Panel
              title="3. Keyword Breakdown & Custom Ignore List"
              subtitle="Green = present in resume · Red = missing from resume"
              action={<CopyButton value={analysis.missingTerms.join(', ')} label="Copy Missing Keywords" />}
            >
              <div className="space-y-4">
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
                    Ignore Noise Words (comma-separated)
                  </span>
                  <input
                    type="text"
                    value={ignoreInput}
                    onChange={(e) => setIgnoreInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {analysis.keywords.map((kw) => (
                    <div
                      key={kw.term}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                        kw.matched
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                          : 'border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
                        {kw.matched ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-600" />
                        )}
                        {kw.term}
                      </span>
                      <span className="font-mono text-[11px] opacity-80">
                        JD:{kw.jdCount} · You:{kw.resumeCount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          </>
        )}
      </div>

      <ToolGuide
        toolId="ats-resume-matcher"
        category="Text"
        howToTitle="How to tailor your resume with exact ATS keywords"
        howToIntro="Spot missing job requirements and refine your bullets with zero generic AI fluff."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqIntro="Common questions about ATS keyword matching and frequency scoring."
        faqs={FAQ_ITEMS}
      />
    </div>
  )
}

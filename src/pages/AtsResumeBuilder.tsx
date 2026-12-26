import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/ats-resume-builder/content'
import {
  DEFAULT_LAYOUT_OPTIONS,
  EMPTY_RESUME_DRAFT,
  SAMPLE_RESUME_DRAFT,
  buildAtsResumePdf,
  buildAtsResumePlainText,
  checkResumeAtsReadiness,
  type ResumeDraft,
  type ResumeLayoutOptions,
} from '../features/ats-resume-builder/resumePdf'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

const DRAFT_KEY = 'cdt-ats-resume-draft-v1'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'ATS Clean Resume PDF Builder',
  description:
    'Create ATS-safe single-column vector resume PDFs in your browser with selectable text, custom section order, JSON backups, and zero watermarks.',
  features: [
    'Selectable-text single-column PDF export via pdf-lib',
    'Live ATS parseability checklist and section reordering',
    'Zero export paywalls, zero watermarks, instant handoff to ATS Keyword Scanner',
  ],
})

export function AtsResumeBuilder() {
  usePageMeta(PAGE_META.atsResumeBuilder)

  const [draft, setDraft] = useState<ResumeDraft>(EMPTY_RESUME_DRAFT)
  const [layout, setLayout] = useState<ResumeLayoutOptions>(DEFAULT_LAYOUT_OPTIONS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ResumeDraft>
        if (parsed && typeof parsed === 'object') {
          setDraft({ ...EMPTY_RESUME_DRAFT, ...parsed })
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    } catch {
      // ignore storage errors
    }
  }, [draft, hydrated])

  const plainText = useMemo(() => buildAtsResumePlainText(draft), [draft])
  const hasContent = plainText.trim().length > 0
  const readiness = useMemo(() => checkResumeAtsReadiness(draft), [draft])

  const moveSection = (index: number, dir: -1 | 1) => {
    const next = [...layout.sectionOrder]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setLayout((prev) => ({ ...prev, sectionOrder: next }))
  }

  const handleDownloadPdf = async () => {
    setBusy(true)
    setError(null)
    try {
      const bytes = await buildAtsResumePdf(draft, layout)
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const slug = (draft.fullName.trim() || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      a.download = `${slug}-ats-resume.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate PDF')
    } finally {
      setBusy(false)
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'resume-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportJson = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    try {
      const parsed = JSON.parse(await file.text()) as Partial<ResumeDraft>
      setDraft({ ...EMPTY_RESUME_DRAFT, ...parsed })
    } catch {
      setError('Invalid resume JSON backup file.')
    }
  }

  const handleClear = () => {
    setDraft(EMPTY_RESUME_DRAFT)
    setError(null)
    try {
      window.localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="ats-builder-app-schema" data={APP_SCHEMA} />
      <JsonLd id="ats-builder-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'ATS Resume PDF Builder' }]} />

      <ToolHeader
        title="ATS Clean"
        highlight="Resume PDF Builder"
        description="Build and download selectable-text single-column vector resume PDFs locally with zero paywalls or watermarks — then audit your text directly inside our ATS Keyword Scanner."
        badges={[
          { icon: FileText, label: 'Vector selectable PDF' },
          { icon: Lock, label: 'No export paywall' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Enter resume details', active: !hasContent, done: hasContent },
            { label: '2. Order sections & verify ATS', active: hasContent, done: readiness.score >= 75 },
            { label: '3. Export clean PDF', active: hasContent, done: false },
          ]}
        />

        <Panel
          title="Step 1 · Contact, Summary, Experience & Skills"
          icon={FileText}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDraft(SAMPLE_RESUME_DRAFT)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample
              </button>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5" />
                Import JSON
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportJson(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
              {hasContent ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          {error ? (
            <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          ) : null}

          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                value={draft.fullName}
                onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))}
                placeholder="Full Name (e.g. Alex Rivera)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.headline}
                onChange={(e) => setDraft((d) => ({ ...d, headline: e.target.value }))}
                placeholder="Target Role / Headline"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.email}
                onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                placeholder="Email"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                placeholder="Phone"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.location}
                onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                placeholder="City / Country (or Remote)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={draft.links}
                onChange={(e) => setDraft((d) => ({ ...d, links: e.target.value }))}
                placeholder="GitHub / LinkedIn / Portfolio"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Professional Summary
                </span>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                  placeholder="2–3 concise sentences highlighting years of experience and measurable domain impact..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Grouped Technical / Core Skills (1 group per line)
                </span>
                <textarea
                  rows={3}
                  value={draft.skills}
                  onChange={(e) => setDraft((d) => ({ ...d, skills: e.target.value }))}
                  placeholder="Languages: TypeScript, Python, SQL&#10;Frameworks: React, Node.js, Tailwind"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Work Experience ({draft.experience.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      experience: [
                        ...d.experience,
                        {
                          id: `exp-${Date.now()}`,
                          role: '',
                          company: '',
                          location: '',
                          dates: '',
                          bullets: [''],
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Role
                </button>
              </div>
              <div className="space-y-3">
                {draft.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="grid gap-2 sm:grid-cols-4">
                      <input
                        value={exp.role}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            experience: d.experience.map((item, i) =>
                              i === idx ? { ...item, role: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="Role Title"
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        value={exp.company}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            experience: d.experience.map((item, i) =>
                              i === idx ? { ...item, company: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="Company"
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        value={exp.dates}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            experience: d.experience.map((item, i) =>
                              i === idx ? { ...item, dates: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="Dates (e.g. 2023–Present)"
                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <div className="flex gap-2">
                        <input
                          value={exp.location}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              experience: d.experience.map((item, i) =>
                                i === idx ? { ...item, location: e.target.value } : item,
                              ),
                            }))
                          }
                          placeholder="Location"
                          className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          aria-label="Remove role"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              experience: d.experience.filter((_, i) => i !== idx),
                            }))
                          }
                          className="rounded border border-slate-200 px-2 text-slate-400 hover:text-rose-600 dark:border-slate-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={exp.bullets.join('\n')}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          experience: d.experience.map((item, i) =>
                            i === idx ? { ...item, bullets: e.target.value.split('\n') } : item,
                          ),
                        }))
                      }
                      placeholder="One achievement bullet per line (start with an action verb + metric)..."
                      className="mt-2 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Projects ({draft.projects.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        projects: [
                          ...d.projects,
                          { id: `proj-${Date.now()}`, name: '', tech: '', link: '', bullets: [''] },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Project
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="flex gap-2">
                        <input
                          value={proj.name}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              projects: d.projects.map((p, i) =>
                                i === idx ? { ...p, name: e.target.value } : p,
                              ),
                            }))
                          }
                          placeholder="Project Name"
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={proj.tech}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              projects: d.projects.map((p, i) =>
                                i === idx ? { ...p, tech: e.target.value } : p,
                              ),
                            }))
                          }
                          placeholder="Tech Stack"
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          aria-label="Remove project"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              projects: d.projects.filter((_, i) => i !== idx),
                            }))
                          }
                          className="rounded border border-slate-200 px-2 text-slate-400 hover:text-rose-600 dark:border-slate-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={proj.bullets.join('\n')}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            projects: d.projects.map((p, i) =>
                              i === idx ? { ...p, bullets: e.target.value.split('\n') } : p,
                            ),
                          }))
                        }
                        placeholder="Project outcome bullets..."
                        className="mt-2 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Education ({draft.education.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        education: [
                          ...d.education,
                          { id: `edu-${Date.now()}`, degree: '', school: '', dates: '', details: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Degree
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={edu.degree}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              education: d.education.map((ed, i) =>
                                i === idx ? { ...ed, degree: e.target.value } : ed,
                              ),
                            }))
                          }
                          placeholder="Degree (e.g. B.S. CS)"
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={edu.school}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              education: d.education.map((ed, i) =>
                                i === idx ? { ...ed, school: e.target.value } : ed,
                              ),
                            }))
                          }
                          placeholder="University"
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                          value={edu.dates}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              education: d.education.map((ed, i) =>
                                i === idx ? { ...ed, dates: e.target.value } : ed,
                              ),
                            }))
                          }
                          placeholder="Years"
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <div className="flex gap-2">
                          <input
                            value={edu.details ?? ''}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                education: d.education.map((ed, i) =>
                                  i === idx ? { ...ed, details: e.target.value } : ed,
                                ),
                              }))
                            }
                            placeholder="GPA / Honors"
                            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            aria-label="Remove degree"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                education: d.education.filter((_, i) => i !== idx),
                              }))
                            }
                            className="rounded border border-slate-200 px-2 text-slate-400 hover:text-rose-600 dark:border-slate-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Panel>

        {hasContent ? (
          <>
            <StatStrip
              items={[
                {
                  label: 'ATS Readiness',
                  value: `${readiness.score}%`,
                  tone: readiness.score >= 75 ? 'ok' : 'warn',
                  icon: CheckCircle2,
                },
                { label: 'Roles / Projects', value: `${draft.experience.length} / ${draft.projects.length}` },
                { label: 'Words', value: String(plainText.trim().split(/\s+/).length) },
                { label: 'Page Size', value: layout.pageSize.toUpperCase() },
              ]}
            />

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Step 2 · Typography, Order & ATS Checks" icon={CheckCircle2}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Page Size
                      </span>
                      <select
                        value={layout.pageSize}
                        onChange={(e) =>
                          setLayout((l) => ({ ...l, pageSize: e.target.value as 'letter' | 'a4' }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="letter">US Letter (8.5 × 11 in)</option>
                        <option value="a4">ISO A4 (210 × 297 mm)</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Font Style
                      </span>
                      <select
                        value={layout.fontFamily}
                        onChange={(e) =>
                          setLayout((l) => ({ ...l, fontFamily: e.target.value as 'sans' | 'serif' }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="sans">Helvetica Clean Sans</option>
                        <option value="serif">Times Classic Serif</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Body Font Size ({layout.baseFontSize}pt)
                      </span>
                      <input
                        type="range"
                        min={9}
                        max={11.5}
                        step={0.5}
                        value={layout.baseFontSize}
                        onChange={(e) => setLayout((l) => ({ ...l, baseFontSize: Number(e.target.value) }))}
                        className="w-full accent-emerald-600"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Accent Heading Color
                      </span>
                      <input
                        type="color"
                        value={layout.accentHex}
                        onChange={(e) => setLayout((l) => ({ ...l, accentHex: e.target.value }))}
                        className="h-9 w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                      />
                    </label>
                  </div>

                  <div className="mt-4">
                    <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Section Order
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {layout.sectionOrder.map((sec, idx) => (
                        <div
                          key={sec}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize dark:border-slate-700 dark:bg-slate-950"
                        >
                          <span>{sec}</span>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move ${sec} up`}
                            className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-30 dark:hover:text-white"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === layout.sectionOrder.length - 1}
                            aria-label={`Move ${sec} down`}
                            className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-30 dark:hover:text-white"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel
                  title="Step 3 · Export Vector PDF & Audit"
                  icon={Download}
                  action={<CopyButton value={plainText} label="Copy ATS Text" />}
                >
                  <ul className="mb-4 space-y-2 text-xs">
                    {readiness.checks.map((c) => (
                      <li key={c.label} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${c.ok ? 'text-emerald-500' : 'text-amber-500'}`}
                        />
                        <div>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{c.label}</span>
                          {!c.ok ? (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.hint}</p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDownloadPdf()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                    >
                      <Download className="h-4 w-4" />
                      {busy ? 'Building PDF...' : 'Download Zero-Watermark PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      Export JSON Backup
                    </button>
                  </div>
                </Panel>
              </div>
            </div>

            <PipelineBar
              targets={[
                { label: 'Match vs Job Description (ATS)', to: '/tools/ats-resume-matcher', payload: plainText },
                { label: 'Score Action Verbs & Metrics', to: '/tools/resume-bullet-analyzer', payload: plainText },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Build an ATS-Safe Vector Resume PDF Without Paywalls"
        howToIntro="Create clean, machine-readable resumes locally and hand your plain text directly to our Page-1 ATS Keyword Scanner."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="ATS Resume Builder Questions"
        faqIntro="Answers on ATS parsing compatibility, backups, and zero-watermark downloads."
        faqs={FAQ_ITEMS}
        toolId="ats-resume-builder"
        category="Text"
      />
    </div>
  )
}

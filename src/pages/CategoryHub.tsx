import { Link } from 'react-router-dom'
import { ArrowRight, Layers, Lock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { JsonLd } from '../components/FaqAccordion'
import { ToolHeader } from '../components/ToolHeader'
import { PAGE_META } from '../lib/pageMeta'
import { SITE_URL } from '../lib/site'
import { TOOLS, type ToolCategory } from '../lib/tools'
import { usePageMeta } from '../lib/usePageMeta'

const CATEGORY_COPY: Record<
  ToolCategory,
  {
    meta: (typeof PAGE_META)[
      | 'categoryData'
      | 'categorySecurity'
      | 'categoryFinance'
      | 'categoryDev'
      | 'categoryText']
    title: string
    highlight: string
    description: string
  }
> = {
  Data: {
    meta: PAGE_META.categoryData,
    title: 'Client-Side Data,',
    highlight: 'PDF & CSV Tools',
    description:
      'Convert JSON, Parquet, SQL dumps, Video-to-GIF, PDF bank statements, and unlimited-page PDFs locally with Bates stamping, signing, and zero uploads.',
  },
  Security: {
    meta: PAGE_META.categorySecurity,
    title: 'Zero-Upload Security,',
    highlight: 'Compliance & Privacy Tools',
    description:
      'Run India DPDP Act kits, PII Shield redaction, NDA contract risk checks, WCAG/EAA HTML audits, SBOM checks, GitHub Actions auditing, and JWT/SAML debugging locally.',
  },
  Finance: {
    meta: PAGE_META.categoryFinance,
    title: 'Freelance, Invoice &',
    highlight: 'GST / Margin Calculators',
    description:
      'Build watermark-free PDF invoices and SOWs, compute GST/VAT/TDS and true freelance hourly rates, compare gateway fees, and model COD RTO & OmniMargin profit.',
  },
  Dev: {
    meta: PAGE_META.categoryDev,
    title: 'In-Browser Developer',
    highlight: 'AI, MCP & Schema Builders',
    description:
      'Generate TypeScript/Zod, OpenAPI/MCP, A2A cards, permanent static QR SVGs, iOS PrivacyInfo manifests, WCAG palettes, TOON payloads, and token counts offline.',
  },
  Text: {
    meta: PAGE_META.categoryText,
    title: 'Markdown, Resume &',
    highlight: 'Creator Utilities',
    description:
      'Build ATS-ready resumes and Outlook-safe email signatures, convert Markdown to PDF, clean Whisper/SRT captions, test regex, and trim audio dead air locally.',
  },
}

const ALL_CATEGORIES: ToolCategory[] = ['Data', 'Security', 'Finance', 'Dev', 'Text']

export function CategoryHub({ category }: { category: ToolCategory }) {
  const copy = CATEGORY_COPY[category]
  usePageMeta(copy.meta)

  const categoryTools = TOOLS.filter((t) => t.category === category)

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${category} Utilities · CleanDevTools`,
    description: copy.description,
    url: `${SITE_URL}${copy.meta.path}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: categoryTools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: `${SITE_URL}${tool.href}`,
      })),
    },
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id={`category-hub-${category.toLowerCase()}-schema`} data={itemListSchema} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: `${category} Tools` }]} />

      <ToolHeader
        title={copy.title}
        highlight={copy.highlight}
        description={copy.description}
        badges={[
          { icon: Layers, label: `${categoryTools.length} ${category} utilities` },
          { icon: ShieldCheck, label: 'No file limits' },
          { icon: Lock, label: '100% in-browser' },
        ]}
        hideReset
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {ALL_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            to={`/tools/${cat.toLowerCase()}`}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              cat === category
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {cat} ({TOOLS.filter((t) => t.category === cat).length})
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categoryTools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.id}
              to={tool.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h2 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
                    {tool.name}
                  </h2>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Open tool
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

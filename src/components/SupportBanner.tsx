import { Coffee, ExternalLink } from 'lucide-react'
import { PARTNER_RECOMMENDATIONS, SUPPORT_LABEL, SUPPORT_URL } from '../lib/site'
import type { ToolCategory } from '../lib/tools'

/**
 * Renders a clean, non-intrusive support or contextual partner card only when
 * `SUPPORT_URL` or a matching `PARTNER_RECOMMENDATIONS[category].url` is configured.
 */
export function SupportBanner({ category }: { category?: ToolCategory }) {
  const partner = category ? PARTNER_RECOMMENDATIONS[category] : undefined
  const hasPartner = Boolean(partner?.url)
  const hasSupport = Boolean(SUPPORT_URL)

  if (!hasPartner && !hasSupport) return null

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2">
      {hasPartner && partner && (
        <a
          href={partner.url}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/50"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
              Recommended Partner
            </span>
            <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {partner.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {partner.description}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 group-hover:bg-indigo-600 group-hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {partner.cta}
            <ExternalLink className="size-3" />
          </span>
        </a>
      )}

      {hasSupport && (
        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-emerald-500/50"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Coffee className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {SUPPORT_LABEL}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                100% free, zero ads, zero paywalls. Every tip helps keep edge hosting free.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
            Tip
            <ExternalLink className="size-3" />
          </span>
        </a>
      )}
    </div>
  )
}

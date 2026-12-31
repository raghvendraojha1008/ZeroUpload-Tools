import { Coffee, ExternalLink, Package } from 'lucide-react'
import { SUPPORT_LABEL, resolveMonetizationState } from '../lib/site'
import type { ToolCategory } from '../lib/tools'

/**
 * Renders non-intrusive support, contextual partner, or optional digital pack cards
 * strictly when master flags in `MONETIZATION_FLAGS` and non-empty URLs are configured.
 */
export function SupportBanner({ category, toolId }: { category?: ToolCategory; toolId?: string }) {
  const { showPartner, partner, showSupport, supportUrl, showPack, pack } = resolveMonetizationState({
    category,
    toolId,
  })

  if (!showPartner && !showSupport && !showPack) return null

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2">
      {showPack && pack && (
        <a
          href={pack.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 transition hover:border-indigo-400 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:hover:border-indigo-500/50"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Package className="size-4" />
            </span>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {pack.badge} · {pack.priceLabel}
              </span>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {pack.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {pack.subtitle}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white group-hover:bg-indigo-500">
            {pack.cta}
            <ExternalLink className="size-3" />
          </span>
        </a>
      )}

      {showPartner && partner && (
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

      {showSupport && (
        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-emerald-500/50"
        >
          <div className="flex min-w-0 items-center gap-3">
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

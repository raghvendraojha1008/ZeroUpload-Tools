import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export interface PipelineTarget {
  label: string
  to: string
  payload: string
}

/**
 * Cross-tool handoff bar that passes tool output straight into the next
 * tool via React Router memory state (zero server calls, zero localStorage bloat).
 */
export function PipelineBar({ targets }: { targets: PipelineTarget[] }) {
  const navigate = useNavigate()
  const active = targets.filter((t) => t.payload.trim().length > 0)
  if (active.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Send output to:
      </span>
      {active.map((target) => (
        <button
          key={target.to}
          type="button"
          onClick={() => navigate(target.to, { state: { handoff: target.payload } })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:text-emerald-400"
        >
          {target.label}
          <ArrowRight className="h-3 w-3 text-emerald-500" />
        </button>
      ))}
    </div>
  )
}

import { Check } from 'lucide-react'

export interface RoadmapStep {
  label: string
  active?: boolean
  done?: boolean
}

/**
 * Compact 3-step visual roadmap showing the user where they are in the tool workflow.
 */
export function StepRoadmap({ steps }: { steps: RoadmapStep[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-xs">
      {steps.map((step, index) => {
        const isDone = Boolean(step.done)
        const isActive = Boolean(step.active) && !isDone
        return (
          <li key={step.label} className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : isActive
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold">
                {isDone ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <span className="text-slate-300 dark:text-slate-700">→</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

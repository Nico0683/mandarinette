import { Check } from 'lucide-react'

/** Anneau de l'objectif du jour */
export function GoalRing({ done, goal, size = 64 }: { done: number; goal: number; size?: number }) {
  const r = size / 2 - 5
  const c = 2 * Math.PI * r
  const ratio = Math.min(1, done / Math.max(1, goal))
  const reached = done >= goal
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={7} className="stroke-ink/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          className={`${reached ? 'stroke-jade' : 'stroke-ink'} transition-[stroke-dashoffset] duration-700`}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        {reached ? (
          <Check size={size * 0.4} strokeWidth={3} className="text-jade" />
        ) : (
          <>
            <span className="font-display text-lg font-semibold">{done}</span>
            <span className="text-[10px] opacity-70">/ {goal}</span>
          </>
        )}
      </span>
    </span>
  )
}

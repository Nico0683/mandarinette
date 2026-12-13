import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { dayKey } from '../lib/progress'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

/** Calendrier mensuel : chaque jour coloré selon l'activité, pastille pleine quand l'objectif est atteint. */
export function ActivityCalendar({ activity, goal }: { activity: Record<string, number>; goal: number }) {
  const [today] = useState(() => new Date())
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const first = Object.keys(activity).sort()[0]
  const firstMonth = first ? new Date(Number(first.slice(0, 4)), Number(first.slice(5, 7)) - 1, 1) : month
  const canPrev = month > firstMonth
  const canNext = month.getFullYear() < today.getFullYear() || month.getMonth() < today.getMonth()

  const lead = (month.getDay() + 6) % 7 // lundi = 0
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  const todayKey = dayKey(today)
  let active = 0
  let reached = 0
  let total = 0
  for (const d of cells) {
    if (!d) continue
    const n = activity[dayKey(d)] ?? 0
    if (n) active++
    if (n >= goal) reached++
    total += n
  }

  const shift = (k: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + k, 1))

  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Mois précédent" disabled={!canPrev} onClick={() => shift(-1)} className="rounded-full p-1.5 disabled:opacity-25">
          <ChevronLeft size={20} />
        </button>
        <span className="font-semibold first-letter:uppercase">{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
        <button type="button" aria-label="Mois suivant" disabled={!canNext} onClick={() => shift(1)} className="rounded-full p-1.5 disabled:opacity-25">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 text-[11px] font-medium text-muted">
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />
          const k = dayKey(d)
          const n = activity[k] ?? 0
          const full = n >= goal
          const future = k > todayKey
          return (
            <span
              key={i}
              title={n ? `${n} exercice${n > 1 ? 's' : ''}` : undefined}
              className={`flex aspect-square items-center justify-center rounded-xl text-sm ${
                full ? 'bg-accent font-semibold text-onfill' : n ? 'bg-lune font-medium text-accent' : future ? 'text-muted/40' : 'text-muted'
              } ${k === todayKey ? 'ring-2 ring-ink ring-offset-1 ring-offset-card' : ''}`}
            >
              {d.getDate()}
            </span>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {active} jour{active > 1 ? 's' : ''} actif{active > 1 ? 's' : ''} · objectif atteint {reached} fois · {total.toLocaleString('fr-FR')} exercices
        </span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded bg-lune" /> actif
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded bg-accent" /> objectif
          </span>
        </span>
      </div>
    </div>
  )
}

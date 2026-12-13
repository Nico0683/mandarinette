import { useState } from 'react'
import { BADGE_GROUPS, earned, TIERS, type Badge } from '../lib/badges'
import { BadgeMedal } from './BadgeMedal'

/** Tous les badges par groupe ; toucher un badge affiche son détail. */
export function BadgeList({ badges, dates }: { badges: Badge[]; dates: Record<string, number> }) {
  const [open, setOpen] = useState<Badge | null>(null)
  return (
    <div className="space-y-4">
      {BADGE_GROUPS.map((g) => {
        const list = badges.filter((b) => b.group === g)
        if (!list.length) return null
        const got = list.filter(earned).length
        return (
          <div key={g}>
            <div className="mb-1.5 flex justify-between px-1 text-sm">
              <span className="font-semibold">{g}</span>
              <span className="text-muted">
                {got} / {list.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {list.map((b) => {
                const ok = earned(b)
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setOpen(b)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1.5 pt-3 pb-2 text-center transition active:scale-95 ${ok ? 'border-line bg-card' : 'border-dashed border-line bg-paper'}`}
                  >
                    <BadgeMedal badge={b} earned={ok} size={52} />
                    <span className={`text-xs leading-tight font-semibold ${ok ? '' : 'text-muted'}`}>{b.title}</span>
                    {!ok && (
                      <span className="mt-auto block h-1 w-full overflow-hidden rounded-full bg-line">
                        <span className="block h-full rounded-full bg-mandarine" style={{ width: `${Math.min(100, (b.value / b.target) * 100)}%` }} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
      {open && <BadgeSheet badge={open} date={dates[open.id]} onClose={() => setOpen(null)} />}
    </div>
  )
}

function BadgeSheet({ badge, date, onClose }: { badge: Badge; date?: number; onClose: () => void }) {
  const ok = earned(badge)
  const progress = badge.target === 100 && badge.group === 'Niveaux HSK' ? `${badge.value} %` : `${Math.min(badge.value, badge.target).toLocaleString('fr-FR')} / ${badge.target.toLocaleString('fr-FR')}`
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div role="dialog" aria-label={badge.title} onClick={(e) => e.stopPropagation()} className="animate-slide-up pb-safe w-full max-w-md rounded-t-3xl bg-paper px-5 pt-6 text-center">
        <BadgeMedal badge={badge} earned={ok} size={96} />
        <p className="mt-3 font-display text-2xl font-semibold">{badge.title}</p>
        <p className="han text-muted">{badge.zh}</p>
        <p className="mt-2">{badge.desc}</p>
        <p className="mt-2 text-sm text-muted">
          {ok
            ? `Badge ${TIERS[badge.tier].label}${date ? ` obtenu le ${new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : ' obtenu'}`
            : `Encore un effort : ${progress}`}
        </p>
        <button type="button" onClick={onClose} className="mt-5 mb-3 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
          Fermer
        </button>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { TIERS, type Badge } from '../lib/badges'
import { BadgeMedal } from './BadgeMedal'
import { sfx } from '../lib/sfx'

/** Fenêtre « Nouveau badge ! » */
export function BadgeCelebration({ badge, more, onClose, onSee }: { badge: Badge; more: number; onClose: () => void; onSee: () => void }) {
  useEffect(() => {
    navigator.vibrate?.(60)
    sfx.fanfare()
  }, [])
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-6" onClick={onClose}>
      <div role="dialog" aria-label="Nouveau badge" onClick={(e) => e.stopPropagation()} className="animate-pop w-full max-w-xs rounded-3xl bg-paper p-6 text-center shadow-xl">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">Nouveau badge !</p>
        <div className="badge-burst mx-auto mt-3 flex h-32 w-32 items-center justify-center rounded-full">
          <BadgeMedal badge={badge} earned size={104} />
        </div>
        <p className="mt-3 font-display text-2xl leading-tight font-semibold">{badge.title}</p>
        <p className="han text-muted">{badge.zh}</p>
        <p className="mt-1 text-sm">{badge.desc}</p>
        <p className="mt-1 text-xs text-muted">
          Médaille {TIERS[badge.tier].label}
          {more > 0 && ` · et ${more} autre${more > 1 ? 's' : ''} badge${more > 1 ? 's' : ''}`}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={onSee} className="rounded-2xl border border-line bg-card py-3 text-sm font-semibold">
            Mes badges
          </button>
          <button type="button" autoFocus onClick={onClose} className="rounded-2xl bg-ink py-3 text-sm font-semibold text-onfill">
            太棒了 !
          </button>
        </div>
      </div>
    </div>
  )
}

import { ChevronRight, Compass, FileDown, Layers, Plane, Sparkles, Star, X, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { dailyDone } from '../lib/daily'
import { FAMILIES, MODES, type Mode } from '../lib/modes'
import { useBackClose } from '../lib/useBack'
import type { Annex } from './Annexes'
import { Plant } from './games/Garden'

interface Props {
  dueCount: number
  onDaily: () => void
  onReview: () => void
  onGrammar: () => void
  onPractice: (mode?: Mode) => void
  onAnnex: (a: Annex) => void
  onClose: () => void
}

/** Le bouton central : tout ce qu'on peut faire, en un seul endroit. */
export function ActivitySheet({ dueCount, onDaily, onReview, onGrammar, onPractice, onAnnex, onClose }: Props) {
  const close = useBackClose(onClose)
  // On ferme la feuille (retour arrière inclus) avant d'ouvrir la suite
  const go = (f: () => void) => () => {
    const after = () => {
      window.removeEventListener('popstate', after)
      setTimeout(f, 0)
    }
    window.addEventListener('popstate', after)
    close()
  }
  const done = dailyDone()

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/50" onClick={close}>
      <div
        role="dialog"
        aria-label="Que voulez-vous faire ?"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up pb-safe mx-auto max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-paper px-4 pt-3 pb-4"
      >
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Que voulez-vous faire ?</h2>
          <button type="button" aria-label="Fermer" onClick={close} className="rounded-full p-2 text-muted">
            <X size={20} />
          </button>
        </div>

        <button type="button" onClick={go(onDaily)} className="flex w-full items-center gap-3 rounded-3xl bg-mandarine p-4 text-left text-ink active:scale-[0.98]">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-onfill">
            <Sparkles size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg leading-tight font-semibold">Séance du jour {done && '✓'}</span>
            <span className="block text-sm">{done ? 'Déjà faite : une de plus ?' : 'Cartes, exercices, grammaire et culture : ~10 min'}</span>
          </span>
          <ChevronRight size={20} />
        </button>

        <div className="mt-2">
          <button type="button" onClick={go(() => onAnnex('games'))} className="flex w-full items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#bfe3f5] to-[#9fd08a] px-3.5 py-3 text-left text-[#24452a] active:scale-[0.98] dark:from-[#1d3a4d] dark:to-[#3f6b3a] dark:text-ink">
            <span className="flex shrink-0 -space-x-2">
              <Plant stage="flower" size={34} />
              <Plant stage="plant" level={3} size={30} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg leading-tight font-semibold">Jeux et défis <span className="han text-sm font-normal">游戏</span></span>
              <span className="block truncate text-xs">Mon jardin, au marché, radicaux, chrono</span>
            </span>
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <Big icon={Layers} title="Réviser" text={dueCount ? `${dueCount} carte${dueCount > 1 ? 's' : ''}` : 'tout est à jour'} onClick={go(onReview)} />
          <Big icon={() => <span className="han text-lg leading-none">语</span>} title="Grammaire" text="37 points expliqués" onClick={go(onGrammar)} />
        </div>

        <Title right={<button type="button" onClick={go(() => onPractice())} className="text-xs font-semibold text-accent normal-case">Tous les exercices</button>}>S’entraîner · 10 questions</Title>
        <div className="grid grid-cols-4 gap-1.5">
          {(['mix', ...FAMILIES.flatMap((f) => f.modes)] as Mode[]).map((id) => {
            const m = MODES.find((x) => x.id === id)!
            const Icon = m.icon
            return (
              <button key={id} type="button" onClick={go(() => onPractice(id))} className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-center active:scale-95 ${id === 'mix' ? 'bg-accent text-onfill' : 'bg-card'}`}>
                <Icon size={20} className={id === 'mix' ? '' : 'text-accent'} />
                <span className="text-[11px] leading-tight font-medium">{m.short ?? m.title}</span>
              </button>
            )
          })}
        </div>

        <Title>Découvrir</Title>
        <div className="grid grid-cols-3 gap-1.5">
          <Small img="culture/lanterne.svg" title="Culture" onClick={go(() => onAnnex('culture'))} />
          <Small icon={Plane} title="Voyage" onClick={go(() => onAnnex('travel'))} />
          <Small icon={Star} title="Mes listes" onClick={go(() => onAnnex('lists'))} />
          <Small icon={Compass} title="Thèmes" onClick={go(() => onAnnex('themes'))} />
          <Small zh="部" title="Radicaux" onClick={go(() => onAnnex('radicals'))} />
          <Small zh="量" title="Classificateurs" onClick={go(() => onAnnex('classifiers'))} />
        </div>
        <button type="button" onClick={go(() => onAnnex('fiches'))} className="mt-1.5 flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 text-left active:scale-[0.98]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <FileDown size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Fiches PDF</span>
            <span className="block truncate text-xs text-muted">Listes HSK, grammaire, voyage à télécharger</span>
          </span>
          <ChevronRight size={18} className="text-muted" />
        </button>
      </div>
    </div>
  )
}

function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <h3 className="mt-5 mb-2 flex items-baseline justify-between text-xs font-semibold tracking-wide text-muted uppercase">
      {children}
      {right}
    </h3>
  )
}

function Big({ icon: Icon, title, text, onClick }: { icon: LucideIcon | (() => ReactNode); title: string; text: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2.5 rounded-2xl border border-line bg-card p-3 text-left active:scale-[0.98]">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Icon size={20} />
      </span>
      <span className="min-w-0">
        <span className="block font-display font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted">{text}</span>
      </span>
    </button>
  )
}

function Small({ icon: Icon, img, zh, title, onClick }: { icon?: LucideIcon; img?: string; zh?: string; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-card px-1 py-3 active:scale-95">
      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-accent-soft text-accent">
        {img ? <img src={`${import.meta.env.BASE_URL}${img}`} alt="" className="h-full w-full object-cover" /> : Icon ? <Icon size={19} /> : <span className="han text-lg">{zh}</span>}
      </span>
      <span className="text-xs font-medium">{title}</span>
    </button>
  )
}

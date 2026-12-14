import { BookOpen, Brush, House, Layers, Plus, type LucideIcon } from 'lucide-react'

/** Onglets ; « practice », « grammar » et « daily » s'ouvrent depuis le bouton central, « progress » depuis l'en-tête */
export type Tab = 'home' | 'review' | 'practice' | 'grammar' | 'daily' | 'write' | 'dict' | 'progress'

const LEFT: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Accueil', icon: House },
  { id: 'review', label: 'Réviser', icon: Layers },
]
const RIGHT: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'write', label: 'Écriture', icon: Brush },
  { id: 'dict', label: 'Dictionnaire', icon: BookOpen },
]

interface Props {
  tab: Tab
  onChange: (t: Tab) => void
  /** Bouton central : toutes les activités */
  onHub: () => void
  badge?: number
}

export function BottomNav({ tab, onChange, onHub, badge = 0 }: Props) {
  const item = ({ id, label, icon: Icon }: (typeof LEFT)[number]) => {
    const active = tab === id
    // L'écriture est mise en avant : pinceau vermillon, même quand l'onglet n'est pas ouvert
    const brush = id === 'write'
    const color = brush ? (active ? 'text-vermillon font-semibold' : 'text-vermillon') : active ? 'text-accent' : 'text-muted'
    const pill = brush ? (active ? 'bg-vermillon text-onfill' : 'bg-vermillon/12') : active ? 'bg-accent-soft' : ''
    return (
      <li key={id} className="flex-1">
        <button
          type="button"
          data-tour={id}
          onClick={() => onChange(id)}
          aria-current={active ? 'page' : undefined}
          className={`relative flex w-full flex-col items-center gap-0.5 pt-2.5 pb-1 text-[11px] font-medium transition ${color}`}
        >
          <span className={`rounded-full px-3.5 py-1 transition ${pill}`}>
            <Icon size={22} strokeWidth={active ? 2.4 : 2} />
          </span>
          {label}
          {id === 'review' && badge > 0 && (
            <span className="absolute top-1.5 left-1/2 ml-3 min-w-5 rounded-full bg-accent px-1.5 text-[11px] leading-5 font-semibold text-onfill">{badge}</span>
          )}
        </button>
      </li>
    )
  }
  const hubActive = tab === 'practice' || tab === 'grammar' || tab === 'daily'
  return (
    <nav className="pb-safe shrink-0 border-t border-line bg-card/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md items-end">
        {LEFT.map(item)}
        <li className="flex flex-1 justify-center">
          <button
            type="button"
            data-tour="hub"
            onClick={onHub}
            aria-label="Que voulez-vous faire ? Séance du jour, exercices, grammaire, culture…"
            className={`-mt-5 mb-1 flex flex-col items-center gap-0.5 text-[11px] font-semibold ${hubActive ? 'text-accent' : 'text-muted'}`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mandarine text-ink shadow-lg ring-4 ring-paper transition active:scale-90">
              <Plus size={30} strokeWidth={2.6} />
            </span>
            Activités
          </button>
        </li>
        {RIGHT.map(item)}
      </ul>
    </nav>
  )
}

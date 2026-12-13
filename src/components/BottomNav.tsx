import { Blocks, BookOpen, ChartNoAxesColumn, House, Layers, Target, type LucideIcon } from 'lucide-react'

export type Tab = 'home' | 'review' | 'practice' | 'grammar' | 'dict' | 'progress'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Accueil', icon: House },
  { id: 'review', label: 'Réviser', icon: Layers },
  { id: 'practice', label: 'Pratiquer', icon: Target },
  { id: 'grammar', label: 'Grammaire', icon: Blocks },
  { id: 'dict', label: 'Dictionnaire', icon: BookOpen },
  { id: 'progress', label: 'Progrès', icon: ChartNoAxesColumn },
]

interface Props {
  tab: Tab
  onChange: (t: Tab) => void
  badge?: number
}

export function BottomNav({ tab, onChange, badge = 0 }: Props) {
  return (
    <nav className="pb-safe shrink-0 border-t border-line bg-card/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <li key={id} className="flex-1">
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center gap-0.5 pt-2.5 pb-1 text-[10.5px] font-medium tracking-tight transition ${
                  active ? 'text-accent' : 'text-muted'
                }`}
              >
                <span className={`rounded-full px-3 py-1 transition ${active ? 'bg-accent-soft' : ''}`}>
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} />
                </span>
                {label}
                {id === 'review' && badge > 0 && (
                  <span className="absolute top-1.5 left-1/2 ml-3 min-w-5 rounded-full bg-accent px-1.5 text-[11px] leading-5 font-semibold text-onfill">
                    {badge}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

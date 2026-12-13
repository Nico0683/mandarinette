import { Page } from '../components/Page'
import { ThemeIcon } from '../components/ThemeIcon'
import { getThemes } from '../data/vocab'
import type { Deck } from '../lib/storage'

/** Listes de vocabulaire par thème ; chacune s'ouvre dans le dictionnaire. */
export function ThemesPage({ deck, current, onTheme, onClose }: { deck: Deck; current: string | null; onTheme: (id: string) => void; onClose: () => void }) {
  const themes = getThemes()
  return (
    <Page title="Thèmes" zh="主题" onClose={onClose}>
      <p className="mb-3 text-sm text-muted">Tout le vocabulaire d’un sujet, tous niveaux confondus. Ouvrez un thème pour le parcourir ou l’apprendre.</p>
      <ul className="grid grid-cols-2 gap-2 pb-6">
        {themes.map((t) => {
          const seen = t.words.filter((id) => deck[id]).length
          const pct = (seen / Math.max(1, t.words.length)) * 100
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onTheme(t.id)}
                className={`flex h-full w-full flex-col rounded-2xl border p-3 text-left active:bg-paper ${current === t.id ? 'border-accent bg-accent-soft' : 'border-line bg-card'}`}
              >
                <span className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lune text-accent">
                    <ThemeIcon name={t.icon} size={19} />
                  </span>
                  <span className="han text-sm text-muted">{t.zh}</span>
                </span>
                <span className="mt-2 text-sm leading-tight font-semibold">{t.label}</span>
                <span className="mt-auto pt-2 text-[11px] text-muted">
                  {seen} / {t.words.length} mots
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-jade" style={{ width: `${pct}%` }} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Page>
  )
}

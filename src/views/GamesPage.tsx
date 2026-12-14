import { ChevronRight, Search, Timer, Trophy } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Chrono } from '../components/games/Chrono'
import { Garden, Plant } from '../components/games/Garden'
import { stageOf } from '../lib/garden'
import { Market } from '../components/games/Market'
import { RadicalHunt } from '../components/games/RadicalHunt'
import { Page } from '../components/Page'
import type { Word } from '../data/vocab'
import { loadRecords } from '../lib/games'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'

type Game = 'garden' | 'chrono' | 'radicaux' | 'marche'

const TITLES: Record<Game, { fr: string; zh: string }> = {
  garden: { fr: 'Mon jardin', zh: '花园' },
  chrono: { fr: 'Défi chrono', zh: '计时' },
  radicaux: { fr: 'Chasse aux radicaux', zh: '部首' },
  marche: { fr: 'Au marché', zh: '市场' },
}

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  /** Une réponse donnée dans un jeu : compte pour l'objectif du jour */
  onPlay: () => void
  onReview: () => void
  onWrite: (h: string) => void
  onClose: () => void
}

/** Jeux et défis : le jardin des caractères et trois mini-jeux. */
export function GamesPage({ words, deck, settings, onPlay, onReview, onWrite, onClose }: Props) {
  const [game, setGame] = useState<Game | null>(null)
  const records = useMemo(() => loadRecords(), [game]) // eslint-disable-line react-hooks/exhaustive-deps -- relu au retour d'un jeu
  const counts = useMemo(() => {
    const c = { thirsty: 0, sprout: 0, plant: 0, flower: 0 }
    for (const id of Object.keys(deck)) {
      const s = stageOf(deck, id)
      if (s) c[s]++
    }
    return c
  }, [deck])

  const t = game ? TITLES[game] : { fr: 'Jeux', zh: '游戏' }
  return (
    <Page title={t.fr} zh={t.zh} onClose={onClose} onBack={game ? () => setGame(null) : undefined}>
      <div className="pb-6">
        {game === 'garden' && <Garden words={words} deck={deck} settings={settings} onReview={onReview} onWrite={onWrite} />}
        {game === 'chrono' && <Chrono words={words} deck={deck} settings={settings} onPlay={onPlay} />}
        {game === 'radicaux' && <RadicalHunt words={words} settings={settings} onPlay={onPlay} />}
        {game === 'marche' && <Market settings={settings} onPlay={onPlay} />}
        {!game && (
          <>
            <button type="button" onClick={() => setGame('garden')} className="w-full overflow-hidden rounded-3xl bg-gradient-to-b from-[#bfe3f5] to-[#9fd08a] p-4 text-left text-[#24452a] active:scale-[0.98] dark:from-[#1d3a4d] dark:to-[#3f6b3a] dark:text-ink">
              <span className="flex items-center justify-between">
                <span className="font-display text-xl font-semibold">Mon jardin des caractères</span>
                <ChevronRight size={20} />
              </span>
              <span className="mt-0.5 block text-sm">Chaque mot étudié est une plante. Révisez-les pour les faire fleurir !</span>
              <span className="mt-3 flex items-end gap-3">
                {(['flower', 'plant', 'sprout', 'thirsty'] as const).map((s) => (
                  <span key={s} className="flex items-end gap-0.5">
                    <Plant stage={s} size={34} />
                    <b className="font-display text-lg">{counts[s]}</b>
                  </span>
                ))}
              </span>
            </button>

            <h3 className="mt-5 mb-2 px-1 text-xs font-semibold tracking-wide text-muted uppercase">Mini-jeux</h3>
            <div className="space-y-2">
              <GameCard icon={<span className="text-2xl">🍎</span>} title="Au marché" text="Demander le prix, marchander, compter et payer en chinois" record={records.marche} onClick={() => setGame('marche')} />
              <GameCard icon={<Search size={22} />} title="Chasse aux radicaux" text="Trouver vite les caractères qui contiennent un radical" record={records.radicaux} onClick={() => setGame('radicaux')} />
              <GameCard icon={<Timer size={22} />} title="Défi chrono" text="60 secondes pour trouver le sens d’un maximum de mots" record={records.chrono} onClick={() => setGame('chrono')} />
            </div>
            <p className="mt-4 text-center text-xs text-muted">Chaque réponse compte pour votre objectif du jour.</p>
          </>
        )}
      </div>
    </Page>
  )
}

function GameCard({ icon, title, text, record, onClick }: { icon: ReactNode; title: string; text: string; record?: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-3.5 text-left active:scale-[0.98]">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg leading-tight font-semibold">{title}</span>
        <span className="block text-xs text-muted">{text}</span>
        {record ? (
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent">
            <Trophy size={12} /> Record : {record}
          </span>
        ) : null}
      </span>
      <ChevronRight size={18} className="text-muted" />
    </button>
  )
}

import { ChevronRight, CircleHelp, Compass, FileDown, Flame, Layers, Sparkles, Star } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { AudioButton } from '../components/AudioButton'
import { GoalRing } from '../components/GoalRing'
import { InstallCard } from '../components/InstallCard'
import { Han, Pinyin } from '../components/Tones'
import { WordDetail } from '../components/LazyWordDetail'
import { Plant } from '../components/games/Garden'
import { levelOf, mainForm, otherForm, type Word } from '../data/vocab'
import { useLists } from '../lib/lists'
import { dayKey, streak, type ProgressData } from '../lib/progress'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'
import type { Annex } from '../components/Annexes'
import { dailyDone } from '../lib/daily'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  progress: ProgressData
  dueCount: number
  onReview: () => void
  onDaily: () => void
  onAnnex: (a: Annex) => void
  onWrite: (hanzi: string) => void
  onProgress: () => void
  /** Revoir la visite guidée */
  onTour: () => void
}

function greeting(h: number) {
  if (h < 5) return { fr: 'Bonsoir', zh: '晚上好' }
  if (h < 12) return { fr: 'Bonjour', zh: '早上好' }
  if (h < 18) return { fr: 'Bon après-midi', zh: '下午好' }
  return { fr: 'Bonsoir', zh: '晚上好' }
}

/** Petit hachage stable pour choisir le mot du jour */
function hash(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

/** Accueil épuré : objectif du jour, reprise, mot du jour, et les pages à explorer. */
export function HomeView({ words, deck, settings, progress, dueCount, onReview, onDaily, onAnnex, onWrite, onProgress, onTour }: Props) {
  const { system, script } = settings
  const [detail, setDetail] = useState<Word | null>(null)
  const [done] = useState(dailyDone)
  const lists = useLists()
  const studied = Object.keys(deck).length
  const series = streak(progress.activity)
  const today = dayKey()
  const doneToday = progress.activity[today] ?? 0

  // Mot du jour : un mot des niveaux choisis, qui change chaque jour
  const levelsKey = settings.levels.join()
  const wordOfDay = useMemo(() => {
    const lv = levelsKey.split(',').map(Number)
    const list = words.filter((w) => lv.includes(levelOf(w, system) ?? -1))
    return list.length ? list[hash(today + system) % list.length] : null
  }, [words, today, levelsKey, system])

  const [now] = useState(() => new Date())
  const hello = greeting(now.getHours())
  const dateLabel = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  const listWords = lists.reduce((n, l) => n + l.words.length, 0)

  return (
    <div className="mx-auto h-full max-w-md overflow-y-auto px-4 pt-3 pb-6">
      <section className="relative overflow-hidden rounded-3xl bg-mandarine p-5 text-ink">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium first-letter:uppercase">{dateLabel}</p>
            <h2 className="font-display text-3xl leading-tight font-semibold">{hello.fr}</h2>
            <p className="han text-lg">{hello.zh}</p>
          </div>
          <button type="button" onClick={onProgress} aria-label="Objectif du jour : voir mes progrès" className="flex flex-col items-center gap-1">
            <GoalRing done={doneToday} goal={settings.dailyGoal} />
            <span className="text-[11px] font-medium">objectif du jour</span>
          </button>
        </div>
        <p className="mt-2 text-sm">
          {done
            ? 'Séance du jour faite. 太棒了 ! Vous pouvez continuer à votre rythme.'
            : studied
              ? `Votre séance : ${dueCount ? `${dueCount} carte${dueCount > 1 ? 's' : ''} à revoir, ` : ''}quelques exercices, un peu de grammaire et de culture.`
              : 'Bienvenue ! Une première séance pour découvrir vos premiers mots, à votre rythme.'}
          {series > 0 && (
            <span className="mt-1 flex items-center gap-1 font-semibold">
              <Flame size={15} /> {series} jour{series > 1 ? 's' : ''} de suite
            </span>
          )}
        </p>
        <button
          type="button"
          data-tour="daily"
          onClick={onDaily}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 font-semibold text-onfill transition active:scale-[0.98]"
        >
          <Sparkles size={18} />
          {done ? 'Encore une séance' : studied ? 'Séance du jour' : 'Commencer ma première séance'}
        </button>
        {dueCount > 0 && (
          <button type="button" onClick={onReview} className="mt-2 flex w-full items-center justify-center gap-1.5 py-1 text-sm font-semibold">
            <Layers size={16} /> Seulement réviser les cartes ({dueCount})
          </button>
        )}
      </section>
      <InstallCard />

      {wordOfDay && (
        <Section title="Le mot du jour" aside="每日一词">
          <div className="flex items-center gap-3 rounded-2xl bg-lune p-4">
            <button type="button" onClick={() => setDetail(wordOfDay)} className="min-w-0 flex-1 text-left">
              <p className="han text-4xl leading-tight">
                <Han text={mainForm(wordOfDay, script)} p={wordOfDay.pinyin} />
                {otherForm(wordOfDay, script) && <Han text={otherForm(wordOfDay, script)!} p={wordOfDay.pinyin} className="ml-2 text-lg opacity-70" />}
              </p>
              <Pinyin p={wordOfDay.pinyin} han={wordOfDay.hanzi} className="block font-medium" />
              <p className="line-clamp-1 text-sm">{wordOfDay.fr.slice(0, 3).join(' ; ')}</p>
              <span className="mt-1 inline-flex items-center text-xs font-medium text-accent">
                Exemples et détails <ChevronRight size={14} />
              </span>
            </button>
            <AudioButton text={wordOfDay.hanzi} />
          </div>
        </Section>
      )}

      <Section title="Découvrir">
        <button type="button" onClick={() => onAnnex('games')} className="flex w-full items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#bfe3f5] to-[#9fd08a] px-3.5 py-3 text-left text-[#24452a] active:scale-[0.98] dark:from-[#1d3a4d] dark:to-[#3f6b3a] dark:text-ink">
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
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Picture img="culture/lanterne.svg" title="Culture" zh="文化" text="31 leçons illustrées" onClick={() => onAnnex('culture')} />
          <Picture img="culture/valise.svg" title="Voyage" zh="旅游" text="75 phrases utiles" onClick={() => onAnnex('travel')} />
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          <Mini icon={<Star size={18} fill="currentColor" />} title="Mes listes" badge={listWords || undefined} onClick={() => onAnnex('lists')} />
          <Mini icon={<Compass size={18} />} title="Thèmes" onClick={() => onAnnex('themes')} />
          <Mini icon={<span className="han text-lg leading-none">部</span>} title="Radicaux" onClick={() => onAnnex('radicals')} />
          <Mini icon={<span className="han text-lg leading-none">量</span>} title="Classif." onClick={() => onAnnex('classifiers')} />
        </div>
        <button type="button" onClick={() => onAnnex('fiches')} className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 text-left active:scale-[0.98]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <FileDown size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Fiches PDF</span>
            <span className="block truncate text-xs text-muted">Listes HSK, grammaire, voyage : à télécharger ou imprimer</span>
          </span>
          <ChevronRight size={18} className="text-muted" />
        </button>
      </Section>

      <button type="button" onClick={onTour} className="mx-auto mt-6 flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-muted">
        <CircleHelp size={16} /> Comment utiliser l’appli ?
      </button>

      {detail && <WordDetail word={detail} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setDetail(null)} />}
    </div>
  )
}

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-5">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
        {aside && <span className="han text-xs text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

function Picture({ img, title, zh, text, onClick }: { img: string; title: string; zh: string; text: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="overflow-hidden rounded-2xl border border-line bg-card text-left transition active:scale-[0.98]">
      <img src={`${import.meta.env.BASE_URL}${img}`} alt="" className="aspect-[2/1] w-full object-cover" />
      <span className="block px-3 pt-1.5 pb-2.5">
        <span className="flex items-baseline justify-between">
          <span className="font-display text-[17px] font-semibold">{title}</span>
          <span className="han text-xs text-muted">{zh}</span>
        </span>
        <span className="block truncate text-xs text-muted">{text}</span>
      </span>
    </button>
  )
}

function Mini({ icon, title, badge, onClick }: { icon: ReactNode; title: string; badge?: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="relative flex flex-col items-center gap-1 rounded-2xl border border-line bg-card px-1 py-2.5 transition active:scale-95">
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">{icon}</span>
      <span className="text-[11px] font-medium">{title}</span>
      {badge !== undefined && <span className="absolute top-1 right-1.5 text-[10px] font-semibold text-muted">{badge}</span>}
    </button>
  )
}

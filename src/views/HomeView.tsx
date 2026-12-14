import { ChevronRight, Compass, Flame, Play, Star } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { AudioButton } from '../components/AudioButton'
import { GoalRing } from '../components/GoalRing'
import { InstallCard } from '../components/InstallCard'
import { Han, Pinyin } from '../components/Tones'
import { WordDetail } from '../components/WordDetail'
import { getThemes, levelOf, mainForm, otherForm, type Word } from '../data/vocab'
import { useLists } from '../lib/lists'
import { dayKey, streak, type ProgressData, type Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import type { DailyStats, Deck } from '../lib/storage'
import { ClassifiersPage } from './ClassifiersPage'
import { ListsPage } from './ListsPage'
import { RadicalsPage } from './RadicalsPage'
import { ThemesPage } from './ThemesPage'
import { CulturePage } from './CulturePage'

interface Props {
  words: Word[]
  deck: Deck
  stats: DailyStats
  settings: Settings
  progress: ProgressData
  dueCount: number
  onReview: () => void
  onPractice: (mode?: string, focus?: { name: string; ids: string[] }) => void
  onTheme: (id: string) => void
  onWrite: (hanzi: string) => void
  onResult: (skill: Skill, ok: boolean) => void
}

type Annex = 'lists' | 'themes' | 'radicals' | 'classifiers' | 'culture'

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
export function HomeView({ words, deck, stats, settings, progress, dueCount, onReview, onPractice, onTheme, onWrite, onResult }: Props) {
  const { system, script } = settings
  const [detail, setDetail] = useState<Word | null>(null)
  const [annex, setAnnex] = useState<Annex | null>(null)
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
  const newLeft = Math.max(0, settings.newPerDay - stats.newSeen)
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
          <div className="flex flex-col items-center gap-1">
            <GoalRing done={doneToday} goal={settings.dailyGoal} />
            <span className="text-[11px] font-medium">objectif du jour</span>
          </div>
        </div>
        <p className="mt-2 text-sm">
          {dueCount > 0
            ? `${dueCount} carte${dueCount > 1 ? 's' : ''} vous attend${dueCount > 1 ? 'ent' : ''}${newLeft ? `, dont jusqu'à ${newLeft} nouvelle${newLeft > 1 ? 's' : ''}` : ''}.`
            : studied
              ? 'Tout est révisé pour aujourd’hui. 太棒了 ! Un petit exercice pour la route ?'
              : 'Bienvenue ! Commencez par vos premiers mots, à votre rythme.'}
          {series > 0 && (
            <span className="mt-1 flex items-center gap-1 font-semibold">
              <Flame size={15} /> {series} jour{series > 1 ? 's' : ''} de suite
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={dueCount > 0 ? onReview : () => onPractice()}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 font-semibold text-onfill transition active:scale-[0.98]"
        >
          <Play size={18} fill="currentColor" />
          {dueCount > 0 ? (studied ? 'Reprendre la révision' : 'Commencer à apprendre') : 'Faire un exercice'}
        </button>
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

      <Section title="Explorer">
        <button
          type="button"
          onClick={() => setAnnex('culture')}
          className="mb-2 flex w-full items-stretch overflow-hidden rounded-2xl border border-line bg-card text-left transition active:scale-[0.98]"
        >
          <img src={`${import.meta.env.BASE_URL}culture/lanterne.svg`} alt="" className="w-28 shrink-0 object-cover" />
          <span className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3">
            <span className="flex items-baseline justify-between">
              <span className="font-display text-[17px] font-semibold">Culture</span>
              <span className="han text-xs text-muted">文化</span>
            </span>
            <span className="text-xs text-muted">Fêtes, gastronomie, villes, ethnies, dialectes… 25 leçons illustrées</span>
          </span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <Tile
            icon={<Star size={20} fill="currentColor" />}
            title="Mes listes"
            text={listWords ? `${listWords} mot${listWords > 1 ? 's' : ''} rangé${listWords > 1 ? 's' : ''}` : 'Favoris, voyage, cours…'}
            onClick={() => setAnnex('lists')}
          />
          <Tile icon={<Compass size={20} />} title="Thèmes" text={`${getThemes().length} sujets`} zh="主题" onClick={() => setAnnex('themes')} />
          <Tile icon={<span className="han text-xl leading-none">部</span>} title="Radicaux" text="les clés des caractères" zh="部首" onClick={() => setAnnex('radicals')} />
          <Tile icon={<span className="han text-xl leading-none">量</span>} title="Classificateurs" text="一本书, 一只猫…" zh="量词" onClick={() => setAnnex('classifiers')} />
        </div>
      </Section>

      {annex === 'lists' && (
        <ListsPage
          words={words}
          deck={deck}
          system={system}
          script={script}
          onWrite={onWrite}
          onPractice={(name, ids) => onPractice('menu', { name, ids })}
          onClose={() => setAnnex(null)}
        />
      )}
      {annex === 'culture' && (
        <CulturePage words={words} deck={deck} system={system} script={script} onWrite={onWrite} onResult={onResult} onClose={() => setAnnex(null)} />
      )}
      {annex === 'themes' && <ThemesPage deck={deck} current={settings.theme} onTheme={onTheme} onClose={() => setAnnex(null)} />}
      {annex === 'radicals' && <RadicalsPage words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setAnnex(null)} />}
      {annex === 'classifiers' && (
        <ClassifiersPage
          words={words}
          deck={deck}
          system={system}
          script={script}
          onWrite={onWrite}
          onPractice={() => onPractice('measure')}
          onClose={() => setAnnex(null)}
        />
      )}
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

function Tile({ icon, title, text, zh, wide, onClick }: { icon: ReactNode; title: string; text: string; zh?: string; wide?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${wide ? 'col-span-2' : ''} flex flex-col items-start gap-2 rounded-2xl border border-line bg-card p-3.5 text-left transition active:scale-[0.98]`}>
      <span className="flex w-full items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">{icon}</span>
        {zh && <span className="han text-xs text-muted">{zh}</span>}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[17px] leading-tight font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted">{text}</span>
      </span>
    </button>
  )
}

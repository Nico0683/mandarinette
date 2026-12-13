import { BookOpen, ChevronRight, Flame, GraduationCap, PenLine, Play, Settings2, Sprout, Target } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { AudioButton } from '../components/AudioButton'
import { WordDetail } from '../components/WordDetail'
import { InstallCard } from '../components/InstallCard'
import { RadicalsPage } from './RadicalsPage'
import { ClassifiersPage } from './ClassifiersPage'
import { ListsPage } from './ListsPage'
import { Han, Pinyin } from '../components/Tones'
import { getThemes, levelLabel, levelOf, mainForm, otherForm, SYSTEMS, type Script, type Word } from '../data/vocab'
import { ThemeIcon } from '../components/ThemeIcon'
import { BadgeMedal } from '../components/BadgeMedal'
import { earned, type Badge } from '../lib/badges'
import { dayKey, estimateLevel, levelsProgress, streak, type ProgressData } from '../lib/progress'
import type { Settings } from '../lib/settings'
import type { DailyStats, Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  stats: DailyStats
  settings: Settings
  progress: ProgressData
  dueCount: number
  onReview: () => void
  onPractice: (mode?: string, focus?: { name: string; ids: string[] }) => void
  onDictionary: () => void
  onTheme: (id: string) => void
  onWrite: (hanzi: string) => void
  onOpenSettings: () => void
  badges: Badge[]
  badgeDates: Record<string, number>
  onBadges: () => void
}

const SCRIPT_LABEL: Record<Script, string> = { simp: 'simplifiée 简', trad: 'traditionnelle 繁', both: 'simplifiée et traditionnelle 简繁' }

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

export function HomeView({ words, deck, stats, settings, progress, dueCount, onReview, onPractice, onDictionary, onTheme, onWrite, onOpenSettings, badges, badgeDates, onBadges }: Props) {
  const { system, script } = settings
  const [detail, setDetail] = useState<Word | null>(null)
  const [annex, setAnnex] = useState<'radicals' | 'classifiers' | 'lists' | null>(null)
  const levels = useMemo(() => levelsProgress(words, deck, system), [words, deck, system])
  const est = estimateLevel(levels)
  const studied = Object.keys(deck).length
  const mastered = levels.reduce((n, l) => n + l.mastered, 0)
  const series = streak(progress.activity)
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words])

  // Derniers mots étudiés (les plus récents d'abord)
  const recent = useMemo(
    () =>
      Object.entries(deck)
        .map(([id, c]) => ({ w: byId.get(id), t: c.added ?? c.lastReview ?? 0 }))
        .filter((x): x is { w: Word; t: number } => !!x.w)
        .sort((a, b) => b.t - a.t)
        .slice(0, 8)
        .map((x) => x.w),
    [deck, byId],
  )

  // Mot du jour : un mot des niveaux choisis, qui change chaque jour
  const today = dayKey()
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
  const themes = getThemes()
  const themeOn = settings.theme ? themes.find((t) => t.id === settings.theme) : undefined
  const levelsText = themeOn ? `Thème ${themeOn.label.toLowerCase()}` : settings.levels.map((l) => `HSK ${levelLabel(system, l)}`).join(', ')
  const currentLabel = est.current ? `HSK ${levelLabel(system, est.current.level)}` : null

  return (
    <div className="mx-auto h-full max-w-md overflow-y-auto px-4 pt-3 pb-6">
      {/* Accueil */}
      <section className="relative overflow-hidden rounded-3xl bg-mandarine p-5 text-ink">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="absolute -top-1 -right-5 h-32 w-32" />
        <p className="relative text-sm font-medium first-letter:uppercase">{dateLabel}</p>
        <h2 className="relative max-w-[72%] font-display text-3xl leading-tight font-semibold">{hello.fr}</h2>
        <p className="han relative text-lg">{hello.zh}</p>
        <p className="relative mt-1 max-w-[80%] text-sm">
          {dueCount > 0
            ? `${dueCount} carte${dueCount > 1 ? 's' : ''} vous attend${dueCount > 1 ? 'ent' : ''} aujourd'hui${newLeft ? `, dont jusqu'à ${newLeft} nouvelle${newLeft > 1 ? 's' : ''}` : ''}.`
            : studied
              ? 'Tout est révisé pour aujourd’hui. 太棒了 ! Un petit exercice pour la route ?'
              : 'Bienvenue ! Commencez par vos premiers mots, à votre rythme.'}
        </p>
        <button
          type="button"
          onClick={dueCount > 0 ? onReview : () => onPractice()}
          className="relative mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 font-semibold text-onfill transition active:scale-[0.98]"
        >
          <Play size={18} fill="currentColor" />
          {dueCount > 0 ? (studied ? 'Reprendre la révision' : 'Commencer à apprendre') : 'Faire un exercice'}
        </button>
      </section>
      <InstallCard />

      {/* Chiffres clés */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat icon={<Flame size={18} />} value={series} label={series > 1 ? 'jours de suite' : 'jour de suite'} />
        <Stat icon={<Sprout size={18} />} value={studied} label="mots étudiés" />
        <Stat icon={<GraduationCap size={18} />} value={mastered} label="maîtrisés" />
      </div>

      {/* Programme */}
      <Section title="Mon programme">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full rounded-2xl border border-line bg-card p-4 text-left transition active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-xl font-semibold">
                {themeOn ? levelsText : `${SYSTEMS[system].label} · ${levelsText}`}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {settings.newPerDay} nouveaux mots par jour · écriture {SCRIPT_LABEL[script]}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
              <Settings2 size={14} /> Modifier
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between text-sm">
            <span>
              Niveau : <b>{est.validated ? `HSK ${levelLabel(system, est.validated)} validé` : 'débutant'}</b>
            </span>
            {currentLabel && (
              <span className="text-muted">
                vers le {currentLabel} · {Math.round(est.ratio * 100)} %
              </span>
            )}
          </div>
          {currentLabel && (
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-jade" style={{ width: `${Math.max(2, est.ratio * 100)}%` }} />
            </div>
          )}
        </button>
      </Section>

      {/* Badges */}
      {badges.length > 0 && (
        <Section title="Mes badges" aside={<span>{badges.filter(earned).length} / {badges.length}</span>}>
          <button type="button" onClick={onBadges} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-3 text-left active:bg-paper">
            {(() => {
              const got = badges.filter(earned).sort((a, b) => (badgeDates[b.id] ?? 0) - (badgeDates[a.id] ?? 0) || b.tier - a.tier)
              const next = badges
                .filter((b) => !earned(b) && b.group !== 'Thèmes')
                .sort((a, b) => b.value / b.target - a.value / a.target)[0]
              return (
                <>
                  <span className="flex -space-x-3">
                    {got.length
                      ? got.slice(0, 3).map((b) => <BadgeMedal key={b.id} badge={b} earned size={44} />)
                      : next && <BadgeMedal badge={next} earned={false} size={44} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{got.length ? `Dernier : ${got[0].title}` : 'Aucun badge pour l’instant'}</span>
                    {next && (
                      <span className="block truncate text-xs text-muted">
                        Prochain : {next.title} · {next.group === 'Niveaux HSK' ? `${next.value} %` : `${next.value.toLocaleString('fr-FR')} / ${next.target.toLocaleString('fr-FR')}`}
                      </span>
                    )}
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-muted" />
                </>
              )
            })()}
          </button>
        </Section>
      )}

      {/* Derniers mots */}
      <Section title="Derniers mots appris" aside={recent.length ? <span>{studied} au total</span> : undefined}>
        {recent.length ? (
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {recent.map((w) => (
              <li key={w.id} className="w-28 shrink-0">
                <button type="button" onClick={() => setDetail(w)} className="block w-full rounded-2xl border border-line bg-card p-3 text-left active:bg-paper">
                <Han text={mainForm(w, script)} p={w.pinyin} className="han block text-2xl leading-tight" />
                {otherForm(w, script) && <Han text={otherForm(w, script)!} p={w.pinyin} className="han block text-xs opacity-70" />}
                <Pinyin p={w.pinyin} han={w.hanzi} className="mt-1 block truncate text-sm font-medium" />
                <p className="truncate text-xs text-muted">{w.fr[0]}</p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
            Vos premiers mots apparaîtront ici dès votre première révision.
          </p>
        )}
      </Section>

      {/* Listes par thème */}
      {themes.length > 0 && (
        <Section title="Listes par thème" aside="主题">
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {themes.map((t) => {
              const seen = t.words.filter((id) => deck[id]).length
              const pct = (seen / Math.max(1, t.words.length)) * 100
              return (
                <li key={t.id} className="w-36 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTheme(t.id)}
                    className={`flex h-full w-full flex-col rounded-2xl border p-3 text-left active:bg-paper ${settings.theme === t.id ? 'border-accent bg-accent-soft' : 'border-line bg-card'}`}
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
        </Section>
      )}

      {/* Mot du jour */}
      {wordOfDay && (
        <Section title="Le mot du jour" aside="每日一词">
          <div className="flex items-center gap-3 rounded-2xl bg-lune p-4">
            <button type="button" onClick={() => setDetail(wordOfDay)} className="min-w-0 flex-1 text-left">
              <p className="han text-4xl leading-tight">
                <Han text={mainForm(wordOfDay, script)} p={wordOfDay.pinyin} />
                {otherForm(wordOfDay, script) && <Han text={otherForm(wordOfDay, script)!} p={wordOfDay.pinyin} className="ml-2 text-lg opacity-70" />}
              </p>
              <Pinyin p={wordOfDay.pinyin} han={wordOfDay.hanzi} className="block font-medium" />
              <p className="line-clamp-2 text-sm">{wordOfDay.fr.slice(0, 3).join(' ; ')}</p>
              <span className="mt-1 inline-flex items-center text-xs font-medium text-accent">
                Exemples et détails <ChevronRight size={14} />
              </span>
            </button>
            <div className="flex flex-col gap-2">
              <AudioButton text={wordOfDay.hanzi} />
              <button
                type="button"
                onClick={() => onWrite(wordOfDay.hanzi)}
                aria-label={`Écrire ${wordOfDay.hanzi}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-accent transition active:scale-90"
              >
                <PenLine size={20} />
              </button>
            </div>
          </div>
        </Section>
      )}

      {/* Raccourcis */}
      <Section title="Envie d'autre chose ?">
        <div className="space-y-2">
          <Shortcut icon={<Target size={20} />} title="Pratiquer" text="QCM, tons, pinyin, oral et écriture" onClick={() => onPractice()} />
          <Shortcut icon={<BookOpen size={20} />} title="Dictionnaire" text="11 470 mots à chercher" onClick={onDictionary} />
          <Shortcut icon={<span className="han text-xl">单</span>} title="Mes listes" text="Favoris, difficiles, voyage, cours…" onClick={() => setAnnex('lists')} />
          <Shortcut icon={<span className="han text-xl">部</span>} title="Radicaux" text="Les clés des caractères 部首" onClick={() => setAnnex('radicals')} />
          <Shortcut icon={<span className="han text-xl">量</span>} title="Classificateurs" text="一本书, 一只猫 : compter les choses" onClick={() => setAnnex('classifiers')} />
        </div>
      </Section>
      {annex === 'radicals' && (
        <RadicalsPage words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setAnnex(null)} />
      )}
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
      {detail && (
        <WordDetail
          word={detail}
          words={words}
          deck={deck}
          system={system}
          script={script}
          onWrite={onWrite}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  )
}

function Stat({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <span className="text-accent">{icon}</span>
      <p className="font-display text-2xl font-semibold">{value.toLocaleString('fr-FR')}</p>
      <p className="text-xs leading-tight text-muted">{label}</p>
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

function Shortcut({ icon, title, text, onClick }: { icon: ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-3 text-left transition active:scale-[0.99]"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block truncate text-sm text-muted">{text}</span>
      </span>
      <ChevronRight size={18} className="text-muted" />
    </button>
  )
}

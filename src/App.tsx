import { ChartNoAxesColumn, Settings2 } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { ActivitySheet } from './components/ActivitySheet'
import { Onboarding } from './components/Onboarding'
import { Tour } from './components/Tour'
import { saveReminderState } from './lib/reminders'
import { setSoundsEnabled } from './lib/sfx'
import { Annexes, type Annex } from './components/Annexes'
import type { Mode } from './lib/modes'
import { getThemes, levelLabel, loadVocab, SYSTEMS, type Word } from './data/vocab'
import { buildQueue } from './lib/queue'
import { hideSplash } from './lib/splash'
import { watchAppearance } from './lib/appearance'
import { computeBadges, earned, loadEarned, saveEarned, type Badge } from './lib/badges'
import { BadgeCelebration } from './components/BadgeCelebration'
import { ToneColorsContext } from './lib/toneContext'
import { loadProgress, recordActivity, saveProgress, type ProgressData, type Skill } from './lib/progress'
import { loadSettings, saveSettings, type Settings } from './lib/settings'
import type { Grade } from './lib/sm2'
import { useDeck } from './lib/useDeck'
import { HomeView } from './views/HomeView'
import { ReviewView } from './views/ReviewView'

// Chargés à la demande : pinyin-pro et hanzi-writer alourdissent le bundle
const SettingsSheet = lazy(() => import('./components/SettingsSheet').then((m) => ({ default: m.SettingsSheet })))
const PracticeView = lazy(() => import('./views/PracticeView').then((m) => ({ default: m.PracticeView })))
const ProgressView = lazy(() => import('./views/ProgressView').then((m) => ({ default: m.ProgressView })))
const GrammarView = lazy(() => import('./views/GrammarView').then((m) => ({ default: m.GrammarView })))
const DailyView = lazy(() => import('./views/DailyView').then((m) => ({ default: m.DailyView })))
const WritingView = lazy(() => import('./views/WritingView').then((m) => ({ default: m.WritingView })))
const DictionaryView = lazy(() => import('./views/DictionaryView').then((m) => ({ default: m.DictionaryView })))

const TITLES: Record<Tab, { zh: string; fr: string }> = {
  home: { zh: '首页', fr: 'Mandarinette' },
  review: { zh: '复习', fr: 'Réviser' },
  practice: { zh: '练习', fr: 'Pratiquer' },
  grammar: { zh: '语法', fr: 'Grammaire' },
  daily: { zh: '今日', fr: 'Séance du jour' },
  write: { zh: '书写', fr: 'Écriture' },
  dict: { zh: '词典', fr: 'Dictionnaire' },
  progress: { zh: '进步', fr: 'Progrès' },
}

/** Premier lancement guidé (pas pour ceux qui ont déjà des cartes) */
function onboardingAtStart(): boolean {
  try {
    return !localStorage.getItem('hanzi-fr:onboarded') && !localStorage.getItem('hanzi-fr:srs:v1')
  } catch {
    return false
  }
}

/** « HSK 1 », « HSK 1–3 », « HSK 1, 4 » */
function levelsBadge(s: Settings): string {
  const th = s.theme && getThemes().find((t) => t.id === s.theme)
  if (th) return th.label.split(' ')[0]
  const l = s.levels
  const contiguous = l.every((x, i) => i === 0 || x === l[i - 1] + 1)
  const fmt = (x: number) => levelLabel(s.system, x)
  if (l.length === 1) return `HSK ${fmt(l[0])}`
  if (contiguous) return `HSK ${fmt(l[0])}–${fmt(l[l.length - 1]).replace('7–9', '9')}`
  return `HSK ${l.map(fmt).join(', ')}`
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [writeText, setWriteText] = useState<string>()
  // Exercice à lancer directement en arrivant sur « Pratiquer » (depuis une page annexe)
  const [practiceStart, setPracticeStart] = useState<{ mode: string; n: number; focus?: { name: string; ids: string[] } } | null>(null)
  const [dictTheme, setDictTheme] = useState<string | null>(null)
  const [hub, setHub] = useState(false)
  // Premier lancement guidé (pas pour ceux qui ont déjà des cartes)
  const [onboarding, setOnboarding] = useState(onboardingAtStart)
  // Visite guidée des rubriques : après le premier lancement, et une fois pour ceux qui avaient déjà l'appli
  const [tour, setTour] = useState(() => {
    try {
      return !onboardingAtStart() && !localStorage.getItem('hanzi-fr:tour')
    } catch {
      return false
    }
  })
  const endTour = (start: boolean) => {
    try {
      localStorage.setItem('hanzi-fr:tour', '1')
    } catch {
      /* stockage indisponible */
    }
    setTour(false)
    setTab(start ? 'daily' : 'home')
  }
  const startTour = () => {
    setSettingsOpen(false)
    setHub(false)
    setAnnex(null)
    setTab('home')
    setTour(true)
  }
  const [annex, setAnnex] = useState<{ page: Annex; lesson?: string } | null>(null)
  const [words, setWords] = useState<Word[] | null>(null)
  const [error, setError] = useState(false)
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Incrémenté pour relancer une session de révision (changement de réglages, remise à zéro)
  const [session, setSession] = useState(0)
  const { deck, stats, grade, reset } = useDeck()
  const [progress, setProgress] = useState<ProgressData>(loadProgress)

  const track = useCallback((skill?: Skill, correct?: boolean) => {
    setProgress((p) => {
      const n = recordActivity(p, skill, correct)
      saveProgress(n)
      return n
    })
  }, [])
  const gradeCard = useCallback(
    (id: string, g: Grade) => {
      grade(id, g)
      track()
    },
    [grade, track],
  )

  // Compétence notée pendant une révision (l'activité du jour est déjà comptée par gradeCard)
  const skillOnly = useCallback((s: Skill, ok: boolean) => {
    setProgress((p) => {
      const sk = p.skills[s] ?? { correct: 0, total: 0 }
      const n = { ...p, skills: { ...p.skills, [s]: { correct: sk.correct + (ok ? 1 : 0), total: sk.total + 1 } } }
      saveProgress(n)
      return n
    })
  }, [])
  const practice = (mode?: string, focus?: { name: string; ids: string[] }) => {
    setWriteText(undefined)
    setPracticeStart(mode ? { mode, n: Date.now(), focus } : null)
    setTab('practice')
  }
  const write = (h: string) => {
    setWriteText(h)
    setTab('write')
  }
  const openTheme = (id: string) => {
    setDictTheme(id)
    setTab('dict')
  }

  // Le service worker lit l'état du rappel (actif, heure, dernier jour de pratique)
  const { on: remOn, hour: remHour } = settings.reminder
  useEffect(() => {
    const days = Object.keys(progress.activity).filter((d) => progress.activity[d] > 0).sort()
    const last = days.at(-1) ?? null
    void saveReminderState({ on: remOn, hour: remHour, lastActive: last, goalDone: last ? (progress.activity[last] ?? 0) >= settings.dailyGoal : false })
  }, [progress.activity, remOn, remHour, settings.dailyGoal])

  useEffect(() => watchAppearance(settings.appearance), [settings.appearance])
  useEffect(() => setSoundsEnabled(settings.sounds), [settings.sounds])

  // Badges : on note la date d'obtention et on fête les nouveaux
  const badges = useMemo(() => (words ? computeBadges(words, deck, progress, settings.system) : []), [words, deck, progress, settings.system])
  const [badgeDates, setBadgeDates] = useState<Record<string, number>>(loadEarned)
  const [celebrate, setCelebrate] = useState<{ badge: Badge; more: number } | null>(null)
  useEffect(() => {
    if (!badges.length) return
    const fresh = badges.filter((b) => earned(b) && !badgeDates[b.id])
    if (!fresh.length) return
    const first = Object.keys(badgeDates).length === 0 && !localStorage.getItem('hanzi-fr:badges:init')
    const now = Date.now()
    const next = { ...badgeDates }
    for (const b of fresh) next[b.id] = now
    saveEarned(next)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mémorise les badges qui viennent d'être obtenus
    setBadgeDates(next)
    try {
      localStorage.setItem('hanzi-fr:badges:init', '1')
    } catch {
      /* stockage indisponible */
    }
    // Pas de fête pour les badges déjà acquis avant l'arrivée des badges
    if (!first) setCelebrate({ badge: [...fresh].sort((a, b) => b.tier - a.tier)[0], more: fresh.length - 1 })
  }, [badges, badgeDates])

  const fetchVocab = useCallback(() => loadVocab().then(setWords, () => setError(true)), [setWords, setError])
  useEffect(() => {
    void fetchVocab()
  }, [fetchVocab])
  // L'écran d'ouverture disparaît une fois le vocabulaire chargé (ou en cas d'erreur)
  useEffect(() => {
    if (words || error) hideSplash()
  }, [words, error])
  const load = () => {
    setError(false)
    void fetchVocab()
  }

  const dueCount = useMemo(
    () => (words ? buildQueue(words, deck, stats, settings).length : 0),
    [words, deck, stats, settings],
  )

  function changeSettings(s: Settings) {
    // Changer seulement l'écriture affichée ne relance pas la session de révision
    const onlyScript = s.system === settings.system && s.newPerDay === settings.newPerDay && s.levels.join() === settings.levels.join() && s.theme === settings.theme
    setSettings(s)
    saveSettings(s)
    if (!onlyScript) setSession((n) => n + 1)
  }

  return (
    <ToneColorsContext.Provider value={settings.toneColors}>
    <div className="flex h-dvh flex-col">
      <header className="pt-safe shrink-0 border-b border-line bg-card/95">
        <div className="mx-auto flex max-w-md items-center gap-2 px-4 py-2.5">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="Mandarinette" className="-ml-1 h-8 w-8" />
          <h1 className="font-display text-xl font-semibold">{TITLES[tab].fr}</h1>
          <span className="han text-muted">{TITLES[tab].zh}</span>
          <button
            type="button"
            data-tour="progress"
            onClick={() => setTab('progress')}
            aria-label="Progrès"
            aria-current={tab === 'progress' ? 'page' : undefined}
            className={`ml-auto flex h-8 w-8 items-center justify-center rounded-full ${tab === 'progress' ? 'bg-accent text-onfill' : 'bg-accent-soft text-accent'}`}
          >
            <ChartNoAxesColumn size={17} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            data-tour="settings"
            onClick={() => setSettingsOpen(true)}
            aria-label="Réglages : programme et niveaux"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft py-1.5 pr-2.5 pl-3 text-xs font-semibold text-accent"
          >
            {SYSTEMS[settings.system].label === 'HSK 2.0' && <span className="opacity-70">2.0</span>}
            {levelsBadge(settings)}
            <Settings2 size={15} />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        {!words ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-muted">
            {error ? (
              <>
                <p>Impossible de charger le vocabulaire.</p>
                <button type="button" onClick={load} className="rounded-full bg-ink px-5 py-2.5 font-medium text-onfill">
                  Réessayer
                </button>
              </>
            ) : (
              <>
                <span className="han animate-pulse text-5xl text-accent">汉</span>
                <p>Chargement du vocabulaire HSK…</p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* La vue Réviser reste montée pour garder la session en cours */}
            <div className={tab === 'review' ? 'h-full' : 'hidden'}>
              <ReviewView
                key={session}
                words={words}
                deck={deck}
                stats={stats}
                settings={settings}
                onGrade={gradeCard}
                onSkill={skillOnly}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            </div>
            {tab === 'home' && (
              <HomeView
                words={words}
                deck={deck}
                settings={settings}
                progress={progress}
                dueCount={dueCount}
                onReview={() => setTab('review')}
                onDaily={() => setTab('daily')}
                onAnnex={(page) => setAnnex({ page })}
                onWrite={write}
                onProgress={() => setTab('progress')}
                onTour={startTour}
              />
            )}
            <Suspense fallback={<div className="p-8 text-center text-muted">Chargement…</div>}>
              {tab === 'practice' && (
                <PracticeView
                  key={practiceStart?.n ?? ''}
                  autoStart={practiceStart?.mode}
                  focus={practiceStart?.focus}
                  words={words}
                  deck={deck}
                  settings={settings}
                  progress={progress}
                  onTrace={() => {
                    setWriteText(undefined)
                    setTab('write')
                  }}
                  onResult={(s, ok) => track(s, ok)}
                />
              )}
              {tab === 'write' && (
                <WritingView
                  key={writeText ?? ''}
                  words={words}
                  deck={deck}
                  settings={settings}
                  progress={progress}
                  initialText={writeText}
                  onResult={(s, ok) => track(s, ok)}
                />
              )}
              {tab === 'daily' && (
                <DailyView
                  words={words}
                  deck={deck}
                  stats={stats}
                  settings={settings}
                  progress={progress}
                  onGrade={gradeCard}
                  onSkill={skillOnly}
                  onResult={(s, ok) => track(s, ok)}
                  onLesson={(id) => setAnnex({ page: 'culture', lesson: id })}
                  onExit={() => {
                    // la file de « Réviser » est reconstruite après les cartes vues dans la séance
                    setSession((n) => n + 1)
                    setTab('home')
                  }}
                />
              )}
              {tab === 'grammar' && (
                <GrammarView
                  settings={settings}
                  onResult={(s, ok) => track(s, ok)}
                  onPractice={() => {
                    setWriteText(undefined)
                    setPracticeStart({ mode: 'grammar', n: Date.now() })
                    setTab('practice')
                  }}
                />
              )}
              {tab === 'progress' && (
                <ProgressView
                  badges={badges}
                  badgeDates={badgeDates}
                  words={words}
                  deck={deck}
                  stats={stats}
                  settings={settings}
                  progress={progress}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}
              {tab === 'dict' && (
                <DictionaryView
                  key={dictTheme ?? ''}
                  initialTheme={dictTheme}
                  learningTheme={settings.theme}
                  onLearnTheme={(id) => changeSettings({ ...settings, theme: id })}
                  words={words}
                  deck={deck}
                  system={settings.system}
                  script={settings.script}
                  onWrite={write}
                />
              )}
            </Suspense>
          </>
        )}
      </main>

      {celebrate && (
        <BadgeCelebration
          badge={celebrate.badge}
          more={celebrate.more}
          onClose={() => setCelebrate(null)}
          onSee={() => {
            setCelebrate(null)
            setTab('progress')
          }}
        />
      )}

      {annex && words && (
        <Annexes
          annex={annex.page}
          lesson={annex.lesson}
          words={words}
          deck={deck}
          settings={settings}
          onWrite={(h) => {
            setAnnex(null)
            write(h)
          }}
          onPractice={(mode, focus) => {
            setAnnex(null)
            practice(mode, focus)
          }}
          onTheme={(id) => {
            setAnnex(null)
            openTheme(id)
          }}
          onResult={(s, ok) => track(s, ok)}
          onPlay={() => track()}
          onReview={() => {
            setAnnex(null)
            setTab('review')
          }}
          onClose={() => setAnnex(null)}
        />
      )}

      {onboarding && words && (
        <Onboarding
          settings={settings}
          onChange={changeSettings}
          onDone={() => {
            try {
              localStorage.setItem('hanzi-fr:onboarded', '1')
            } catch {
              /* stockage indisponible */
            }
            setOnboarding(false)
            setTab('home')
            setTour(true)
          }}
        />
      )}

      {tour && !onboarding && words && tab === 'home' && <Tour startLabel={progress.activity && Object.keys(progress.activity).length ? undefined : 'Commencer ma première séance'} onDone={endTour} />}

      {hub && (
        <ActivitySheet
          dueCount={dueCount}
          onDaily={() => setTab('daily')}
          onReview={() => setTab('review')}
          onGrammar={() => setTab('grammar')}
          onPractice={(mode?: Mode) => practice(mode)}
          onAnnex={(page) => setAnnex({ page })}
          onClose={() => setHub(false)}
        />
      )}

      <BottomNav
        onHub={() => setHub(true)}
        tab={tab}
        onChange={(t) => {
          // Revenir sur « Pratiquer » par la barre affiche le menu des exercices
          if (t === 'practice') {
            setWriteText(undefined)
            setPracticeStart(null)
          }
          setTab(t)
        }}
        badge={dueCount}
      />

      {settingsOpen && words && (
        <Suspense fallback={null}>
        <SettingsSheet
          words={words}
          deck={deck}
          settings={settings}
          onChange={changeSettings}
          onReset={() => {
            reset()
            setSession((n) => n + 1)
            setSettingsOpen(false)
          }}
          onTour={startTour}
          onClose={() => setSettingsOpen(false)}
        />
        </Suspense>
      )}
    </div>
    </ToneColorsContext.Provider>
  )
}

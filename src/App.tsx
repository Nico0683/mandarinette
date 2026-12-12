import { Settings2 } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { SettingsSheet } from './components/SettingsSheet'
import { levelLabel, loadVocab, SYSTEMS, type Word } from './data/vocab'
import { buildQueue } from './lib/queue'
import { loadSettings, saveSettings, type Settings } from './lib/settings'
import { useDeck } from './lib/useDeck'
import { ReviewView } from './views/ReviewView'

// Chargés à la demande : pinyin-pro et hanzi-writer alourdissent le bundle
const WriteView = lazy(() => import('./views/WriteView').then((m) => ({ default: m.WriteView })))
const DictionaryView = lazy(() => import('./views/DictionaryView').then((m) => ({ default: m.DictionaryView })))

const TITLES: Record<Tab, { zh: string; fr: string }> = {
  review: { zh: '复习', fr: 'Réviser' },
  write: { zh: '写字', fr: 'Écrire' },
  dict: { zh: '词典', fr: 'Dictionnaire' },
}

/** « HSK 1 », « HSK 1–3 », « HSK 1, 4 » */
function levelsBadge(s: Settings): string {
  const l = s.levels
  const contiguous = l.every((x, i) => i === 0 || x === l[i - 1] + 1)
  const fmt = (x: number) => levelLabel(s.system, x)
  if (l.length === 1) return `HSK ${fmt(l[0])}`
  if (contiguous) return `HSK ${fmt(l[0])}–${fmt(l[l.length - 1]).replace('7–9', '9')}`
  return `HSK ${l.map(fmt).join(', ')}`
}

export default function App() {
  const [tab, setTab] = useState<Tab>('review')
  const [writeText, setWriteText] = useState<string>()
  const [words, setWords] = useState<Word[] | null>(null)
  const [error, setError] = useState(false)
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Incrémenté pour relancer une session de révision (changement de réglages, remise à zéro)
  const [session, setSession] = useState(0)
  const { deck, stats, grade, reset } = useDeck()

  const fetchVocab = useCallback(() => loadVocab().then(setWords, () => setError(true)), [])
  useEffect(() => {
    void fetchVocab()
  }, [fetchVocab])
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
    const onlyScript = s.system === settings.system && s.newPerDay === settings.newPerDay && s.levels.join() === settings.levels.join()
    setSettings(s)
    saveSettings(s)
    if (!onlyScript) setSession((n) => n + 1)
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="pt-safe shrink-0 border-b border-line bg-card/95">
        <div className="mx-auto flex max-w-md items-center gap-2 px-4 py-2.5">
          <h1 className="text-lg font-semibold">{TITLES[tab].fr}</h1>
          <span className="han text-muted">{TITLES[tab].zh}</span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Réglages : programme et niveaux"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-accent-soft py-1.5 pr-2.5 pl-3 text-xs font-semibold text-accent"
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
                <button type="button" onClick={load} className="rounded-full bg-ink px-5 py-2.5 font-medium text-white">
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
                onGrade={grade}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            </div>
            <Suspense fallback={<div className="p-8 text-center text-muted">Chargement…</div>}>
              {tab === 'write' && (
                <WriteView key={writeText} words={words} deck={deck} settings={settings} initialText={writeText} />
              )}
              {tab === 'dict' && (
                <DictionaryView
                  words={words}
                  deck={deck}
                  system={settings.system}
                  script={settings.script}
                  onWrite={(h) => {
                    setWriteText(h)
                    setTab('write')
                  }}
                />
              )}
            </Suspense>
          </>
        )}
      </main>

      <BottomNav tab={tab} onChange={setTab} badge={dueCount} />

      {settingsOpen && words && (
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
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  )
}

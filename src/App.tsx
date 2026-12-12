import { lazy, Suspense, useMemo, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { HSK1 } from './data/hsk1'
import { buildQueue } from './lib/queue'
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

export default function App() {
  const [tab, setTab] = useState<Tab>('review')
  const [writeText, setWriteText] = useState<string>()
  const { deck, stats, grade, reset } = useDeck()

  const dueCount = useMemo(() => buildQueue(HSK1, deck, stats).length, [deck, stats])

  return (
    <div className="flex h-dvh flex-col">
      <header className="pt-safe shrink-0 border-b border-line bg-card/95">
        <div className="mx-auto flex max-w-md items-baseline gap-2 px-4 py-3">
          <h1 className="text-lg font-semibold">{TITLES[tab].fr}</h1>
          <span className="han text-muted">{TITLES[tab].zh}</span>
          <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">HSK 1</span>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        {/* Les vues restent montées pour garder la session de révision en cours */}
        <div className={tab === 'review' ? 'h-full' : 'hidden'}>
          <ReviewView deck={deck} stats={stats} onGrade={grade} onReset={reset} />
        </div>
        <Suspense fallback={<div className="p-8 text-center text-muted">Chargement…</div>}>
          {tab === 'write' && <WriteView key={writeText} initialText={writeText} />}
          {tab === 'dict' && (
            <DictionaryView
              deck={deck}
              onWrite={(h) => {
                setWriteText(h)
                setTab('write')
              }}
            />
          )}
        </Suspense>
      </main>

      <BottomNav tab={tab} onChange={setTab} badge={dueCount} />
    </div>
  )
}

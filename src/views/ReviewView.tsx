import { ArrowLeftRight, PartyPopper, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { HSK1, type Word } from '../data/hsk1'
import { aheadQueue, buildQueue } from '../lib/queue'
import { formatInterval, newCardState, previewInterval, type Grade } from '../lib/sm2'
import { speak } from '../lib/speech'
import type { Deck, DailyStats } from '../lib/storage'

interface Props {
  deck: Deck
  stats: DailyStats
  onGrade: (id: string, g: Grade) => void
  onReset: () => void
}

type Direction = 'zh-fr' | 'fr-zh'
const DIR_KEY = 'hanzi-fr:direction'

const GRADES: { grade: Grade; label: string; cls: string }[] = [
  { grade: 1, label: 'À revoir', cls: 'bg-accent text-white' },
  { grade: 3, label: 'Difficile', cls: 'bg-amber text-white' },
  { grade: 4, label: 'Bien', cls: 'bg-jade text-white' },
  { grade: 5, label: 'Facile', cls: 'bg-ink text-white' },
]

export function ReviewView({ deck, stats, onGrade, onReset }: Props) {
  // La file est figée au début de la session ; les cartes ratées sont remises à la fin.
  const [queue, setQueue] = useState<Word[]>(() => buildQueue(HSK1, deck, stats))
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(0)
  const [direction, setDirection] = useState<Direction>(
    () => (localStorage.getItem(DIR_KEY) as Direction | null) ?? 'zh-fr',
  )

  useEffect(() => localStorage.setItem(DIR_KEY, direction), [direction])

  const current = queue[0]
  const state = current ? (deck[current.id] ?? newCardState()) : null
  const isNew = current ? !deck[current.id] : false

  const learnedCount = useMemo(() => Object.keys(deck).length, [deck])

  function reveal() {
    setRevealed(true)
    if (current && direction === 'fr-zh') speak(current.hanzi)
  }

  function grade(g: Grade) {
    if (!current) return
    onGrade(current.id, g)
    setRevealed(false)
    setDone((d) => d + 1)
    setQueue(([head, ...rest]) => (g < 3 ? [...rest, head] : rest))
  }

  if (!current) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="rounded-full bg-accent-soft p-5 text-accent">
          <PartyPopper size={40} />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Session terminée !</h2>
          <p className="mt-1 text-muted">
            {stats.reviewed} carte{stats.reviewed > 1 ? 's' : ''} révisée{stats.reviewed > 1 ? 's' : ''} aujourd'hui ·{' '}
            {learnedCount}/{HSK1.length} mots étudiés
          </p>
        </div>
        <button
          type="button"
          onClick={() => setQueue(aheadQueue(HSK1, deck))}
          className="w-full max-w-xs rounded-2xl bg-ink py-4 font-semibold text-white active:scale-[0.98]"
        >
          Réviser en avance
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirm('Effacer toute la progression ?')) {
              onReset()
              setQueue(buildQueue(HSK1, {}, { day: 0, reviewed: 0, newSeen: 0 }))
              setDone(0)
            }
          }}
          className="inline-flex items-center gap-1.5 text-sm text-muted"
        >
          <RotateCcw size={14} /> Réinitialiser la progression
        </button>
      </div>
    )
  }

  const front =
    direction === 'zh-fr' ? (
      <span className="han text-7xl font-medium tracking-wide sm:text-8xl">{current.hanzi}</span>
    ) : (
      <span className="text-3xl font-semibold">{current.fr.join(', ')}</span>
    )

  return (
    <div className="mx-auto flex h-full max-w-md flex-col px-4 pt-3 pb-3">
      {/* En-tête : progression + sens */}
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          <strong className="text-ink">{queue.length}</strong> restante{queue.length > 1 ? 's' : ''} · {done} vue
          {done > 1 ? 's' : ''}
        </span>
        <button
          type="button"
          onClick={() => {
            setDirection((d) => (d === 'zh-fr' ? 'fr-zh' : 'zh-fr'))
            setRevealed(false)
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 font-medium text-ink"
        >
          {direction === 'zh-fr' ? '汉 → FR' : 'FR → 汉'}
          <ArrowLeftRight size={14} />
        </button>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${(done / (done + queue.length)) * 100}%` }}
        />
      </div>

      {/* Carte */}
      <div
        role="button"
        tabIndex={0}
        key={current.id + String(revealed)}
        onClick={() => !revealed && reveal()}
        onKeyDown={(e) => e.key === 'Enter' && !revealed && reveal()}
        className="animate-pop relative mt-4 flex flex-1 flex-col items-center justify-center gap-4 rounded-3xl border border-line bg-card p-6 text-center shadow-sm"
      >
        <span className="absolute top-4 left-4 rounded-full bg-paper px-2.5 py-0.5 text-xs text-muted">
          {isNew ? 'Nouveau' : current.category}
        </span>
        {direction === 'zh-fr' && (
          <AudioButton text={current.hanzi} size="md" className="absolute top-3 right-3" />
        )}

        {front}

        {revealed ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-px w-16 bg-line" />
            {direction === 'zh-fr' ? (
              <>
                <span className="text-2xl font-medium text-accent">{current.pinyin}</span>
                <span className="text-xl">{current.fr.join(', ')}</span>
              </>
            ) : (
              <>
                <span className="han text-6xl font-medium">{current.hanzi}</span>
                <span className="text-2xl font-medium text-accent">{current.pinyin}</span>
                <AudioButton text={current.hanzi} />
              </>
            )}
          </div>
        ) : (
          <span className="text-sm text-muted">Touchez pour voir la réponse</span>
        )}
      </div>

      {/* Actions — en bas, accessibles au pouce */}
      <div className="mt-3 h-[4.5rem]">
        {revealed && state ? (
          <div className="grid h-full grid-cols-4 gap-2">
            {GRADES.map(({ grade: g, label, cls }) => (
              <button
                key={g}
                type="button"
                onClick={() => grade(g)}
                className={`${cls} flex flex-col items-center justify-center rounded-2xl text-sm font-semibold transition active:scale-95`}
              >
                {label}
                <span className="text-xs font-normal opacity-80">
                  {g < 3 ? 'maintenant' : formatInterval(previewInterval(state, g))}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={reveal}
            className="h-full w-full rounded-2xl bg-ink text-lg font-semibold text-white transition active:scale-[0.98]"
          >
            Afficher la réponse
          </button>
        )}
      </div>
    </div>
  )
}

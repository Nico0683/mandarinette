import { ArrowLeftRight, PartyPopper } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { mainForm, otherForm, wordLevelLabel, type Script, type Word } from '../data/vocab'
import { aheadQueue, buildQueue } from '../lib/queue'
import type { Settings } from '../lib/settings'
import { formatInterval, newCardState, previewInterval, type Grade } from '../lib/sm2'
import { speak } from '../lib/speech'
import type { Deck, DailyStats } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  stats: DailyStats
  settings: Settings
  onGrade: (id: string, g: Grade) => void
  onOpenSettings: () => void
}

type Direction = 'zh-fr' | 'fr-zh'
const DIR_KEY = 'hanzi-fr:direction'

const GRADES: { grade: Grade; label: string; cls: string }[] = [
  { grade: 1, label: 'À revoir', cls: 'bg-accent text-white' },
  { grade: 3, label: 'Difficile', cls: 'bg-amber text-white' },
  { grade: 4, label: 'Bien', cls: 'bg-jade text-white' },
  { grade: 5, label: 'Facile', cls: 'bg-ink text-white' },
]

/** Taille des caractères selon la longueur du mot (les chengyu ont 4 caractères ou plus). */
function hanziSize(len: number) {
  if (len <= 2) return 'text-7xl sm:text-8xl'
  if (len <= 3) return 'text-6xl'
  if (len <= 4) return 'text-5xl'
  return 'text-4xl'
}

function readDirection(): Direction {
  try {
    return (localStorage.getItem(DIR_KEY) as Direction | null) ?? 'zh-fr'
  } catch {
    return 'zh-fr'
  }
}

/** Caractères du mot selon l'écriture choisie ; en mode « les deux », le traditionnel en dessous. */
function Hanzi({ w, script }: { w: Word; script: Script }) {
  const main = mainForm(w, script)
  const other = otherForm(w, script)
  return (
    <span className="flex flex-col items-center gap-1">
      <span className={`han ${hanziSize(main.length)} font-medium tracking-wide`}>{main}</span>
      {other && (
        <span className="han text-2xl text-muted" title="Traditionnel">
          <span className="mr-1.5 align-middle text-xs">繁</span>
          {other}
        </span>
      )}
    </span>
  )
}

export function ReviewView({ words, deck, stats, settings, onGrade, onOpenSettings }: Props) {
  // La file est figée au début de la session ; les cartes ratées sont remises à la fin.
  const [queue, setQueue] = useState<Word[]>(() => buildQueue(words, deck, stats, settings))
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(0)
  const [direction, setDirection] = useState<Direction>(readDirection)

  useEffect(() => {
    try {
      localStorage.setItem(DIR_KEY, direction)
    } catch {
      /* ignore */
    }
  }, [direction])

  const current = queue[0]
  const state = current ? (deck[current.id] ?? newCardState()) : null
  const isNew = current ? !deck[current.id] : false
  const learnedCount = Object.keys(deck).length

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
            {learnedCount.toLocaleString('fr-FR')} mot{learnedCount > 1 ? 's' : ''} étudié{learnedCount > 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setQueue(aheadQueue(words, deck, settings))}
          className="w-full max-w-xs rounded-2xl bg-ink py-4 font-semibold text-white active:scale-[0.98]"
        >
          Continuer (10 cartes de plus)
        </button>
        <button type="button" onClick={onOpenSettings} className="text-sm font-medium text-accent">
          Changer de niveau ou de rythme
        </button>
      </div>
    )
  }

  const meanings = current.fr.slice(0, 4).join(' · ')
  const front =
    direction === 'zh-fr' ? (
      <Hanzi w={current} script={settings.script} />
    ) : (
      <span className="text-2xl leading-snug font-semibold">{meanings}</span>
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
        className="animate-pop relative mt-4 flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto rounded-3xl border border-line bg-card px-5 py-14 text-center shadow-sm"
      >
        <span className="absolute top-4 left-4 flex gap-1.5 text-xs">
          {isNew && <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-white">Nouveau</span>}
          <span className="rounded-full bg-paper px-2.5 py-0.5 text-muted">{wordLevelLabel(current, settings.system)}</span>
        </span>
        {direction === 'zh-fr' && <AudioButton text={current.hanzi} size="md" className="absolute top-3 right-3" />}

        {front}

        {revealed ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-px w-16 bg-line" />
            {direction === 'zh-fr' ? (
              <>
                <span className="text-2xl font-medium text-accent">{current.pinyin}</span>
                <span className="text-lg leading-snug">{meanings}</span>
              </>
            ) : (
              <>
                <Hanzi w={current} script={settings.script} />
                <span className="text-2xl font-medium text-accent">{current.pinyin}</span>
                <AudioButton text={current.hanzi} />
              </>
            )}
            {current.alt?.map((a) => (
              <span key={a.pinyin} className="text-sm text-muted">
                aussi <span className="font-medium text-accent">{a.pinyin}</span>
                {a.trad && settings.script !== 'simp' && <span className="han"> ({a.trad})</span>} : {a.fr.join(', ')}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-sm text-muted">Touchez pour voir la réponse</span>
        )}
      </div>

      {/* Actions — en bas, accessibles au pouce */}
      <div className="mt-3 h-[4.5rem] shrink-0">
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

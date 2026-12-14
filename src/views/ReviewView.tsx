import { ArrowLeftRight, PartyPopper } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { Han, Pinyin } from '../components/Tones'
import type { Skill } from '../lib/progress'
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
  onSkill: (skill: Skill, correct: boolean) => void
  onOpenSettings: () => void
  /** Séance du jour : nombre de cartes maximum, et suite à donner une fois la file vide */
  limit?: number
  onFinish?: () => void
}

// Le QCM (et pinyin-pro) n'est chargé que si on l'utilise
const Exercise = lazy(() => import('../components/Exercise').then((m) => ({ default: m.Exercise })))

type Direction = 'zh-fr' | 'fr-zh'
type Mode = 'cards' | 'qcm'
const DIR_KEY = 'hanzi-fr:direction'
const MODE_KEY = 'hanzi-fr:review-mode'

const GRADES: { grade: Grade; label: string; cls: string }[] = [
  { grade: 1, label: 'À revoir', cls: 'bg-vermillon text-onfill' },
  { grade: 3, label: 'Difficile', cls: 'bg-accent text-onfill' },
  { grade: 4, label: 'Bien', cls: 'bg-jade text-onfill' },
  { grade: 5, label: 'Facile', cls: 'bg-ink text-onfill' },
]

/** Taille des caractères selon la longueur du mot (les chengyu ont 4 caractères ou plus). */
function hanziSize(len: number) {
  if (len <= 2) return 'text-7xl sm:text-8xl'
  if (len <= 3) return 'text-6xl'
  if (len <= 4) return 'text-5xl'
  return 'text-4xl'
}

function read<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T | null) ?? fallback
  } catch {
    return fallback
  }
}

/** Caractères du mot selon l'écriture choisie ; en mode « les deux », le traditionnel en dessous. */
function Hanzi({ w, script, colored }: { w: Word; script: Script; colored?: boolean }) {
  const main = mainForm(w, script)
  const other = otherForm(w, script)
  return (
    <span className="flex flex-col items-center gap-1">
      <Han text={main} p={w.pinyin} plain={!colored} className={`han ${hanziSize(main.length)} font-medium tracking-wide`} />
      {other && (
        <span className="han text-2xl text-muted" title="Traditionnel">
          <span className="mr-1.5 align-middle text-xs">繁</span>
          <Han text={other} p={w.pinyin} plain={!colored} />
        </span>
      )}
    </span>
  )
}

export function ReviewView({ words, deck, stats, settings, onGrade, onSkill, onOpenSettings, limit, onFinish }: Props) {
  // La file est figée au début de la session ; les cartes ratées sont remises à la fin.
  const [queue, setQueue] = useState<Word[]>(() => buildQueue(words, deck, stats, settings).slice(0, limit))
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(0)
  const [direction, setDirection] = useState<Direction>(() => read(DIR_KEY, 'zh-fr'))
  const [mode, setMode] = useState<Mode>(() => read(MODE_KEY, 'cards'))
  // Mode QCM : la carte a-t-elle été répondue ? (pour ne noter qu'une fois)
  const [answered, setAnswered] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(DIR_KEY, direction)
      localStorage.setItem(MODE_KEY, mode)
    } catch {
      /* ignore */
    }
  }, [direction, mode])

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
    next(g)
  }

  function next(g: Grade) {
    setRevealed(false)
    setAnswered(false)
    setDone((d) => d + 1)
    setQueue(([head, ...rest]) => (g < 3 ? [...rest, head] : rest))
  }

  // QCM : bonne réponse = « Bien », erreur = « À revoir » (la carte revient en fin de session)
  const [lastGrade, setLastGrade] = useState<Grade>(4)

  if (!current && onFinish) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="rounded-full bg-jade-soft p-5 text-jade">
          <PartyPopper size={40} />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Cartes révisées !</h2>
          <p className="mt-1 text-muted">
            {done} carte{done > 1 ? 's' : ''} dans cette séance. Place aux exercices.
          </p>
        </div>
        <button type="button" onClick={onFinish} className="w-full max-w-xs rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]">
          Continuer
        </button>
      </div>
    )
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
          className="w-full max-w-xs rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]"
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
      <Hanzi w={current} script={settings.script} colored={revealed} />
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
        <span className="flex items-center gap-1.5">
          <span className="flex overflow-hidden rounded-full border border-line bg-card text-xs font-semibold" role="group" aria-label="Mode de révision">
            {(['cards', 'qcm'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                disabled={answered}
                onClick={() => {
                  setMode(m)
                  setRevealed(false)
                }}
                className={`px-3 py-2 ${mode === m ? 'bg-ink text-onfill' : 'text-muted'}`}
              >
                {m === 'cards' ? 'Cartes' : 'QCM'}
              </button>
            ))}
          </span>
          <button
            type="button"
            disabled={answered}
            onClick={() => {
              setDirection((d) => (d === 'zh-fr' ? 'fr-zh' : 'zh-fr'))
              setRevealed(false)
            }}
            aria-label="Changer le sens"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 font-medium text-ink"
          >
            {direction === 'zh-fr' ? '汉→FR' : 'FR→汉'}
            <ArrowLeftRight size={14} />
          </button>
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${(done / (done + queue.length)) * 100}%` }}
        />
      </div>

      {mode === 'qcm' ? (
        <div className="mt-4 min-h-0 flex-1">
          <Suspense fallback={null}>
          <Exercise
            key={current.id + done}
            word={current}
            type={direction === 'zh-fr' ? 'meaning' : 'hanzi'}
            pool={words}
            settings={settings}
            onAnswer={(ok) => {
              const g: Grade = ok ? 4 : 1
              setAnswered(true)
              setLastGrade(g)
              onGrade(current.id, g)
              onSkill(direction === 'zh-fr' ? 'meaning' : 'hanzi', ok)
            }}
            onNext={() => next(lastGrade)}
          />
          </Suspense>
        </div>
      ) : (
        <>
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
              {isNew && <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-onfill">Nouveau</span>}
              <span className="rounded-full bg-paper px-2.5 py-0.5 text-muted">{wordLevelLabel(current, settings.system)}</span>
            </span>
            {direction === 'zh-fr' && <AudioButton text={current.hanzi} size="md" className="absolute top-3 right-3" />}

            {front}

            {revealed ? (
              <div className="flex flex-col items-center gap-2">
                <div className="h-px w-16 bg-line" />
                {direction === 'zh-fr' ? (
                  <>
                    <Pinyin p={current.pinyin} han={current.hanzi} className="text-2xl font-medium" />
                    <span className="text-lg leading-snug">{meanings}</span>
                  </>
                ) : (
                  <>
                    <Hanzi w={current} script={settings.script} colored />
                    <Pinyin p={current.pinyin} han={current.hanzi} className="text-2xl font-medium" />
                    <AudioButton text={current.hanzi} />
                  </>
                )}
                {current.alt?.map((a, i) => (
                  <span key={a.pinyin} className="text-sm text-muted">
                    <AudioButton text={`${current.hanzi}~${i + 2}`} label={`${current.hanzi} ${a.pinyin}`} size="xs" className="mr-1 align-middle" />
                    aussi <Pinyin p={a.pinyin} han={current.hanzi} className="font-medium" />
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
                className="h-full w-full rounded-2xl bg-ink text-lg font-semibold text-onfill transition active:scale-[0.98]"
              >
                Afficher la réponse
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

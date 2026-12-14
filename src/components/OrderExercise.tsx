import { Check, RotateCcw, Volume2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Script } from '../data/vocab'
import type { Example } from '../lib/examples'
import { shuffle } from '../lib/exercise'
import { audioSupported, speak } from '../lib/speech'
import { Han, Pinyin } from './Tones'
import { sfx } from '../lib/sfx'

interface Chip {
  key: number
  text: string
  p: string
  simp: string
}

export function OrderExercise({
  example,
  script,
  onAnswer,
  onNext,
}: {
  example: Example
  script: Script
  onAnswer: (correct: boolean) => void
  onNext: () => void
}) {
  const form = script === 'trad' ? 'trad' : 'simp'
  const last = example.tokens[example.tokens.length - 1]
  const end = last && !last.p ? last[form] : ''
  const chips: Chip[] = useMemo(
    () => example.tokens.filter((t) => t.p).map((t, key) => ({ key, text: t[form], p: t.p, simp: t.simp })),
    [example, form],
  )
  const target = chips.map((c) => c.simp).join('')
  const [bank, setBank] = useState<Chip[]>(() => {
    // mélange différent de la bonne réponse
    for (let i = 0; i < 20; i++) {
      const s = shuffle(chips)
      if (s.map((c) => c.simp).join('') !== target) return s
    }
    return shuffle(chips)
  })
  const [picked, setPicked] = useState<Chip[]>([])
  const [result, setResult] = useState<boolean | null>(null)

  function pick(c: Chip) {
    const nextBank = bank.filter((x) => x.key !== c.key)
    const nextPicked = [...picked, c]
    setBank(nextBank)
    setPicked(nextPicked)
    if (!nextBank.length) {
      const ok = nextPicked.map((x) => x.simp).join('') === target
      setResult(ok)
      sfx.answer(ok)
      onAnswer(ok)
      if (ok && audioSupported) speak(example.simp, 0.8)
    }
  }

  const chipCls = 'flex flex-col items-center rounded-2xl border-2 px-2.5 py-1.5 transition active:scale-95'

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="text-sm text-muted">Remettez les mots dans l'ordre :</p>
        <p className="mt-1 font-display text-2xl leading-snug font-semibold">{example.fr}</p>

        {/* Réponse en construction */}
        <div
          className={`mt-4 flex min-h-[4.75rem] flex-wrap content-start items-end gap-1.5 rounded-3xl border-2 border-dashed p-2.5 ${
            result === null ? 'border-line bg-card' : result ? 'border-jade bg-jade-soft' : 'border-vermillon/60 bg-vermillon/5'
          }`}
        >
          {picked.map((c) => (
            <button
              key={c.key}
              type="button"
              disabled={result !== null}
              onClick={() => {
                setPicked((p) => p.filter((x) => x.key !== c.key))
                setBank((b) => [...b, c])
              }}
              className={`${chipCls} border-line bg-card`}
            >
              <Han text={c.text} p={c.p} className="han text-2xl leading-tight" />
              <Pinyin p={c.p} han={c.simp} className="text-xs" />
            </button>
          ))}
          {picked.length > 0 && end && <span className="han pb-3 text-2xl text-muted">{end}</span>}
          {!picked.length && <span className="self-center px-2 text-sm text-muted">Touchez les mots ci-dessous dans le bon ordre.</span>}
        </div>

        {/* Mots disponibles */}
        {result === null && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {bank.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => pick(c)}
                className={`${chipCls} border-line bg-card shadow-sm`}
              >
                <Han text={c.text} p={c.p} className="han text-2xl leading-tight" />
                <Pinyin p={c.p} han={c.simp} className="text-xs" />
              </button>
            ))}
          </div>
        )}
        {result === null && picked.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setBank((b) => [...b, ...picked])
              setPicked([])
            }}
            className="mx-auto mt-3 flex items-center gap-1.5 text-sm font-medium text-muted"
          >
            <RotateCcw size={14} /> Recommencer
          </button>
        )}
      </div>

      {result !== null && (
        <div className={`animate-pop mt-3 shrink-0 rounded-3xl p-4 ${result ? 'bg-jade-soft' : 'bg-vermillon/10'}`} role="status">
          <div className={`mb-2 flex items-center gap-2 font-semibold ${result ? 'text-jade' : 'text-vermillon'}`}>
            {result ? <Check size={20} /> : <X size={20} />}
            {result ? 'Bravo ! 很好' : 'Pas tout à fait. La bonne phrase :'}
          </div>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="han text-2xl leading-snug">
                {example.tokens.map((t, i) => (t.p ? <Han key={i} text={t[form]} p={t.p} /> : <span key={i}>{t[form]}</span>))}
              </p>
              <p className="text-sm">
                {example.tokens
                  .filter((t) => t.p)
                  .map((t, i) => (
                    <span key={i}>
                      {i > 0 && ' '}
                      <Pinyin p={t.p} han={t.simp} />
                    </span>
                  ))}
              </p>
            </div>
            {audioSupported && (
              <button
                type="button"
                aria-label="Écouter la phrase"
                onClick={() => speak(example.simp, 0.75)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-accent active:scale-90"
              >
                <Volume2 size={19} />
              </button>
            )}
          </div>
          <button
            type="button"
            autoFocus
            onClick={onNext}
            className={`mt-3 w-full rounded-2xl py-3.5 font-semibold text-onfill ${result ? 'bg-jade' : 'bg-ink'}`}
          >
            Continuer
          </button>
        </div>
      )}
    </div>
  )
}

import { Check, Volume2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Word } from '../data/vocab'
import type { Example } from '../lib/examples'
import { clozeChoices, type Choice } from '../lib/exercise'
import type { Settings } from '../lib/settings'
import { audioSupported, speak } from '../lib/speech'
import { Choices } from './Exercise'
import { Han, Pinyin } from './Tones'
import { sfx } from '../lib/sfx'

/** Phrase à trous : la phrase d'exemple avec le mot masqué, sa traduction, 4 choix. */
export function ClozeExercise({
  word,
  example,
  pool,
  settings,
  grammar,
  onAnswer,
  onNext,
}: {
  word?: Word
  example: Example
  pool?: Word[]
  settings: Settings
  /** Exercice de grammaire : mot masqué, choix et rappel de la règle fournis */
  grammar?: { target: string; choices: Choice[]; note: string }
  onAnswer: (ok: boolean) => void
  onNext: () => void
}) {
  const form = settings.script === 'trad' ? 'trad' : 'simp'
  const choices = useMemo(
    () => grammar?.choices ?? clozeChoices(word!, pool ?? [], settings.system, settings.script, example.simp),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [picked, setPicked] = useState<Choice | null>(null)
  const done = picked !== null
  const ok = picked?.correct ?? false
  const target = grammar?.target ?? word?.hanzi ?? ''
  const blank = example.tokens.findIndex((t) => t.simp === target)

  function pick(c: Choice) {
    if (done) return
    setPicked(c)
    sfx.answer(c.correct)
    onAnswer(c.correct)
    if (c.correct && audioSupported) speak(example.simp, 0.8)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="animate-pop flex min-h-0 flex-1 flex-col justify-center gap-4 overflow-y-auto rounded-3xl border border-line bg-card px-5 py-6 shadow-sm">
        <p className="text-center text-sm font-medium text-muted">Complétez la phrase</p>
        <p className="han text-center text-3xl leading-relaxed">
          {example.tokens.map((t, i) =>
            i === blank ? (
              <span
                key={i}
                className={`mx-0.5 inline-block min-w-[1.4em] rounded-lg border-b-4 px-1 text-center ${
                  !done ? 'border-accent text-transparent' : 'border-jade bg-jade-soft text-jade'
                }`}
                style={{ minWidth: `${[...t[form]].length * 1.05 + 0.4}em` }}
              >
                {done ? t[form] : '＿'}
              </span>
            ) : t.p ? (
              <Han key={i} text={t[form]} p={t.p} plain={!done} />
            ) : (
              <span key={i}>{t[form]}</span>
            ),
          )}
        </p>
        <p className="text-center text-lg leading-snug">{example.fr}</p>
      </div>

      <div className="mt-3 shrink-0">
        <Choices han choices={choices} onPick={pick} done={done} />
      </div>

      {done && (
        <div className={`animate-pop mt-3 shrink-0 rounded-3xl p-4 ${ok ? 'bg-jade-soft' : 'bg-vermillon/10'}`} role="status">
          <div className={`mb-1 flex items-center gap-2 font-semibold ${ok ? 'text-jade' : 'text-vermillon'}`}>
            {ok ? <Check size={20} /> : <X size={20} />}
            {ok ? 'Bravo ! 很好' : 'Pas tout à fait'}
          </div>
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 text-sm">
              {example.tokens
                .filter((t) => t.p)
                .map((t, i) => (
                  <span key={i}>
                    {i > 0 && ' '}
                    <Pinyin p={t.p} han={t.simp} className={t.simp === target ? 'font-semibold' : undefined} />
                  </span>
                ))}
              {word && (
                <span className="mt-1 block">
                  <b className="han text-base">{word.hanzi}</b> : {word.fr.slice(0, 3).join(', ')}
                </span>
              )}
              {grammar && <span className="mt-1 block text-ink/80">{grammar.note}</span>}
            </p>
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
          <button type="button" autoFocus onClick={onNext} className={`mt-3 w-full rounded-2xl py-3.5 font-semibold text-onfill ${ok ? 'bg-jade' : 'bg-ink'}`}>
            Continuer
          </button>
        </div>
      )}
    </div>
  )
}

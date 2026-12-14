import { Check, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { mainForm, type Word } from '../data/vocab'
import { classifiersOf, measure, measureChoices, yiBefore } from '../lib/classifiers'
import type { Choice } from '../lib/exercise'
import type { Settings } from '../lib/settings'
import { AudioButton } from './AudioButton'
import { Choices } from './Exercise'
import { Han, Pinyin } from './Tones'
import { sfx } from '../lib/sfx'

/** Classificateurs : « 一 ＿ 书 », choisir le bon 量词. */
export function MeasureExercise({ word, settings, onAnswer, onNext }: { word: Word; settings: Settings; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const { answer, choices } = useMemo(() => measureChoices(word), [word])
  const [picked, setPicked] = useState<Choice | null>(null)
  const done = picked !== null
  const ok = picked?.correct ?? false
  const m = measure(answer)
  const others = classifiersOf(word.id).filter((c) => c !== answer)
  const yi = m ? yiBefore(m.pinyin) : 'yī'

  return (
    <div className="flex h-full flex-col">
      <div className="animate-pop flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto rounded-3xl border border-line bg-card px-5 py-6 text-center shadow-sm">
        <p className="text-sm font-medium text-muted">Quel classificateur ?</p>
        <p className="han flex items-end gap-1.5 text-5xl leading-tight">
          <span>一</span>
          <span
            className={`inline-block min-w-[1.2em] rounded-lg border-b-4 px-1 ${
              !done ? 'border-accent text-transparent' : 'border-jade bg-jade-soft text-jade'
            }`}
          >
            {done ? answer : '＿'}
          </span>
          <Han text={mainForm(word, settings.script)} p={word.pinyin} />
        </p>
        <p className="text-lg">
          {done ? yi : 'yī'} {done && m ? <Pinyin p={m.pinyin} han={answer} className="font-semibold" /> : '___'} <Pinyin p={word.pinyin} han={word.hanzi} />
        </p>
        <p className="text-muted">{word.fr.slice(0, 2).join(', ')}</p>
      </div>

      <div className="mt-3 shrink-0">
        <Choices
          han
          choices={choices}
          done={done}
          onPick={(c) => {
            if (done) return
            setPicked(c)
            sfx.answer(c.correct)
            onAnswer(c.correct)
          }}
        />
      </div>

      {done && (
        <div className={`animate-pop mt-3 shrink-0 rounded-3xl p-4 ${ok ? 'bg-jade-soft' : 'bg-vermillon/10'}`} role="status">
          <div className={`mb-1 flex items-center gap-2 font-semibold ${ok ? 'text-jade' : 'text-vermillon'}`}>
            {ok ? <Check size={20} /> : <X size={20} />}
            {ok ? 'Bravo ! 很好' : 'Pas tout à fait'}
          </div>
          <div className="flex items-start gap-3">
            <p className="min-w-0 flex-1 text-sm leading-snug">
              <b className="han text-base">{answer}</b> {m?.pinyin} : {m?.usage}
              {others.length > 0 && (
                <span className="mt-1 block text-muted">
                  On dit aussi : <span className="han text-ink">{others.join('、')}</span>
                </span>
              )}
            </p>
            <AudioButton text={`一${answer}${word.hanzi}`} size="sm" className="bg-card" />
          </div>
          <button type="button" autoFocus onClick={onNext} className={`mt-3 w-full rounded-2xl py-3.5 font-semibold text-onfill ${ok ? 'bg-jade' : 'bg-ink'}`}>
            Continuer
          </button>
        </div>
      )}
    </div>
  )
}

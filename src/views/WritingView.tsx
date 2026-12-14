import { Brush, Play, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Word } from '../data/vocab'
import { practiceWords } from '../lib/modes'
import type { ProgressData, Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import { shuffle } from '../lib/shuffle'
import type { Deck } from '../lib/storage'
import { Session, type Question } from './PracticeView'
import { WriteView } from './WriteView'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  progress: ProgressData
  initialText?: string
  onResult: (skill: Skill, correct: boolean) => void
}

const SESSION = 10

/** Onglet « Écriture » : tracé libre avec modèle, ou entraînement de mémoire. */
export function WritingView({ words, deck, settings, progress, initialText, onResult }: Props) {
  const [mode, setMode] = useState<'trace' | 'memory'>('trace')
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const { candidates, studied } = useMemo(() => practiceWords(words, deck, settings), [words, deck, settings])
  const stat = progress.skills.writing
  const rate = stat && stat.total ? Math.round((stat.correct / stat.total) * 100) : null

  const start = () => {
    const picked = shuffle(candidates.slice(0, Math.max(SESSION * 3, 20))).slice(0, SESSION)
    setQuestions(picked.map((word) => ({ word, type: 'writing' as const })))
  }

  if (questions) {
    return (
      <Session
        key={questions.map((q) => q.word.id).join()}
        mode="writing"
        questions={questions}
        words={words}
        settings={settings}
        onResult={onResult}
        onExit={() => setQuestions(null)}
        onRestart={start}
      />
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mx-auto w-full max-w-md shrink-0 px-4 pt-3">
        <div className="grid grid-cols-2 rounded-2xl bg-line/60 p-1" role="tablist" aria-label="Type d’écriture">
          {(
            [
              ['trace', 'Tracer avec modèle'],
              ['memory', 'De mémoire'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={`rounded-xl py-2 text-sm font-semibold transition ${mode === id ? 'bg-card text-vermillon shadow-sm' : 'text-muted'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'trace' ? (
        <div className="min-h-0 flex-1">
          <WriteView words={words} deck={deck} settings={settings} initialText={initialText} reserve={470} />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-md flex-1 overflow-y-auto px-4 pt-4 pb-6">
          <div className="rounded-3xl bg-card p-5 text-center shadow-sm ring-1 ring-line">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-vermillon/12 text-vermillon">
              <Brush size={28} />
            </span>
            <h2 className="mt-3 font-display text-2xl font-semibold">Écrire de mémoire</h2>
            <p className="mt-1 text-muted">
              On vous donne le sens et le pinyin, vous tracez le caractère sans modèle. Un indice apparaît si vous bloquez.
            </p>
            <p className="mt-3 text-sm text-muted">
              {studied ? `${SESSION} mots parmi vos ${candidates.length.toLocaleString('fr-FR')} mots étudiés, les plus fragiles d’abord.` : `${SESSION} mots parmi les premiers de votre niveau.`}
            </p>
            {rate != null && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-jade-soft px-3 py-1 text-sm font-semibold text-jade">
                <Trophy size={14} /> {rate} % de réussite
              </p>
            )}
            <button type="button" onClick={start} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-vermillon py-3.5 font-semibold text-onfill active:scale-[0.98]">
              <Play size={18} fill="currentColor" /> Commencer : {SESSION} caractères
            </button>
          </div>
          <button type="button" onClick={() => setMode('trace')} className="mt-3 w-full py-2 text-sm font-medium text-muted">
            Plutôt m’entraîner avec le modèle
          </button>
        </div>
      )}
    </div>
  )
}

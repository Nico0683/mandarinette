import { ArrowLeft, Check, ChevronRight, Lightbulb, Play, Trophy, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ClozeExercise } from '../components/ClozeExercise'
import { OrderExercise } from '../components/OrderExercise'
import { Han, Pinyin } from '../components/Tones'
import { forgetBack, goBack, pushBack } from '../lib/backstack'
import type { Example } from '../lib/examples'
import { grammarReady, LEVEL_TITLES, loadGrammar, loadGrammarScores, pointQuiz, saveGrammarScore, type GrammarPoint, type GrammarQuestion } from '../lib/grammar'
import type { Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import { audioSupported, speak } from '../lib/speech'
import { sfx } from '../lib/sfx'

interface Props {
  settings: Settings
  onResult: (skill: Skill, ok: boolean) => void
  /** Série mélangée dans « Pratiquer » */
  onPractice: () => void
}

/** Onglet Grammaire 语法 : fiches courtes en français, exemples et exercices par point. */
export function GrammarView({ settings, onResult, onPractice }: Props) {
  const [points, setPoints] = useState(grammarReady)
  const [error, setError] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [quiz, setQuiz] = useState<GrammarQuestion[] | null>(null)
  const [scores, setScores] = useState(loadGrammarScores)
  useEffect(() => {
    if (!points) loadGrammar().then(setPoints, () => setError(true))
  }, [points])

  const point = points?.find((g) => g.id === openId)
  // Bouton « retour » du téléphone : quitte le quiz, puis la fiche
  const handlers = useRef<(() => void)[]>([])
  const push = (h: () => void) => {
    handlers.current.push(h)
    pushBack(h)
  }
  useEffect(() => () => handlers.current.forEach(forgetBack), [])
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [openId, quiz])
  const open = (id: string) => {
    push(() => setOpenId(null))
    setOpenId(id)
  }
  const startQuiz = (g: GrammarPoint) => {
    push(() => setQuiz(null))
    setQuiz(pointQuiz(g))
  }
  const levels = useMemo(() => [...new Set(points?.map((g) => g.level) ?? [])].sort(), [points])
  const done = points?.filter((g) => (scores[g.id] ?? 0) >= 0.8).length ?? 0

  return (
    <div ref={scroller} className={`mx-auto h-full max-w-md px-4 pt-3 ${quiz ? '' : 'overflow-y-auto pb-6'}`}>
      {point && !quiz && (
        <button type="button" onClick={() => goBack()} className="mb-2 flex items-center gap-1.5 text-sm font-medium text-accent">
          <ArrowLeft size={16} /> Tous les points
        </button>
      )}
      {!points ? (
        <p className="py-8 text-center text-muted">{error ? 'Indisponible hors connexion pour le moment.' : 'Chargement…'}</p>
      ) : point && quiz ? (
        <Quiz
          key={quiz.map((q) => q.example.simp).join()}
          questions={quiz}
          settings={settings}
          onResult={(ok) => onResult('grammar', ok)}
          onDone={(ratio) => {
            saveGrammarScore(point.id, ratio)
            setScores(loadGrammarScores())
          }}
          onRestart={() => setQuiz(pointQuiz(point))}
          onExit={() => goBack()}
        />
      ) : point ? (
        <PointSheet point={point} settings={settings} score={scores[point.id]} onQuiz={() => startQuiz(point)} />
      ) : (
        <>
          <p className="mb-3 text-sm leading-relaxed text-muted">
            Les structures essentielles du HSK 1 à 4, expliquées en français, avec des exemples à écouter et des exercices. Un point est validé ✓ à 80 % de réussite.
          </p>
          <button type="button" onClick={onPractice} className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3 font-semibold text-onfill">
            <Play size={17} fill="currentColor" /> Série mélangée : 10 questions
          </button>
          <p className="mb-2 text-center text-xs text-muted">
            {done} / {points.length} points validés
          </p>
          {levels.map((l) => (
            <section key={l} className="mb-5">
              <h3 className="mb-2 flex items-baseline justify-between text-xs font-semibold tracking-wide text-muted uppercase">
                <span>
                  HSK {l} · {LEVEL_TITLES[l]}
                </span>
              </h3>
              <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
                {points
                  .filter((g) => g.level === l)
                  .map((g) => {
                    const s = scores[g.id]
                    return (
                      <li key={g.id}>
                        <button type="button" onClick={() => open(g.id)} className="flex w-full items-center gap-3 px-3 py-3 text-left active:bg-paper">
                          <span className="han w-20 shrink-0 text-center text-lg leading-tight text-accent">{g.zh}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm leading-snug font-medium">{g.title}</span>
                            {s !== undefined && <span className="text-xs text-muted">meilleur score : {Math.round(s * 100)} %</span>}
                          </span>
                          {s !== undefined && s >= 0.8 ? (
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-jade text-onfill">
                              <Check size={15} strokeWidth={3} />
                            </span>
                          ) : (
                            <ChevronRight size={18} className="shrink-0 text-muted" />
                          )}
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  )
}

function PointSheet({ point, settings, score, onQuiz }: { point: GrammarPoint; settings: Settings; score?: number; onQuiz: () => void }) {
  return (
    <div className="pb-6">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">HSK {point.level}</p>
      <h2 className="font-display text-2xl leading-tight font-semibold">{point.title}</h2>
      <div className="mt-3 rounded-2xl bg-lune px-4 py-3">
        <p className="text-xs font-semibold text-accent">Structure</p>
        <p className="han mt-0.5 text-lg leading-snug">{point.pattern}</p>
      </div>
      <p className="mt-3 leading-relaxed">{point.text}</p>
      <div className="mt-3 flex gap-2 rounded-2xl border border-line bg-card px-3 py-2.5 text-sm">
        <Lightbulb size={18} className="mt-0.5 shrink-0 text-accent" />
        <p className="leading-relaxed">{point.tip}</p>
      </div>

      <h3 className="mt-5 mb-1 text-xs font-semibold tracking-wide text-muted uppercase">Exemples</h3>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-card px-3">
        {point.ex.map((e) => (
          <li key={e.id} className="py-3">
            <ExampleLine ex={e} mark={e.blank} settings={settings} />
          </li>
        ))}
      </ul>

      <button type="button" onClick={onQuiz} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
        <Play size={17} fill="currentColor" /> S’entraîner sur ce point
      </button>
      {score !== undefined && <p className="mt-2 text-center text-xs text-muted">Meilleur score : {Math.round(score * 100)} %</p>}
    </div>
  )
}

function ExampleLine({ ex, mark, settings }: { ex: Example; mark: string | null; settings: Settings }) {
  const form = settings.script === 'trad' ? 'trad' : 'simp'
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <p className="han text-xl leading-relaxed">
          {ex.tokens.map((t, i) =>
            t.p ? (
              <span key={i} className={t.simp === mark ? 'rounded-md bg-accent-soft px-0.5 font-semibold' : undefined}>
                <Han text={t[form]} p={t.p} />
              </span>
            ) : (
              <span key={i}>{t[form]}</span>
            ),
          )}
        </p>
        <p className="text-sm">
          {ex.tokens
            .filter((t) => t.p)
            .map((t, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <Pinyin p={t.p} han={t.simp} className={t.simp === mark ? 'font-semibold' : undefined} />
              </span>
            ))}
        </p>
        <p className="mt-0.5 text-[15px] text-ink/80">{ex.fr}</p>
      </div>
      {audioSupported && (
        <button
          type="button"
          aria-label="Écouter la phrase"
          onClick={() => speak(ex.simp, 0.75)}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent active:scale-90"
        >
          <Volume2 size={18} />
        </button>
      )}
    </div>
  )
}

/** Suite de questions (phrases à trous et phrases à remettre en ordre) */
export function Quiz({
  questions,
  settings,
  onResult,
  onDone,
  onRestart,
  onExit,
  onContinue,
}: {
  questions: GrammarQuestion[]
  settings: Settings
  onResult: (ok: boolean) => void
  onDone?: (ratio: number) => void
  onRestart: () => void
  onExit: () => void
  /** Dans la séance du jour : un seul bouton « Continuer » à la fin */
  onContinue?: () => void
}) {
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const q = questions[i]
  const answer = (ok: boolean) => {
    const next = [...answers, ok]
    setAnswers(next)
    sfx.answer(ok)
    onResult(ok)
    if (next.length === questions.length) onDone?.(next.filter(Boolean).length / questions.length)
  }

  if (!q) {
    const score = answers.filter(Boolean).length
    const missed = questions.filter((_, k) => !answers[k])
    return (
      <div className="flex h-full flex-col items-center overflow-y-auto pt-6 pb-6 text-center">
        <div className="rounded-full bg-accent-soft p-5 text-accent">
          <Trophy size={40} />
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold">
          {score} / {questions.length}
        </h2>
        <p className="text-muted">{score === questions.length ? 'Parfait, 太棒了 !' : score >= questions.length * 0.8 ? (onDone ? 'Point validé, bravo !' : 'Très bien, continuez !') : 'Relisez la fiche et réessayez.'}</p>
        {missed.length > 0 && (
          <ul className="mt-5 w-full divide-y divide-line rounded-2xl border border-line bg-card px-3 text-left">
            {missed.map((m, k) => (
              <li key={k} className="py-3">
                <p className="mb-1 text-xs text-muted">{m.point.title}</p>
                <ExampleLine ex={m.example} mark={m.cloze?.target ?? null} settings={settings} />
              </li>
            ))}
          </ul>
        )}
        {onContinue ? (
          <button type="button" onClick={onContinue} className="mt-6 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
            Continuer
          </button>
        ) : (
          <div className="mt-6 grid w-full grid-cols-2 gap-2">
            <button type="button" onClick={onExit} className="rounded-2xl border border-line bg-card py-3.5 font-semibold">
              Retour
            </button>
            <button type="button" onClick={onRestart} className="rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
              Recommencer
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col pb-3">
      <div className="mb-3 flex items-center gap-3">
        {!onContinue && (
          <button type="button" onClick={onExit} aria-label="Quitter l'exercice" className="rounded-full p-1 text-muted">
            <X size={22} />
          </button>
        )}
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-mandarine transition-all" style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm text-muted">
          {i + 1}/{questions.length}
        </span>
      </div>
      {/* Le titre du point peut contenir la réponse (« Avoir, il y a : 有 ») : affiché après la réponse */}
      <p className="mb-2 text-xs font-medium text-muted">{answers.length > i ? q.point.title : `Grammaire · HSK ${q.point.level}`}</p>
      <div className="min-h-0 flex-1">
        {q.cloze ? (
          <ClozeExercise key={i} example={q.example} settings={settings} grammar={q.cloze} onAnswer={answer} onNext={() => setI((n) => n + 1)} />
        ) : (
          <OrderExercise key={i} example={q.example} script={settings.script} onAnswer={answer} onNext={() => setI((n) => n + 1)} />
        )}
      </div>
    </div>
  )
}

import { BookOpen, Check, Flame, Loader2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { GoalRing } from '../components/GoalRing'
import { Rich } from '../components/Rich'
import type { Word } from '../data/vocab'
import { cultureImage, loadCulture, loadCultureScores, type CultureLesson } from '../lib/culture'
import { loadGrammar, mixedQuiz, type GrammarQuestion } from '../lib/grammar'
import { practiceWords } from '../lib/modes'
import { dayKey, streak, type ProgressData, type Skill } from '../lib/progress'
import { markDaily } from '../lib/daily'
import { buildQueue } from '../lib/queue'
import type { Settings } from '../lib/settings'
import { shuffle } from '../lib/shuffle'
import type { Grade } from '../lib/sm2'
import type { DailyStats, Deck } from '../lib/storage'
import { Quiz } from './GrammarView'
import { Session, type Question } from './PracticeView'
import { ReviewView } from './ReviewView'
import { sfx } from '../lib/sfx'

type Step = 'review' | 'practice' | 'grammar' | 'culture' | 'done'
const LABELS: Record<Exclude<Step, 'done'>, string> = { review: 'Cartes', practice: 'Exercices', grammar: 'Grammaire', culture: 'Culture' }
const REVIEW_MAX = 15
const PRACTICE_N = 6
const GRAMMAR_N = 3
interface Props {
  words: Word[]
  deck: Deck
  stats: DailyStats
  settings: Settings
  progress: ProgressData
  onGrade: (id: string, g: Grade) => void
  onSkill: (skill: Skill, ok: boolean) => void
  onResult: (skill: Skill, ok: boolean) => void
  onLesson: (id: string) => void
  onExit: () => void
}

/** Séance du jour : quelques cartes, des exercices variés, un peu de grammaire et une question de culture. */
export function DailyView({ words, deck, stats, settings, progress, onGrade, onSkill, onResult, onLesson, onExit }: Props) {
  // Étapes fixées au lancement
  const [steps] = useState<Step[]>(() => {
    const due = buildQueue(words, deck, stats, settings).length
    return [...(due ? (['review'] as Step[]) : []), 'practice', 'grammar', 'culture', 'done']
  })
  const [k, setK] = useState(0)
  const step = steps[k]
  const next = () => setK((n) => n + 1)
  const [score, setScore] = useState({ ok: 0, total: 0 })
  const count = (s: Skill, ok: boolean) => {
    setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), total: x.total + 1 }))
    onResult(s, ok)
  }

  useEffect(() => {
    if (step === 'done') markDaily()
  }, [step])

  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      {step !== 'done' && (
        <div className="flex items-center gap-2 px-4 pt-2.5">
          <button type="button" onClick={onExit} aria-label="Quitter la séance" className="rounded-full p-1 text-muted">
            <X size={22} />
          </button>
          <ol className="flex flex-1 gap-1.5">
            {steps
              .filter((s) => s !== 'done')
              .map((s, i) => (
                <li
                  key={s}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1 text-[11px] font-semibold ${
                    i < k ? 'bg-jade-soft text-jade' : i === k ? 'bg-accent text-onfill' : 'bg-line/60 text-muted'
                  }`}
                >
                  {i < k && <Check size={12} strokeWidth={3} />}
                  {LABELS[s as Exclude<Step, 'done'>]}
                </li>
              ))}
          </ol>
        </div>
      )}
      <div className="min-h-0 flex-1">
        {step === 'review' && (
          <ReviewView words={words} deck={deck} stats={stats} settings={settings} onGrade={onGrade} onSkill={onSkill} onOpenSettings={() => {}} limit={REVIEW_MAX} onFinish={next} />
        )}
        {step === 'practice' && <PracticeStep words={words} deck={deck} settings={settings} onResult={count} onNext={next} onExit={onExit} />}
        {step === 'grammar' && <GrammarStep settings={settings} onResult={(ok) => count('grammar', ok)} onNext={next} onExit={onExit} />}
        {step === 'culture' && <CultureStep onResult={(ok) => count('culture', ok)} onLesson={onLesson} onNext={next} />}
        {step === 'done' && <Done progress={progress} settings={settings} score={score} onExit={onExit} />}
      </div>
    </div>
  )
}

function PracticeStep({ words, deck, settings, onResult, onNext, onExit }: { words: Word[]; deck: Deck; settings: Settings; onResult: (s: Skill, ok: boolean) => void; onNext: () => void; onExit: () => void }) {
  // Questions variées sur les mots les plus fragiles
  const [questions] = useState<Question[]>(() => {
    const { candidates } = practiceWords(words, deck, settings)
    // Pas d'oral dans la séance : on peut la faire partout, même dans les transports
    const types: Skill[] = shuffle(['meaning', 'hanzi', 'tone', 'pinyin', 'writing'])
    return shuffle(candidates.slice(0, 20))
      .slice(0, PRACTICE_N)
      .map((word, i) => ({ word, type: types[i % types.length] }))
  })
  return <Session mode="mix" label="Exercices" questions={questions} words={words} settings={settings} onResult={onResult} onExit={onExit} onRestart={onNext} onContinue={onNext} />
}

function GrammarStep({ settings, onResult, onNext, onExit }: { settings: Settings; onResult: (ok: boolean) => void; onNext: () => void; onExit: () => void }) {
  const [quiz, setQuiz] = useState<GrammarQuestion[] | null>(null)
  useEffect(() => {
    const max = settings.theme ? 2 : Math.min(4, Math.max(...settings.levels))
    loadGrammar().then((points) => setQuiz(mixedQuiz(points, max, GRAMMAR_N)), onNext)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!quiz) return <Loading />
  return (
    <div className="h-full px-4 pt-3">
      <Quiz questions={quiz} settings={settings} onResult={onResult} onRestart={onNext} onExit={onExit} onContinue={onNext} />
    </div>
  )
}

function CultureStep({ onResult, onLesson, onNext }: { onResult: (ok: boolean) => void; onLesson: (id: string) => void; onNext: () => void }) {
  const [pick, setPick] = useState<{ lesson: CultureLesson; q: CultureLesson['quiz'][number]; order: number[] } | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  useEffect(() => {
    loadCulture().then(({ lessons }) => {
      // De préférence une leçon pas encore faite
      const scores = loadCultureScores()
      const fresh = lessons.filter((l) => scores[l.id] === undefined)
      const lesson = shuffle(fresh.length ? fresh : lessons)[0]
      const q = shuffle(lesson.quiz)[0]
      setPick({ lesson, q, order: shuffle(q.c.map((_, i) => i)) })
    }, onNext)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ok = useMemo(() => pick && picked === pick.q.a, [pick, picked])
  if (!pick) return <Loading />
  const { lesson, q, order } = pick
  return (
    <div className="h-full overflow-y-auto px-4 pt-3 pb-6">
      <div className="overflow-hidden rounded-3xl border border-line bg-card">
        <img src={cultureImage(lesson.img)} alt="" className="aspect-[8/3] w-full object-cover" />
        <div className="p-4">
          <p className="text-xs font-medium text-muted">
            Culture · {lesson.title} <span className="han">{lesson.zh}</span>
          </p>
          <p className="mt-1 mb-3 font-medium">
            <Rich text={q.q} />
          </p>
          <div className="space-y-2">
            {order.map((i) => {
              const state = picked === null ? 'idle' : i === q.a ? 'right' : i === picked ? 'wrong' : 'dim'
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(i)
                    sfx.answer(i === q.a)
                    onResult(i === q.a)
                  }}
                  className={`w-full rounded-2xl border-2 px-3 py-2.5 text-left ${
                    state === 'right' ? 'border-jade bg-jade-soft text-jade' : state === 'wrong' ? 'border-vermillon bg-vermillon/10 text-vermillon' : state === 'dim' ? 'border-line opacity-50' : 'border-line bg-paper'
                  }`}
                >
                  <Rich text={q.c[i]} />
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <div className="animate-pop mt-3">
              <p className="text-sm leading-relaxed">
                <b>{ok ? 'Bravo !' : 'Presque !'}</b> <Rich text={q.why} />
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => onLesson(lesson.id)} className="flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-card py-3 text-sm font-semibold">
                  <BookOpen size={16} /> Lire la leçon
                </button>
                <button type="button" onClick={onNext} className="rounded-2xl bg-ink py-3 font-semibold text-onfill">
                  Terminer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Done({ progress, settings, score, onExit }: { progress: ProgressData; settings: Settings; score: { ok: number; total: number }; onExit: () => void }) {
  const today = progress.activity[dayKey()] ?? 0
  const series = streak(progress.activity)
  useEffect(() => {
    sfx.fanfare()
  }, [])
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <GoalRing done={today} goal={settings.dailyGoal} size={96} />
      <div>
        <h2 className="font-display text-2xl font-semibold">Séance terminée !</h2>
        <p className="han text-lg text-accent">做得好！</p>
        <p className="mt-1 text-muted">
          {score.total ? `${score.ok} bonne${score.ok > 1 ? 's' : ''} réponse${score.ok > 1 ? 's' : ''} sur ${score.total}. ` : ''}
          {today >= settings.dailyGoal ? 'Objectif du jour atteint.' : `Encore ${settings.dailyGoal - today} pour l’objectif du jour.`}
        </p>
        {series > 0 && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">
            <Flame size={15} /> {series} jour{series > 1 ? 's' : ''} de suite
          </p>
        )}
      </div>
      <button type="button" onClick={onExit} className="w-full max-w-xs rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]">
        Retour à l’accueil
      </button>
    </div>
  )
}

function Loading() {
  return (
    <p className="flex items-center justify-center gap-2 p-8 text-muted">
      <Loader2 size={18} className="animate-spin" /> Préparation…
    </p>
  )
}

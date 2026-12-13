import { ArrowLeft, Brush, Loader2, Puzzle, Ear, Ruler, BookText, Keyboard, Languages, Mic, PenLine, Shuffle, Sparkles, TextCursorInput, Trophy, X, type LucideIcon } from 'lucide-react'
import { Han, Pinyin } from '../components/Tones'
import { useEffect, useMemo, useState } from 'react'
import { Exercise } from '../components/Exercise'
import { OrderExercise } from '../components/OrderExercise'
import { ClozeExercise } from '../components/ClozeExercise'
import { MeasureExercise } from '../components/MeasureExercise'
import { countableNouns, loadClassifiers } from '../lib/classifiers'
import { loadGrammar, mixedQuiz, type GrammarQuestion } from '../lib/grammar'
import { Quiz } from './GrammarView'
import { clozeable, pickSentences } from '../lib/sentences'
import type { Example } from '../lib/examples'
import { getThemes, levelLabel, levelOf, mainForm, type Word } from '../data/vocab'
import { shuffle } from '../lib/exercise'
import { recordSupported } from '../lib/record'
import { SKILLS, type ProgressData, type Skill } from '../lib/progress'
import { inScope } from '../lib/queue'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'
import { WriteView } from './WriteView'
import { addWords, HARD, useLists } from '../lib/lists'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  progress: ProgressData
  onResult: (skill: Skill, correct: boolean) => void
  /** Mot à tracer en arrivant (depuis le dictionnaire) */
  writeText?: string
  /** Exercice à lancer en arrivant */
  autoStart?: string
  /** Liste de mots sur laquelle s'entraîner (Mes listes) */
  focus?: { name: string; ids: string[] }
}

type Mode = Skill | 'mix'

const MODES: { id: Mode; title: string; desc: string; icon: LucideIcon }[] = [
  { id: 'meaning', title: 'QCM · Sens', desc: '汉字 → français', icon: Languages },
  { id: 'hanzi', title: 'QCM · Caractères', desc: 'français → 汉字', icon: Sparkles },
  { id: 'tone', title: 'QCM · Tons', desc: 'trouver le bon pinyin', icon: Ear },
  { id: 'pinyin', title: 'Pinyin au clavier', desc: 'écrire la prononciation', icon: Keyboard },
  { id: 'oral', title: 'Oral', desc: 'prononcer au micro', icon: Mic },
  { id: 'writing', title: 'Écriture', desc: 'tracer de mémoire', icon: PenLine },
  { id: 'order', title: 'Phrases en ordre', desc: 'remettre les mots', icon: Puzzle },
  { id: 'cloze', title: 'Phrases à trous', desc: 'trouver le mot manquant', icon: TextCursorInput },
  { id: 'measure', title: 'Classificateurs', desc: '一本书, 一只猫…', icon: Ruler },
  { id: 'grammar', title: 'Grammaire', desc: '了, 把, 比, 是…的…', icon: BookText },
  { id: 'mix', title: 'Mélange', desc: 'un peu de tout', icon: Shuffle },
]

const SESSION = 10
const MIX: Skill[] = ['meaning', 'hanzi', 'tone', 'pinyin', 'writing', 'oral']

interface Question {
  word: Word
  type: Skill
  /** Phrase à remettre en ordre (exercice « Phrases ») */
  example?: Example
}

export function PracticeView({ words, deck, settings, progress, onResult, writeText, autoStart, focus: focusIn }: Props) {
  const [focus, setFocus] = useState(focusIn)
  const [session, setSession] = useState<{ mode: Mode; questions: Question[] } | null>(null)
  const [tracing, setTracing] = useState(!!writeText)

  // Mots d'entraînement : ceux déjà étudiés, sinon les premiers des niveaux choisis
  const { candidates, studied } = useMemo(() => {
    if (focus) {
      const byId = new Map(words.map((w) => [w.id, w]))
      return { candidates: focus.ids.map((id) => byId.get(id)).filter((w): w is Word => !!w), studied: true }
    }
    const st = words.filter((w) => deck[w.id]).sort((a, b) => deck[a.id].due - deck[b.id].due)
    if (st.length >= 8) return { candidates: st, studied: true }
    const fresh = words
      .filter((w) => !deck[w.id] && inScope(w, settings))
      .sort((a, b) => (levelOf(a, settings.system) ?? 0) - (levelOf(b, settings.system) ?? 0) || a.freq - b.freq)
    return { candidates: [...st, ...fresh].slice(0, 40), studied: false }
  }, [words, deck, settings, focus])

  const [loading, setLoading] = useState(false)
  const [noSentences, setNoSentences] = useState(false)

  async function startSentences(kind: 'order' | 'cloze') {
    setLoading(true)
    setNoSentences(false)
    // Phrases autour des mots étudiés (les plus fragiles d'abord), puis des mots du programme
    const pool = [...shuffle(candidates.slice(0, 40)), ...candidates.slice(40, 120)]
    const extra = focus ? [] : words.filter((w) => !deck[w.id] && inScope(w, settings)).slice(0, 60)
    const found = await pickSentences([...pool, ...extra], SESSION, kind === 'cloze' ? clozeable : undefined)
    setLoading(false)
    if (!found.length) {
      setNoSentences(true)
      return
    }
    setSession({ mode: kind, questions: shuffle(found).map(({ word, example }) => ({ word, type: kind, example })) })
  }

  const [grammarQuiz, setGrammarQuiz] = useState<GrammarQuestion[] | null>(null)
  async function startGrammar() {
    setLoading(true)
    setNoSentences(false)
    try {
      const points = await loadGrammar()
      const max = settings.theme ? 2 : Math.min(4, Math.max(...settings.levels))
      setGrammarQuiz(mixedQuiz(points, max, SESSION))
    } catch {
      setNoSentences(true)
    }
    setLoading(false)
  }

  async function startMeasures() {
    setLoading(true)
    setNoSentences(false)
    try {
      await loadClassifiers()
    } catch {
      setLoading(false)
      setNoSentences(true)
      return
    }
    setLoading(false)
    // Noms étudiés d'abord, puis ceux du programme, puis les plus courants
    const studiedNouns = countableNouns(candidates)
    const more = countableNouns(words.filter((w) => !deck[w.id] && inScope(w, settings)).slice(0, 300))
    const common = countableNouns([...words].sort((a, b) => a.freq - b.freq).slice(0, 1500))
    const pool = focus ? shuffle(studiedNouns) : [...new Set([...shuffle(studiedNouns.slice(0, 40)), ...shuffle(more.slice(0, 40)), ...shuffle(common)])]
    if (!pool.length) {
      setNoSentences(true)
      return
    }
    setSession({ mode: 'measure', questions: pool.slice(0, SESSION).map((word) => ({ word, type: 'measure' })) })
  }

  function start(mode: Mode) {
    if (mode === 'grammar') {
      void startGrammar()
      return
    }
    if (mode === 'measure') {
      void startMeasures()
      return
    }
    if (mode === 'order' || mode === 'cloze') {
      void startSentences(mode)
      return
    }
    // Priorité aux mots les plus fragiles (révision la plus proche), avec un peu de hasard
    const picked = shuffle(candidates.slice(0, Math.max(SESSION * 3, 20))).slice(0, SESSION)
    const types = mode === 'mix' ? MIX.filter((t) => t !== 'oral' || recordSupported) : [mode]
    setSession({ mode, questions: picked.map((word, i) => ({ word, type: types[i % types.length] })) })
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lancement demandé depuis une page annexe
    if (autoStart && MODES.some((m) => m.id === autoStart)) start(autoStart as Mode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (tracing) {
    return (
      <div className="flex h-full flex-col">
        <button type="button" onClick={() => setTracing(false)} className="mx-auto flex w-full max-w-md items-center gap-1.5 px-4 pt-2 text-sm font-medium text-accent">
          <ArrowLeft size={16} /> Exercices
        </button>
        <div className="min-h-0 flex-1">
          <WriteView words={words} deck={deck} settings={settings} initialText={writeText} />
        </div>
      </div>
    )
  }

  if (grammarQuiz) {
    return (
      <div className="mx-auto h-full max-w-md px-4 pt-3">
        <Quiz
          key={grammarQuiz.map((q) => q.example.simp).join()}
          questions={grammarQuiz}
          settings={settings}
          onResult={(ok) => onResult('grammar', ok)}
          onRestart={() => void startGrammar()}
          onExit={() => setGrammarQuiz(null)}
        />
      </div>
    )
  }

  if (session) {
    return <Session key={session.questions.map((q) => q.word.id).join()} {...session} words={words} settings={settings} onResult={onResult} onExit={() => setSession(null)} onRestart={() => start(session.mode)} />
  }

  const themeOn = settings.theme ? getThemes().find((t) => t.id === settings.theme) : undefined
  const lvl = themeOn ? `thème ${themeOn.label.toLowerCase()}` : `HSK ${settings.levels.map((l) => levelLabel(settings.system, l)).join(', ')}`
  return (
    <div className="mx-auto h-full max-w-md overflow-y-auto px-4 pt-3 pb-6">
      <p className="mb-3 text-sm text-muted">
        {focus
          ? `Questions sur les ${candidates.length} mots de la liste.`
          : studied
          ? `10 questions sur vos ${candidates.length.toLocaleString('fr-FR')} mots étudiés, en commençant par les plus fragiles.`
          : `10 questions sur les premiers mots du ${lvl}. Étudiez des cartes dans « Réviser » pour des exercices sur vos mots.`}
      </p>
      {focus && (
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-accent bg-accent-soft px-3 py-2.5 text-sm">
          <span className="min-w-0 flex-1 truncate">
            Liste <b>{focus.name}</b>
          </span>
          <button type="button" onClick={() => setFocus(undefined)} className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-accent">
            Tous les mots
          </button>
        </div>
      )}
      {loading && (
        <p className="mb-3 flex items-center gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
          <Loader2 size={16} className="animate-spin" /> Préparation…
        </p>
      )}
      {noSentences && <p className="mb-3 rounded-2xl bg-vermillon/10 px-4 py-3 text-sm">Exercice indisponible pour le moment (connexion nécessaire la première fois).</p>}
      <div className="grid grid-cols-2 gap-2.5">
        {MODES.map(({ id, title, desc, icon: Icon }) => {
          const stat = id === 'mix' ? null : progress.skills[id]
          const rate = stat && stat.total ? Math.round((stat.correct / stat.total) * 100) : null
          return (
            <button
              key={id}
              type="button"
              onClick={() => start(id)}
              className={`flex flex-col items-start gap-2 rounded-3xl border p-4 text-left transition active:scale-[0.98] ${
                id === 'mix' ? 'border-accent bg-accent text-onfill' : 'border-line bg-card'
              }`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${id === 'mix' ? 'bg-onfill/20' : 'bg-accent-soft text-accent'}`}>
                <Icon size={22} />
              </span>
              <span>
                <span className="block font-display text-[17px] leading-tight font-semibold">{title}</span>
                <span className={`block text-xs ${id === 'mix' ? 'text-onfill/85' : 'text-muted'}`}>{desc}</span>
              </span>
              {id === 'oral' && !recordSupported && <span className="text-[11px] text-muted">micro indisponible ici : auto-évaluation</span>}
              {rate !== null && (
                <span className="w-full">
                  <span className="mb-1 flex justify-between text-[11px] text-muted">
                    <span>réussite</span>
                    <span>{rate} %</span>
                  </span>
                  <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-jade" style={{ width: `${rate}%` }} />
                  </span>
                </span>
              )}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => setTracing(true)}
          className="flex flex-col items-start gap-2 rounded-3xl border border-line bg-card p-4 text-left transition active:scale-[0.98]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-jade-soft text-jade">
            <Brush size={22} />
          </span>
          <span>
            <span className="block font-display text-[17px] leading-tight font-semibold">Tracé libre</span>
            <span className="block text-xs text-muted">avec modèle et animation</span>
          </span>
        </button>
      </div>
    </div>
  )
}

function Session({
  mode,
  questions,
  words,
  settings,
  onResult,
  onExit,
  onRestart,
}: {
  mode: Mode
  questions: Question[]
  words: Word[]
  settings: Settings
  onResult: (skill: Skill, correct: boolean) => void
  onExit: () => void
  onRestart: () => void
}) {
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const q = questions[i]

  if (!q) {
    const score = answers.filter(Boolean).length
    const missed = questions.filter((_, k) => !answers[k])
    return (
      <div className="mx-auto flex h-full max-w-md flex-col items-center overflow-y-auto px-4 pt-8 pb-6 text-center">
        <div className="rounded-full bg-accent-soft p-5 text-accent">
          <Trophy size={40} />
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold">
          {score} / {questions.length}
        </h2>
        <p className="text-muted">
          {score === questions.length ? 'Parfait, 太棒了 !' : score >= questions.length * 0.7 ? 'Très bien, continuez !' : 'Chaque erreur est un quartier de plus.'}
        </p>
        {missed.length > 0 && (
          <div className="mt-5 w-full text-left">
            <h3 className="mb-1.5 px-1 text-xs font-semibold tracking-wide text-muted uppercase">À revoir</h3>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
              {missed.map(({ word }) => (
                <li key={word.id} className="flex items-center gap-3 px-4 py-2.5">
                  <Han text={mainForm(word, settings.script)} p={word.pinyin} className="han text-xl" />
                  <Pinyin p={word.pinyin} han={word.hanzi} className="font-medium" />
                  <span className="min-w-0 flex-1 truncate text-sm text-muted">{word.fr.slice(0, 2).join(', ')}</span>
                </li>
              ))}
            </ul>
            <AddToHard ids={missed.map((q) => q.word.id)} />
          </div>
        )}
        <div className="mt-6 grid w-full grid-cols-2 gap-2">
          <button type="button" onClick={onExit} className="rounded-2xl border border-line bg-card py-3.5 font-semibold">
            Exercices
          </button>
          <button type="button" onClick={onRestart} className="rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
            Encore 10
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-full max-w-md flex-col px-4 pt-3 pb-3">
      <div className="mb-3 flex items-center gap-3">
        <button type="button" onClick={onExit} aria-label="Quitter l'exercice" className="rounded-full p-1 text-muted">
          <X size={22} />
        </button>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-mandarine transition-all" style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm text-muted">
          {i + 1}/{questions.length}
        </span>
      </div>
      <div className="mb-2 text-xs font-medium text-muted">
        {mode === 'mix' ? `Mélange · ${SKILLS[q.type].label}` : SKILLS[q.type].label}
      </div>
      <div className="min-h-0 flex-1">
        {q.type === 'measure' ? (
          <MeasureExercise
            key={i}
            word={q.word}
            settings={settings}
            onAnswer={(ok) => {
              setAnswers((a) => [...a, ok])
              onResult('measure', ok)
            }}
            onNext={() => setI((n) => n + 1)}
          />
        ) : q.type === 'cloze' && q.example ? (
          <ClozeExercise
            key={i}
            word={q.word}
            example={q.example}
            pool={words}
            settings={settings}
            onAnswer={(ok) => {
              setAnswers((a) => [...a, ok])
              onResult('cloze', ok)
            }}
            onNext={() => setI((n) => n + 1)}
          />
        ) : q.type === 'order' && q.example ? (
          <OrderExercise
            key={i}
            example={q.example}
            script={settings.script}
            onAnswer={(ok) => {
              setAnswers((a) => [...a, ok])
              onResult('order', ok)
            }}
            onNext={() => setI((n) => n + 1)}
          />
        ) : (
        <Exercise
          key={i}
          word={q.word}
          type={q.type}
          pool={words}
          settings={settings}
          onAnswer={(ok) => {
            setAnswers((a) => [...a, ok])
            onResult(q.type, ok)
          }}
          onNext={() => setI((n) => n + 1)}
        />
        )}
      </div>
    </div>
  )
}

/** Ajoute les mots ratés à la liste « Difficiles » */
function AddToHard({ ids }: { ids: string[] }) {
  const lists = useLists()
  const hard = lists.find((l) => l.id === HARD)
  const done = ids.every((id) => hard?.words.includes(id))
  return (
    <button
      type="button"
      disabled={done}
      onClick={() => addWords(HARD, ids)}
      className="mt-2 w-full rounded-2xl border border-line bg-card py-2.5 text-sm font-medium text-accent disabled:text-muted"
    >
      {done ? '✓ Dans la liste « Difficiles »' : 'Ajouter à la liste « Difficiles »'}
    </button>
  )
}

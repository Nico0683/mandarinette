import { Check, ChevronRight, Sparkles, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Page } from '../components/Page'
import { Pinyin } from '../components/Tones'
import { WordDetail } from '../components/WordDetail'
import type { HskSystem, Script, Word } from '../data/vocab'
import { goBack, pushBack } from '../lib/backstack'
import { cultureImage, loadCulture, loadCultureScores, saveCultureScore, type CultureCategory, type CultureLesson } from '../lib/culture'
import { shuffle } from '../lib/exercise'
import type { Skill } from '../lib/progress'
import { audioSupported, speak } from '../lib/speech'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (h: string) => void
  onResult: (skill: Skill, ok: boolean) => void
  onClose: () => void
}

/** Culture 文化 : leçons illustrées (fêtes, gastronomie, usages…), vocabulaire et quiz. */
export function CulturePage({ words, deck, system, script, onWrite, onResult, onClose }: Props) {
  const [data, setData] = useState<{ categories: CultureCategory[]; lessons: CultureLesson[] } | null>(null)
  const [error, setError] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [scores, setScores] = useState(loadCultureScores)
  const [detail, setDetail] = useState<Word | null>(null)
  useEffect(() => {
    loadCulture().then(setData, () => setError(true))
  }, [])

  const lesson = data?.lessons.find((l) => l.id === openId)
  const open = (id: string) => {
    if (openId) {
      // leçon suivante : on remplace la page sans empiler
      setOpenId(id)
      return
    }
    pushBack(() => setOpenId(null))
    setOpenId(id)
  }
  const done = data ? data.lessons.filter((l) => scores[l.id] !== undefined).length : 0
  const next = lesson && data ? data.lessons[data.lessons.indexOf(lesson) + 1] : undefined

  return (
    <Page title={lesson ? lesson.title : 'Culture'} zh={lesson ? undefined : '文化'} onClose={onClose} onBack={lesson ? () => goBack() : undefined}>
      {!data ? (
        <p className="py-8 text-center text-muted">{error ? 'Indisponible hors connexion pour le moment.' : 'Chargement…'}</p>
      ) : lesson ? (
        <Lesson
          key={lesson.id}
          lesson={lesson}
          words={words}
          score={scores[lesson.id]}
          next={next}
          onNext={() => next && open(next.id)}
          onWord={setDetail}
          onResult={(ok) => onResult('culture', ok)}
          onDone={(score) => {
            saveCultureScore(lesson.id, score)
            setScores(loadCultureScores())
          }}
        />
      ) : (
        <>
          <p className="mb-4 text-sm leading-relaxed text-muted">
            Fêtes, gastronomie, savoir-vivre, écriture… De courtes leçons pour comprendre la Chine, avec le vocabulaire utile et un petit quiz. {done} / {data.lessons.length} leçons
            terminées.
          </p>
          {data.categories.map((c) => (
            <section key={c.id} className="mb-5">
              <h3 className="mb-2 flex items-baseline gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                {c.label} <span className="han text-sm font-normal normal-case">{c.zh}</span> <span className="font-normal tracking-normal normal-case">{c.py}</span>
              </h3>
              <ul className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
                {data.lessons
                  .filter((l) => l.cat === c.id)
                  .map((l) => (
                    <li key={l.id} className="w-44 shrink-0">
                      <button type="button" onClick={() => open(l.id)} className="block w-full overflow-hidden rounded-2xl border border-line bg-card text-left active:scale-[0.98]">
                        <span className="relative block">
                          <img src={cultureImage(l.img)} alt="" className="aspect-[8/5] w-full object-cover" loading="lazy" />
                          {scores[l.id] !== undefined && (
                            <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-jade text-onfill shadow">
                              <Check size={15} strokeWidth={3} />
                            </span>
                          )}
                        </span>
                        <span className="block px-3 pt-2 pb-2.5">
                          <span className="block text-sm leading-tight font-semibold">{l.title}</span>
                          <span className="text-xs text-muted">
                            <span className="han">{l.zh}</span> {l.py}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <p className="mb-6 text-center text-[11px] text-muted">Illustrations originales de Mandarinette (domaine public, CC0)</p>
        </>
      )}
      {detail && <WordDetail word={detail} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setDetail(null)} />}
    </Page>
  )
}

function Lesson({
  lesson,
  words,
  score,
  next,
  onNext,
  onWord,
  onResult,
  onDone,
}: {
  lesson: CultureLesson
  words: Word[]
  score?: number
  next?: CultureLesson
  onNext: () => void
  onWord: (w: Word) => void
  onResult: (ok: boolean) => void
  onDone: (score: number) => void
}) {
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words])
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start' })
  }, [lesson.id])

  return (
    <div ref={top} className="pb-8">
      <img src={cultureImage(lesson.img)} alt="" className="-mx-4 -mt-3 aspect-[8/5] w-[calc(100%+2rem)] max-w-none object-cover" />
      <div className="mt-3 flex items-baseline gap-2">
        <h2 className="font-display text-2xl leading-tight font-semibold">{lesson.title}</h2>
      </div>
      <button type="button" onClick={() => speak(lesson.zh)} className="han mt-0.5 inline-flex items-center gap-1.5 text-xl text-accent">
        {lesson.zh} <span className="font-sans text-base">{lesson.py}</span> {audioSupported && <Volume2 size={16} />}
      </button>
      <p className="mt-3 text-[17px] leading-relaxed">
        <Rich text={lesson.intro} />
      </p>

      {lesson.parts.map(([title, text]) => (
        <section key={title} className="mt-4">
          <h3 className="font-display text-lg font-semibold text-accent">{title}</h3>
          <p className="mt-1 leading-relaxed">
            <Rich text={text} />
          </p>
        </section>
      ))}

      <div className="mt-5 flex gap-2.5 rounded-2xl bg-lune px-4 py-3">
        <Sparkles size={18} className="mt-0.5 shrink-0 text-accent" />
        <p className="text-[15px] leading-relaxed">
          <b>Le saviez-vous ?</b> <Rich text={lesson.fact} />
        </p>
      </div>

      <h3 className="mt-6 mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">Vocabulaire</h3>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
        {lesson.words.map(([zh, py, fr]) => {
          const w = byId.get(zh)
          return (
            <li key={zh} className="flex items-center gap-2 px-3">
              <button type="button" disabled={!w} onClick={() => w && onWord(w)} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
                <span className="han shrink-0 text-2xl">{zh}</span>
                <span className="min-w-0 flex-1">
                  <Pinyin p={py} han={zh} className="block text-sm font-medium" />
                  <span className="block truncate text-sm text-muted">{fr}</span>
                </span>
                {w && <ChevronRight size={16} className="shrink-0 text-muted" />}
              </button>
              {audioSupported && (
                <button
                  type="button"
                  aria-label={`Écouter ${zh}`}
                  onClick={() => speak(zh)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent active:scale-90"
                >
                  <Volume2 size={17} />
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <Quiz lesson={lesson} best={score} onResult={onResult} onDone={onDone} />

      {next && (
        <button type="button" onClick={onNext} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-2.5 text-left active:bg-paper">
          <img src={cultureImage(next.img)} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">Leçon suivante</span>
            <span className="block truncate font-semibold">{next.title}</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-muted" />
        </button>
      )}
    </div>
  )
}

/** Petit quiz en fin de leçon, une question après l'autre */
function Quiz({ lesson, best, onResult, onDone }: { lesson: CultureLesson; best?: number; onResult: (ok: boolean) => void; onDone: (score: number) => void }) {
  const questions = useMemo(
    () => lesson.quiz.map((q) => ({ ...q, order: shuffle(q.c.map((_, i) => i)) })),
    [lesson],
  )
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = questions[i]

  return (
    <section className="mt-6 rounded-3xl border-2 border-accent/40 bg-card p-4">
      <h3 className="mb-2 flex items-center justify-between font-display text-lg font-semibold">
        Testez-vous
        <span className="text-xs font-normal text-muted">{q ? `${i + 1} / ${questions.length}` : best !== undefined ? `meilleur : ${best} / ${questions.length}` : ''}</span>
      </h3>
      {q ? (
        <>
          <p className="mb-3 font-medium">
            <Rich text={q.q} />
          </p>
          <div className="space-y-2">
            {q.order.map((k) => {
              const state = picked === null ? 'idle' : k === q.a ? 'right' : k === picked ? 'wrong' : 'dim'
              return (
                <button
                  key={k}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(k)
                    const ok = k === q.a
                    if (ok) setScore((s) => s + 1)
                    onResult(ok)
                  }}
                  className={`flex w-full items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left ${
                    state === 'right'
                      ? 'border-jade bg-jade-soft text-jade'
                      : state === 'wrong'
                        ? 'border-vermillon bg-vermillon/10 text-vermillon'
                        : state === 'dim'
                          ? 'border-line opacity-50'
                          : 'border-line bg-paper'
                  }`}
                >
                  <span className="flex-1">
                    <Rich text={q.c[k]} />
                  </span>
                  {state === 'right' && <Check size={18} />}
                  {state === 'wrong' && <X size={18} />}
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <div className="animate-pop mt-3">
              <p className="text-sm leading-relaxed text-ink/80">
                <Rich text={q.why} />
              </p>
              <button
                type="button"
                onClick={() => {
                  const last = i === questions.length - 1
                  if (last) onDone(score)
                  setI((n) => n + 1)
                  setPicked(null)
                }}
                className="mt-3 w-full rounded-2xl bg-ink py-3 font-semibold text-onfill"
              >
                {i === questions.length - 1 ? 'Voir le résultat' : 'Question suivante'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="py-2 text-center">
          <p className="font-display text-3xl font-semibold">
            {score} / {questions.length}
          </p>
          <p className="text-muted">{score === questions.length ? 'Parfait, 太棒了 ! Leçon terminée.' : 'Leçon terminée. Relisez-la pour faire un sans-faute !'}</p>
          <button
            type="button"
            onClick={() => {
              setI(0)
              setScore(0)
            }}
            className="mt-3 rounded-full border border-line px-4 py-2 text-sm font-medium"
          >
            Refaire le quiz
          </button>
        </div>
      )}
    </section>
  )
}

/** Texte avec « {汉字|pīnyīn} » : les caractères suivis de leur pinyin entre parenthèses */
function Rich({ text }: { text: string }) {
  const parts = text.split(/\{([^|{}]+)\|([^{}]*)\}/)
  return (
    <>
      {parts.map((p, i) =>
        i % 3 === 0 ? (
          p
        ) : i % 3 === 1 ? (
          <span key={i} className="han whitespace-nowrap">
            {p}
          </span>
        ) : (
          <span key={i} className="text-[0.92em] whitespace-nowrap opacity-65">
            {' '}
            ({p})
          </span>
        ),
      )}
    </>
  )
}

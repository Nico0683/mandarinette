import { Play, Timer, Trophy, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { mainForm, type Word } from '../../data/vocab'
import { loadRecords, saveScore } from '../../lib/games'
import { practiceWords } from '../../lib/modes'
import type { Settings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import type { Deck } from '../../lib/storage'
import { Han, Pinyin } from '../Tones'
import { sfx } from '../../lib/sfx'

const DURATION = 60
const PENALTY = 3

interface Q {
  word: Word
  options: Word[]
}

/** Défi chrono : un maximum de bonnes réponses en 60 secondes. */
export function Chrono({ words, deck, settings, onPlay }: { words: Word[]; deck: Deck; settings: Settings; onPlay: () => void }) {
  const [dir, setDir] = useState<'zh' | 'fr'>('zh')
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro')
  const [left, setLeft] = useState(DURATION)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [q, setQ] = useState<Q | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [missed, setMissed] = useState<Word[]>([])
  const [record, setRecord] = useState(() => loadRecords().chrono ?? 0)
  const [isNew, setIsNew] = useState(false)
  const end = useRef(0)

  const pool = useMemo(() => practiceWords(words, deck, settings).candidates.slice(0, 120), [words, deck, settings])
  // Sens court : le premier qui n'est pas une explication entre parenthèses
  const meaning = (w: Word) => {
    const f = w.fr.find((x) => !x.startsWith('(')) ?? w.fr[0]
    return f.replace(/\s*\(.*?\)\s*/g, ' ').trim() || f
  }

  function next() {
    const word = pool[Math.floor(Math.random() * pool.length)]
    const seen = new Set([meaning(word), word.hanzi])
    const others = shuffle(pool.length >= 12 ? pool : words.slice(0, 400)).filter((w) => {
      const k = dir === 'zh' ? meaning(w) : w.hanzi
      if (seen.has(k) || seen.has(w.hanzi)) return false
      seen.add(k)
      return true
    })
    setQ({ word, options: shuffle([word, ...others.slice(0, 3)]) })
    setPicked(null)
  }

  function start() {
    setScore(0)
    setCombo(0)
    setMissed([])
    setIsNew(false)
    end.current = Date.now() + DURATION * 1000
    setLeft(DURATION)
    setPhase('play')
    next()
  }

  useEffect(() => {
    if (phase !== 'play') return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (s <= 0) setPhase('done')
    }, 200)
    return () => clearInterval(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'done') return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fin de partie
    setIsNew(saveScore('chrono', score))
    sfx.fanfare()
    setRecord((r) => Math.max(r, score))
  }, [phase, score])

  function answer(w: Word) {
    if (!q || picked) return
    setPicked(w.id)
    const ok = w.id === q.word.id
    sfx.answer(ok)
    onPlay()
    if (ok) {
      // 3 bonnes réponses d'affilée : 1 point de bonus
      const c = combo + 1
      setCombo(c)
      setScore((s) => s + 1 + (c % 3 === 0 ? 1 : 0))
      setTimeout(next, 250)
    } else {
      setCombo(0)
      end.current -= PENALTY * 1000
      setMissed((m) => (m.some((x) => x.id === q.word.id) ? m : [...m, q.word]))
      setTimeout(next, 900)
    }
  }

  if (phase === 'intro')
    return (
      <div className="text-center">
        <span className="mx-auto mt-2 flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-soft text-accent">
          <Timer size={34} />
        </span>
        <h2 className="mt-3 font-display text-2xl font-semibold">Défi chrono</h2>
        <p className="mt-1 text-muted">60 secondes pour trouver le sens d’un maximum de mots. 3 bonnes réponses d’affilée rapportent un point bonus ; une erreur coûte 3 secondes.</p>
        <div className="mx-auto mt-4 grid max-w-xs grid-cols-2 rounded-2xl bg-line/60 p-1" role="tablist">
          {(
            [
              ['zh', '汉字 → français'],
              ['fr', 'français → 汉字'],
            ] as const
          ).map(([id, l]) => (
            <button key={id} type="button" role="tab" aria-selected={dir === id} onClick={() => setDir(id)} className={`rounded-xl py-2 text-sm font-semibold ${dir === id ? 'bg-card text-accent shadow-sm' : 'text-muted'}`}>
              {l}
            </button>
          ))}
        </div>
        {record > 0 && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-lune px-3 py-1 text-sm font-semibold">
            <Trophy size={15} /> Record : {record} points
          </p>
        )}
        <button type="button" onClick={start} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]">
          <Play size={18} fill="currentColor" /> C’est parti !
        </button>
      </div>
    )

  if (phase === 'done')
    return (
      <div className="text-center">
        <div className={`mx-auto mt-2 flex h-20 w-20 items-center justify-center rounded-full ${isNew ? 'bg-mandarine' : 'bg-accent-soft text-accent'}`}>
          <Trophy size={40} />
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold">{score} points</h2>
        <p className="text-muted">{isNew ? 'Nouveau record ! 太棒了 !' : `Record : ${record} points`}</p>
        {missed.length > 0 && (
          <div className="mt-5 text-left">
            <h3 className="mb-1.5 px-1 text-xs font-semibold tracking-wide text-muted uppercase">À revoir</h3>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
              {missed.map((w) => (
                <li key={w.id} className="flex items-center gap-3 px-4 py-2.5">
                  <Han text={mainForm(w, settings.script)} p={w.pinyin} className="han text-xl" />
                  <Pinyin p={w.pinyin} han={w.hanzi} className="font-medium" />
                  <span className="min-w-0 flex-1 truncate text-sm text-muted">{w.fr.slice(0, 2).join(', ')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" onClick={start} className="mt-6 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
          Rejouer
        </button>
      </div>
    )

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className={`font-display text-2xl font-semibold tabular-nums ${left <= 10 ? 'text-vermillon' : ''}`}>{left}s</span>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className={`h-full rounded-full transition-all ${left <= 10 ? 'bg-vermillon' : 'bg-mandarine'}`} style={{ width: `${(left / DURATION) * 100}%` }} />
        </div>
        <span className="font-display text-2xl font-semibold tabular-nums">{score}</span>
      </div>
      <p className="mt-1 h-5 text-right text-sm font-semibold text-accent">{combo >= 2 && <><Zap size={14} className="inline" /> combo ×{combo}</>}</p>
      {q && (
        <>
          <div key={q.word.id} className="animate-pop mt-2 rounded-3xl bg-card p-6 text-center shadow-sm ring-1 ring-line">
            {dir === 'zh' ? (
              <>
                <Han text={mainForm(q.word, settings.script)} p={q.word.pinyin} className="han block text-5xl" />
                {picked && <Pinyin p={q.word.pinyin} han={q.word.hanzi} className="mt-2 block font-medium" />}
              </>
            ) : (
              <p className="font-display text-2xl font-semibold">{meaning(q.word)}</p>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {q.options.map((w) => {
              const good = picked && w.id === q.word.id
              const bad = picked === w.id && w.id !== q.word.id
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => answer(w)}
                  className={`min-h-16 rounded-2xl border-2 px-2 py-3 font-medium transition active:scale-95 ${good ? 'border-jade bg-jade-soft' : bad ? 'animate-shake border-vermillon bg-vermillon/10' : 'border-line bg-card'}`}
                >
                  {dir === 'zh' ? <span className="line-clamp-2 text-[15px]">{meaning(w)}</span> : <span className="han text-2xl">{mainForm(w, settings.script)}</span>}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

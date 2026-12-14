import { Check, Play, Search, Trophy } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Word } from '../../data/vocab'
import { charParts, charsReady, loadChars, partName, radicalIndex, variantOf } from '../../lib/chars'
import { loadRecords, saveScore } from '../../lib/games'
import type { Settings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import { AudioButton } from '../AudioButton'
import { sfx } from '../../lib/sfx'

const ROUNDS = 6
const SECONDS = 20
const TILES = 9

interface Round {
  radical: string
  targets: string[]
  tiles: string[]
}

/** Chasse aux radicaux : trouver vite les caractères qui contiennent le radical montré. */
export function RadicalHunt({ words, settings, onPlay }: { words: Word[]; settings: Settings; onPlay: () => void }) {
  const [ready, setReady] = useState(charsReady)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!ready) loadChars().then(() => setReady(true), () => setError(true))
  }, [ready])

  // Caractères connus du vocabulaire (mots d'un caractère), jusqu'au niveau choisi (au moins HSK 4)
  const byChar = useMemo(() => new Map(words.filter((w) => [...w.hanzi].length === 1).map((w) => [w.hanzi, w])), [words])
  const maxLevel = Math.max(4, ...settings.levels)
  const pool = useMemo(() => {
    if (!ready) return { chars: [] as string[], radicals: [] as { radical: string; chars: string[] }[] }
    const chars = [...byChar.values()].filter((w) => (w.hsk3 ?? 9) <= maxLevel).map((w) => w.hanzi)
    const set = new Set(chars)
    const radicals = radicalIndex()
      .map((r) => ({ radical: r.radical, chars: r.chars.filter((c) => set.has(c) && c !== r.radical) }))
      .filter((r) => r.chars.length >= 4)
    return { chars, radicals }
  }, [ready, byChar, maxLevel])

  const [phase, setPhase] = useState<'intro' | 'play' | 'reveal' | 'done'>('intro')
  const [rounds, setRounds] = useState<Round[]>([])
  const [i, setI] = useState(0)
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [left, setLeft] = useState(SECONDS)
  const [record, setRecord] = useState(() => loadRecords().radicaux ?? 0)
  const [isNew, setIsNew] = useState(false)
  const end = useRef(0)
  const round = rounds[i]

  function makeRounds(): Round[] {
    return shuffle(pool.radicals)
      .slice(0, ROUNDS)
      .map((r) => {
        const targets = shuffle(r.chars).slice(0, 3 + Math.floor(Math.random() * 2))
        const full = variantOf(r.radical)
        const has = (c: string) => {
          const p = charParts(c)
          return !p || p.radical === r.radical || p.components.includes(r.radical) || (!!full && p.components.includes(full))
        }
        const others = shuffle(pool.chars).filter((c) => !has(c)).slice(0, TILES - targets.length)
        return { radical: r.radical, targets, tiles: shuffle([...targets, ...others]) }
      })
  }

  function startRound(k: number) {
    setI(k)
    setFound([])
    setWrong(null)
    end.current = Date.now() + SECONDS * 1000
    setLeft(SECONDS)
    setPhase('play')
  }
  function start() {
    setRounds(makeRounds())
    setScore(0)
    setIsNew(false)
    startRound(0)
  }

  useEffect(() => {
    if (phase !== 'play') return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (s <= 0) setPhase('reveal')
    }, 200)
    return () => clearInterval(t)
  }, [phase])

  function tap(c: string) {
    if (phase !== 'play' || found.includes(c)) return
    if (round.targets.includes(c)) {
      const f = [...found, c]
      setFound(f)
      setScore((s) => s + 10)
      onPlay()
      if (f.length < round.targets.length) sfx.correct()
      else {
        sfx.complete()
        // Bonus : les secondes restantes
        setScore((s) => s + left)
        setPhase('reveal')
      }
    } else {
      sfx.wrong()
      setWrong(c)
      setScore((s) => Math.max(0, s - 5))
      setTimeout(() => setWrong(null), 500)
    }
  }

  function after() {
    if (i + 1 < rounds.length) startRound(i + 1)
    else {
      setIsNew(saveScore('radicaux', score))
      sfx.fanfare()
      setRecord((r) => Math.max(r, score))
      setPhase('done')
    }
  }

  if (!ready) return <p className="py-8 text-center text-muted">{error ? 'Connexion nécessaire la première fois.' : 'Chargement…'}</p>

  const name = (r: string) => {
    const n = partName(r)
    const full = variantOf(r)
    return { fr: n.fr || (full ? partName(full).fr : ''), py: n.pinyin || (full ? partName(full).pinyin : ''), full }
  }

  if (phase === 'intro')
    return (
      <div className="text-center">
        <span className="mx-auto mt-2 flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-soft text-accent">
          <Search size={32} />
        </span>
        <h2 className="mt-3 font-display text-2xl font-semibold">Chasse aux radicaux</h2>
        <p className="mt-1 text-muted">
          Un radical apparaît, par exemple <span className="han text-ink">氵</span> « l’eau ». Touchez vite tous les caractères qui le contiennent : <span className="han text-ink">河 海 洗</span>… {ROUNDS} manches de {SECONDS} secondes.
        </p>
        <p className="mt-2 text-sm text-muted">+10 par caractère trouvé, les secondes restantes en bonus, −5 par erreur.</p>
        {record > 0 && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-lune px-3 py-1 text-sm font-semibold">
            <Trophy size={15} /> Record : {record} points
          </p>
        )}
        <button type="button" onClick={start} disabled={pool.radicals.length < ROUNDS} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98] disabled:opacity-50">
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
        <button type="button" onClick={start} className="mt-6 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
          Rejouer
        </button>
      </div>
    )

  const n = name(round.radical)
  return (
    <div>
      <div className="flex items-center gap-3 text-sm font-semibold text-muted">
        <span>
          Manche {i + 1} / {rounds.length}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
          <div className={`h-full rounded-full transition-all ${left <= 5 ? 'bg-vermillon' : 'bg-mandarine'}`} style={{ width: `${(left / SECONDS) * 100}%` }} />
        </div>
        <span className="font-display text-xl text-ink tabular-nums">{score}</span>
      </div>

      <div className="mt-3 flex items-center gap-4 rounded-3xl bg-mandarine p-4 text-ink">
        <span className="han flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-card text-6xl">{round.radical}</span>
        <span className="min-w-0">
          <span className="block font-display text-xl font-semibold">« {n.fr || 'radical'} »</span>
          <span className="block text-sm">
            {n.py}
            {n.full && <> · forme pleine <span className="han">{n.full}</span></>}
          </span>
          <span className="mt-1 block text-sm font-medium">
            {phase === 'play' ? `Trouvez les ${round.targets.length} caractères : ${found.length} / ${round.targets.length}` : 'Les voici :'}
          </span>
        </span>
      </div>

      {phase === 'play' ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {round.tiles.map((c) => {
            const ok = found.includes(c)
            return (
              <button
                key={c}
                type="button"
                onClick={() => tap(c)}
                className={`han relative flex aspect-square items-center justify-center rounded-2xl border-2 text-5xl transition active:scale-95 ${ok ? 'border-jade bg-jade-soft' : wrong === c ? 'animate-shake border-vermillon bg-vermillon/10' : 'border-line bg-card'}`}
              >
                {c}
                {ok && <Check size={18} strokeWidth={3} className="absolute top-2 right-2 text-jade" />}
              </button>
            )
          })}
        </div>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
            {round.targets.map((c) => {
              const w = byChar.get(c)
              return (
                <li key={c} className="flex items-center gap-3 px-4 py-2.5">
                  <span className={`han text-3xl ${found.includes(c) ? 'text-jade' : 'text-vermillon'}`}>{c}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-accent">{w?.pinyin}</span>
                    <span className="block truncate text-sm text-muted">{w?.fr.slice(0, 2).join(', ')}</span>
                  </span>
                  <AudioButton text={c} size="sm" />
                </li>
              )
            })}
          </ul>
          <button type="button" onClick={after} className="mt-4 w-full rounded-2xl bg-ink py-3.5 font-semibold text-onfill">
            {i + 1 < rounds.length ? 'Manche suivante' : 'Voir mon score'}
          </button>
        </>
      )}
    </div>
  )
}

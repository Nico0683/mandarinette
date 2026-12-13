/** Points de grammaire (contenu : scripts/grammar-fr.mjs → data/grammar.json). */
import type { Example } from './examples'
import { shuffle, type Choice } from './exercise'

interface RawExample {
  tokens: [string, string, string][]
  fr: string
  b: string | null
  wrong: string[]
}

export interface GrammarPoint {
  id: string
  level: number
  title: string
  zh: string
  pattern: string
  text: string
  tip: string
  ex: (Example & { blank: string | null; wrong: string[] })[]
}

let cache: Promise<GrammarPoint[]> | null = null
let data: GrammarPoint[] | null = null

export function loadGrammar(): Promise<GrammarPoint[]> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/grammar.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<{ points: (Omit<GrammarPoint, 'ex'> & { ex: RawExample[] })[] }>
    })
    .then(({ points }) =>
      (data = points.map((g) => ({
        ...g,
        ex: g.ex.map((e, i) => {
          const tokens = e.tokens.map(([simp, trad, p]) => ({ simp, trad, p }))
          return {
            tokens,
            simp: tokens.map((t) => t.simp).join(''),
            trad: tokens.map((t) => t.trad).join(''),
            fr: e.fr,
            id: i,
            blank: e.b,
            wrong: e.wrong,
          }
        }),
      }))),
    )
  cache.catch(() => (cache = null))
  return cache
}

export const grammarReady = () => data

export interface GrammarQuestion {
  point: GrammarPoint
  example: Example
  /** Phrase à trous (sinon : remettre dans l'ordre) */
  cloze: { target: string; choices: Choice[]; note: string } | null
}

export function clozeOf(point: GrammarPoint, ex: GrammarPoint['ex'][number]): GrammarQuestion['cloze'] {
  if (!ex.blank) return null
  const choices = shuffle([ex.blank, ...ex.wrong.slice(0, 3)]).map((c) => ({ id: c, label: c, correct: c === ex.blank }))
  return { target: ex.blank, choices, note: point.pattern }
}

/** Quiz d'un point : chaque phrase à trous, puis deux phrases à remettre dans l'ordre */
export function pointQuiz(point: GrammarPoint): GrammarQuestion[] {
  const cloze = point.ex.filter((e) => e.blank).map((e) => ({ point, example: e, cloze: clozeOf(point, e) }))
  const words = (e: Example) => e.tokens.filter((t) => t.p).length
  const plain = (e: Example) => !e.tokens.slice(0, -1).some((t) => !t.p)
  const order = [...shuffle(point.ex.filter((e) => words(e) >= 3 && plain(e))), ...shuffle(point.ex.filter((e) => words(e) >= 3 && !plain(e)))]
    .slice(0, cloze.length ? 2 : 4)
    .map((e) => ({ point, example: e as Example, cloze: null }))
  return [...shuffle(cloze), ...order]
}

/** Série mélangée sur les points jusqu'à un niveau */
export function mixedQuiz(points: GrammarPoint[], maxLevel: number, count: number): GrammarQuestion[] {
  const pool = points.filter((g) => g.level <= Math.max(1, maxLevel)).flatMap((g) => g.ex.filter((e) => e.blank).map((e) => ({ point: g, example: e as Example, cloze: clozeOf(g, e) })))
  // un seul exemple par point tant que possible
  const seen = new Set<string>()
  const first: GrammarQuestion[] = []
  const rest: GrammarQuestion[] = []
  for (const q of shuffle(pool)) {
    if (seen.has(q.point.id)) rest.push(q)
    else {
      seen.add(q.point.id)
      first.push(q)
    }
  }
  return [...first, ...rest].slice(0, count)
}

const KEY = 'hanzi-fr:grammar:v1'

/** Meilleur score (0-1) de chaque point */
export function loadGrammarScores(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

export function saveGrammarScore(id: string, ratio: number) {
  const s = loadGrammarScores()
  s[id] = Math.max(s[id] ?? 0, ratio)
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* stockage indisponible */
  }
}

export const LEVEL_TITLES: Record<number, string> = { 1: 'Débuter', 2: 'Les bases', 3: 'Intermédiaire', 4: 'Avancé' }

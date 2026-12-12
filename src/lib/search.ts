import type { Word } from '../data/vocab'
import { HAN_RE, normalizeFr, numberedToAccented, stripTones } from './pinyin'

const compact = (s: string) => s.replace(/[\s'’-]/g, '').toLowerCase()

interface Indexed {
  w: Word
  fr: string[] // sens normalisés
  frWords: Set<string>
  py: string[] // pinyin compact avec tons (toutes lectures)
  pyLoose: string[] // sans tons
}

const indexCache = new WeakMap<Word[], Indexed[]>()

function index(words: Word[]): Indexed[] {
  let idx = indexCache.get(words)
  if (!idx) {
    idx = words.map((w) => {
      const fr = [...w.fr, ...(w.alt?.flatMap((a) => a.fr) ?? [])].map(normalizeFr)
      const readings = [w.pinyin, ...(w.alt?.map((a) => a.pinyin) ?? [])]
      return {
        w,
        fr,
        frWords: new Set(fr.flatMap((s) => s.split(/[\s,.…;:!?'’()/«»-]+/).filter(Boolean))),
        py: readings.map(compact),
        pyLoose: readings.map((r) => compact(stripTones(r))),
      }
    })
    indexCache.set(words, idx)
  }
  return idx
}

function scoreOne(it: Indexed, q: string): number {
  const { w } = it
  if (HAN_RE.test(q)) {
    let best = 0
    // Simplifié et traditionnel
    for (const h of w.trad === w.hanzi ? [w.hanzi] : [w.hanzi, w.trad]) {
      if (h === q) best = Math.max(best, 100)
      else if (h.startsWith(q)) best = Math.max(best, 70)
      else if (h.includes(q)) best = Math.max(best, 60)
      else if (q.length > 1 && q.includes(h)) best = Math.max(best, 40)
    }
    return best
  }

  let score = 0
  // Français
  const qFr = normalizeFr(q)
  if (qFr.length >= 2) {
    for (const sense of it.fr) {
      const bare = sense.replace(/\([^)]*\)/g, '').trim()
      if (sense === qFr || bare === qFr) score = Math.max(score, 100)
      else if (bare.startsWith(qFr + ' ') || bare.startsWith(qFr + ',')) score = Math.max(score, 75)
    }
    if (score < 75 && !qFr.includes(' ') && it.frWords.has(qFr)) score = Math.max(score, 65)
    // Début de mot (« ordin » → « ordinateur »), jamais en milieu de mot (« merci » ≠ « commercial »)
    if (score < 50 && qFr.length >= 3 && [...it.frWords].some((w) => w.startsWith(qFr))) score = Math.max(score, 35)
  }
  // Pinyin (tons exigés seulement si la requête en contient)
  const accented = numberedToAccented(q)
  const hasTones = /[0-5]/.test(q) || accented.normalize('NFD') !== stripTones(accented)
  const qp = hasTones ? compact(accented) : compact(stripTones(accented))
  const targets = hasTones ? it.py : it.pyLoose
  if (qp && /^[a-zü]+$/.test(stripTones(qp))) {
    if (targets.some((t) => t === qp)) score = Math.max(score, 95)
    else if (qp.length >= 2 && targets.some((t) => t.startsWith(qp))) score = Math.max(score, 55)
  }
  return score
}

/**
 * Recherche dans le vocabulaire par caractères, pinyin (avec ou sans tons, accents ou chiffres) ou français.
 * Si la requête entière ne donne rien (ex. « wo3 ai4 ni3 »), chaque mot est cherché séparément.
 */
export function searchWords(words: Word[], query: string, limit = 200): Word[] {
  const q = query.trim()
  if (!q) return words
  const idx = index(words)

  const run = (term: string, min: number) =>
    idx
      .map((it) => ({ it, s: scoreOne(it, term) }))
      .filter((r) => r.s >= min)
      .sort((a, b) => b.s - a.s || a.it.w.freq - b.it.w.freq)
      .map((r) => r.it.w)

  const whole = run(q, 1)
  const tokens = q.split(/\s+/)
  if (whole.length || tokens.length < 2) return whole.slice(0, limit)

  const seen = new Set<string>()
  return tokens
    .flatMap((t) => run(t, 90).slice(0, 1))
    .filter((w) => !seen.has(w.id) && seen.add(w.id))
    .slice(0, limit)
}

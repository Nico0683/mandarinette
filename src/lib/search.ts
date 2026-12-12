import type { Word } from '../data/hsk1'
import { HAN_RE, normalizeFr, numberedToAccented, stripTones } from './pinyin'

const compact = (s: string) => s.replace(/[\s'’-]/g, '').toLowerCase()

/**
 * Recherche par caractères, pinyin (avec ou sans tons) ou français.
 * Si la requête entière ne donne rien (ex. « wo3 ai4 ni3 »), chaque mot est cherché séparément.
 */
export function searchWords(words: Word[], query: string): Word[] {
  const whole = searchOne(words, query)
  const tokens = query.trim().split(/\s+/)
  if (whole.length || tokens.length < 2) return whole
  const seen = new Set<string>()
  return tokens
    .flatMap((t) => searchOne(words, t, 70).slice(0, 3))
    .filter((w) => !seen.has(w.id) && seen.add(w.id))
}

function searchOne(words: Word[], query: string, minScore = 1): Word[] {
  const q = query.trim()
  if (!q) return words

  if (HAN_RE.test(q)) {
    const chars = [...q].filter((c) => HAN_RE.test(c))
    return words
      .map((w) => {
        let score = 0
        if (w.hanzi === q) score = 100
        else if (w.hanzi.includes(q)) score = 60
        else if (q.includes(w.hanzi)) score = 40
        else if (chars.some((c) => w.hanzi.includes(c))) score = 20
        return { w, score }
      })
      .filter((r) => r.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.w)
  }

  const qFr = normalizeFr(q)
  const accented = numberedToAccented(q)
  const hasTones = /[0-5]/.test(q) || accented.normalize('NFD') !== stripTones(accented)
  const qPyStrict = compact(accented)
  const qPyLoose = compact(stripTones(accented))

  return words
    .map((w) => {
      let score = 0
      // Français
      for (const m of w.fr) {
        const n = normalizeFr(m)
        if (n === qFr) score = Math.max(score, 100)
        else if (n.split(/[\s,…'()]+/).includes(qFr)) score = Math.max(score, 80)
        else if (n.includes(qFr)) score = Math.max(score, 50)
      }
      // Pinyin
      const py = hasTones ? compact(w.pinyin) : compact(stripTones(w.pinyin))
      const qp = hasTones ? qPyStrict : qPyLoose
      if (py === qp) score = Math.max(score, 95)
      else if (py.startsWith(qp)) score = Math.max(score, 70)
      else if (qp.length > 1 && py.includes(qp)) score = Math.max(score, 45)
      return { w, score }
    })
    .filter((r) => r.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.w)
}

import type { Word } from '../data/vocab'
import { loadExamples, type Example } from './examples'

/** Phrase utilisable pour l'exercice : 3 à 8 morceaux, ponctuation seulement à la fin. */
function usable(ex: Example) {
  const words = ex.tokens.filter((t) => t.p)
  const inner = ex.tokens.slice(0, -1).some((t) => !t.p)
  return words.length >= 3 && words.length <= 8 && !inner && ex.simp.length <= 18
}

/** Choisit jusqu'à `count` phrases d'exemple pour ces mots (une par mot, sans doublon). */
export async function pickSentences(words: Word[], count: number, ok: (ex: Example, w: Word) => boolean = usable): Promise<{ word: Word; example: Example }[]> {
  const out: { word: Word; example: Example }[] = []
  const seen = new Set<string>()
  for (let i = 0; i < words.length && out.length < count; i += 6) {
    const batch = words.slice(i, i + 6)
    const lists = await Promise.all(batch.map((w) => loadExamples(w.id).catch(() => [] as Example[])))
    batch.forEach((w, k) => {
      if (out.length >= count) return
      const ex = lists[k].find((e) => ok(e, w) && !seen.has(e.simp))
      if (ex) {
        seen.add(ex.simp)
        out.push({ word: w, example: ex })
      }
    })
  }
  return out
}

/** Phrase à trous : le mot y figure tel quel, phrase courte. */
export function clozeable(ex: Example, w: Word) {
  const n = ex.tokens.filter((t) => t.p).length
  return n >= 3 && ex.simp.length <= 22 && ex.tokens.filter((t) => t.simp === w.hanzi).length === 1
}

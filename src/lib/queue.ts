import type { Word } from '../data/hsk1'
import type { Deck, DailyStats } from './storage'

export const NEW_PER_DAY = 10

export function dueWords(words: Word[], deck: Deck, now = Date.now()): Word[] {
  return words.filter((w) => deck[w.id] && deck[w.id].due <= now).sort((a, b) => deck[a.id].due - deck[b.id].due)
}

export function newWords(words: Word[], deck: Deck, stats: DailyStats): Word[] {
  const remaining = Math.max(0, NEW_PER_DAY - stats.newSeen)
  return words.filter((w) => !deck[w.id]).slice(0, remaining)
}

/** File de révision du jour : cartes dues, puis nouvelles cartes (limitées). */
export function buildQueue(words: Word[], deck: Deck, stats: DailyStats): Word[] {
  return [...dueWords(words, deck), ...newWords(words, deck, stats)]
}

/** Cartes à revoir en avance (quand la session du jour est terminée). */
export function aheadQueue(words: Word[], deck: Deck, count = 10): Word[] {
  const learned = words.filter((w) => deck[w.id]).sort((a, b) => deck[a.id].due - deck[b.id].due)
  const fresh = words.filter((w) => !deck[w.id])
  return [...fresh, ...learned].slice(0, count)
}

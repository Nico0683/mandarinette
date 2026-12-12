import { levelOf, type Word } from '../data/vocab'
import type { Settings } from './settings'
import type { Deck, DailyStats } from './storage'

/** Cartes dues (tous niveaux confondus : une carte apprise reste à réviser). */
export function dueWords(words: Word[], deck: Deck, now = Date.now()): Word[] {
  return words.filter((w) => deck[w.id] && deck[w.id].due <= now).sort((a, b) => deck[a.id].due - deck[b.id].due)
}

/** Mots des niveaux choisis pas encore étudiés, dans l'ordre d'apprentissage (niveau, puis fréquence). */
export function unseenWords(words: Word[], deck: Deck, settings: Settings): Word[] {
  const levels = new Set(settings.levels)
  return words
    .filter((w) => !deck[w.id] && levels.has(levelOf(w, settings.system) ?? 0))
    .sort((a, b) => (levelOf(a, settings.system) ?? 99) - (levelOf(b, settings.system) ?? 99) || a.freq - b.freq)
}

/** File de révision du jour : cartes dues, puis nouvelles cartes (limitées par jour). */
export function buildQueue(words: Word[], deck: Deck, stats: DailyStats, settings: Settings): Word[] {
  const remaining = Math.max(0, settings.newPerDay - stats.newSeen)
  return [...dueWords(words, deck), ...unseenWords(words, deck, settings).slice(0, remaining)]
}

/** Quand la session du jour est finie : nouvelles cartes supplémentaires puis révisions en avance. */
export function aheadQueue(words: Word[], deck: Deck, settings: Settings, count = 10): Word[] {
  const fresh = unseenWords(words, deck, settings).slice(0, count)
  const learned = words.filter((w) => deck[w.id]).sort((a, b) => deck[a.id].due - deck[b.id].due)
  return [...fresh, ...learned].slice(0, count)
}

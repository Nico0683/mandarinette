import { levelOf, type Word } from '../data/vocab'
import type { Settings } from './settings'
import type { Deck, DailyStats } from './storage'

/** Cartes dues (tous niveaux confondus : une carte apprise reste à réviser). */
export function dueWords(words: Word[], deck: Deck, now = Date.now()): Word[] {
  return words.filter((w) => deck[w.id] && deck[w.id].due <= now).sort((a, b) => deck[a.id].due - deck[b.id].due)
}

/** Le mot fait-il partie de ce qu'on apprend : le thème choisi, sinon les niveaux choisis ? */
export function inScope(w: Word, settings: Settings): boolean {
  if (settings.theme) return !!w.themes?.includes(settings.theme)
  return settings.levels.includes(levelOf(w, settings.system) ?? 0)
}

/** Mots à apprendre pas encore étudiés, dans l'ordre d'apprentissage (niveau, puis fréquence). */
export function unseenWords(words: Word[], deck: Deck, settings: Settings): Word[] {
  return words
    .filter((w) => !deck[w.id] && inScope(w, settings))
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

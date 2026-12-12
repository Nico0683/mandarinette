import { newCardState, startOfDay, type CardState } from './sm2'

const KEY = 'hanzi-fr:srs:v1'
const STATS_KEY = 'hanzi-fr:stats:v1'

export type Deck = Record<string, CardState>

export interface DailyStats {
  day: number
  reviewed: number
  newSeen: number
}

export function loadDeck(): Deck {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Deck
  } catch {
    return {}
  }
}

export function saveDeck(deck: Deck) {
  localStorage.setItem(KEY, JSON.stringify(deck))
}

export function getCard(deck: Deck, id: string): CardState {
  return deck[id] ?? newCardState()
}

export function loadStats(): DailyStats {
  const today = startOfDay(Date.now())
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY) ?? 'null') as DailyStats | null
    if (s && s.day === today) return s
  } catch {
    /* ignore */
  }
  return { day: today, reviewed: 0, newSeen: 0 }
}

export function saveStats(stats: DailyStats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats))
}

export function resetProgress() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(STATS_KEY)
}

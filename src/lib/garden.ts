import { MASTERED_DAYS } from './progress'
import type { Deck } from './storage'

/** État d'une plante du jardin (un mot étudié) */
export type Stage = 'thirsty' | 'sprout' | 'plant' | 'flower'

export function stageOf(deck: Deck, id: string, now = Date.now()): Stage | null {
  const c = deck[id]
  if (!c) return null
  if (c.due <= now) return 'thirsty'
  if (c.interval >= MASTERED_DAYS) return 'flower'
  if (c.interval >= 7) return 'plant'
  return 'sprout'
}

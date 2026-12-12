import { useCallback, useState } from 'react'
import { review, type Grade } from './sm2'
import { getCard, loadDeck, loadStats, resetProgress, saveDeck, saveStats, type Deck, type DailyStats } from './storage'

export function useDeck() {
  const [deck, setDeck] = useState<Deck>(loadDeck)
  const [stats, setStats] = useState<DailyStats>(loadStats)

  const grade = useCallback((id: string, g: Grade) => {
    setDeck((prev) => {
      const isNew = !prev[id]
      const card = review(getCard(prev, id), g)
      card.added = prev[id]?.added ?? (isNew ? card.lastReview : undefined)
      const next = { ...prev, [id]: card }
      saveDeck(next)
      setStats((s) => {
        const fresh = s.day === loadStats().day ? s : loadStats()
        const ns = { ...fresh, reviewed: fresh.reviewed + 1, newSeen: fresh.newSeen + (isNew ? 1 : 0) }
        saveStats(ns)
        return ns
      })
      return next
    })
  }, [])

  const reset = useCallback(() => {
    resetProgress()
    setDeck({})
    setStats(loadStats())
  }, [])

  return { deck, stats, grade, reset }
}

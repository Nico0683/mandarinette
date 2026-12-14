/** Records des mini-jeux (sur ce téléphone) */
export type GameId = 'chrono' | 'radicaux' | 'marche'

const KEY = 'hanzi-fr:games:v1'

export function loadRecords(): Partial<Record<GameId, number>> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Record<GameId, number>>
  } catch {
    return {}
  }
}

/** Enregistre le score ; renvoie true si c'est un nouveau record */
export function saveScore(game: GameId, score: number): boolean {
  const r = loadRecords()
  const best = r[game] ?? 0
  if (score <= best) return false
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...r, [game]: score }))
  } catch {
    /* stockage indisponible */
  }
  return true
}

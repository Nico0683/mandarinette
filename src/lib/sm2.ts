/** Algorithme SM-2 (SuperMemo 2) — https://super-memory.com/english/ol/sm2.htm */
export interface CardState {
  ease: number // facteur de facilité (EF), min 1.3
  interval: number // en jours
  reps: number // nombre de répétitions réussies d'affilée
  due: number // timestamp (ms) de la prochaine révision
  lastReview?: number
  /** Première fois que la carte a été étudiée */
  added?: number
  lapses: number
}

export type Grade = 0 | 1 | 2 | 3 | 4 | 5

const DAY = 24 * 60 * 60 * 1000

export function newCardState(now = Date.now()): CardState {
  return { ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 }
}

export function review(state: CardState, grade: Grade, now = Date.now()): CardState {
  let { ease, interval, reps, lapses } = state

  if (grade < 3) {
    reps = 0
    interval = 1
    if (state.reps > 0) lapses += 1
  } else {
    reps += 1
    if (reps === 1) interval = 1
    else if (reps === 2) interval = 6
    else interval = Math.round(interval * ease)
  }

  ease = ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
  if (ease < 1.3) ease = 1.3

  return { ease, interval, reps, lapses, lastReview: now, due: startOfDay(now) + interval * DAY }
}

/** Aperçu de l'intervalle obtenu pour chaque note (affiché sur les boutons). */
export function previewInterval(state: CardState, grade: Grade): number {
  return review(state, grade).interval
}

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function formatInterval(days: number): string {
  if (days <= 1) return '1 j'
  if (days < 30) return `${days} j`
  if (days < 365) return `${Math.round(days / 30)} mois`
  return `${(days / 365).toFixed(1)} an`
}

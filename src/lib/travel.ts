/** Phrases de voyage (contenu : scripts/travel-fr.mjs → data/travel.json) */
export interface TravelPhrase {
  zh: string
  py: string
  fr: string
  /** Conseil, avec « {汉字|pīnyīn} » */
  note?: string
}
export interface TravelTopic {
  id: string
  label: string
  zh: string
  phrases: TravelPhrase[]
}

let cache: Promise<TravelTopic[]> | null = null
export function loadTravel() {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/travel.json`).then(async (r) => {
    if (!r.ok) throw new Error(String(r.status))
    return ((await r.json()) as { topics: TravelTopic[] }).topics
  })
  cache.catch(() => (cache = null))
  return cache
}

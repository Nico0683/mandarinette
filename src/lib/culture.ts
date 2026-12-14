/** Leçons de culture (contenu : scripts/culture-fr.mjs → data/culture.json ; illustrations : culture/*.svg). */

export interface CultureCategory {
  id: string
  label: string
  zh: string
  py: string
}

export interface CultureLesson {
  id: string
  cat: string
  img: string
  title: string
  zh: string
  py: string
  /** Les textes contiennent « {汉字|pīnyīn} » pour chaque groupe de caractères */
  intro: string
  parts: [string, string][]
  fact: string
  /** [chinois, pinyin, français] */
  words: [string, string, string][]
  quiz: { q: string; c: string[]; a: number; why: string }[]
}

let cache: Promise<{ categories: CultureCategory[]; lessons: CultureLesson[] }> | null = null

export function loadCulture() {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/culture.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status))
    return r.json() as Promise<{ categories: CultureCategory[]; lessons: CultureLesson[] }>
  })
  cache.catch(() => (cache = null))
  return cache
}

export const cultureImage = (img: string) => `${import.meta.env.BASE_URL}culture/${img}.svg`

const KEY = 'hanzi-fr:culture:v1'

/** Meilleur score au quiz de chaque leçon (nombre de bonnes réponses) */
export function loadCultureScores(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

export function saveCultureScore(id: string, score: number) {
  const s = loadCultureScores()
  s[id] = Math.max(s[id] ?? 0, score)
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* stockage indisponible */
  }
}

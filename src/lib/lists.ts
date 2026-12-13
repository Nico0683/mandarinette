import { useSyncExternalStore } from 'react'

/** Listes de mots : Favoris, Difficiles, et listes personnelles (Voyage, Cours…). */
export interface WordList {
  id: string
  name: string
  /** Identifiants des mots, du plus récent au plus ancien */
  words: string[]
  created: number
}

const KEY = 'hanzi-fr:lists:v1'
export const FAVORITES = 'fav'
export const HARD = 'hard'
const BUILT_IN: WordList[] = [
  { id: FAVORITES, name: 'Favoris', words: [], created: 0 },
  { id: HARD, name: 'Difficiles', words: [], created: 0 },
]
export const isBuiltIn = (id: string) => id === FAVORITES || id === HARD

function load(): WordList[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as WordList[] | null
    if (Array.isArray(saved)) {
      // les listes intégrées existent toujours, en tête
      const rest = saved.filter((l) => !isBuiltIn(l.id))
      return [...BUILT_IN.map((b) => saved.find((l) => l.id === b.id) ?? b), ...rest]
    }
  } catch {
    /* ignore */
  }
  return BUILT_IN
}

let lists = load()
const subs = new Set<() => void>()

function set(next: WordList[]) {
  lists = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* stockage indisponible */
  }
  for (const f of subs) f()
}

function subscribe(f: () => void) {
  subs.add(f)
  return () => subs.delete(f)
}

export function useLists(): WordList[] {
  return useSyncExternalStore(subscribe, () => lists)
}

export function inList(listId: string, wordId: string): boolean {
  return lists.find((l) => l.id === listId)?.words.includes(wordId) ?? false
}

export function toggleWord(listId: string, wordId: string, on?: boolean) {
  set(
    lists.map((l) => {
      if (l.id !== listId) return l
      const has = l.words.includes(wordId)
      const want = on ?? !has
      if (want === has) return l
      return { ...l, words: want ? [wordId, ...l.words] : l.words.filter((w) => w !== wordId) }
    }),
  )
}

export function addWords(listId: string, ids: string[]) {
  set(lists.map((l) => (l.id === listId ? { ...l, words: [...ids.filter((i) => !l.words.includes(i)), ...l.words] } : l)))
}

export function createList(name: string): WordList {
  const l: WordList = { id: `l${Date.now().toString(36)}`, name: name.trim().slice(0, 40), words: [], created: Date.now() }
  set([...lists, l])
  return l
}

export function renameList(id: string, name: string) {
  if (isBuiltIn(id) || !name.trim()) return
  set(lists.map((l) => (l.id === id ? { ...l, name: name.trim().slice(0, 40) } : l)))
}

export function deleteList(id: string) {
  if (isBuiltIn(id)) return
  set(lists.filter((l) => l.id !== id))
}

/** Suggestions de noms pour une nouvelle liste */
export const LIST_IDEAS = ['Voyage', 'Cours', 'Travail', 'Vu dans la rue', 'Séries et films', 'Cuisine']

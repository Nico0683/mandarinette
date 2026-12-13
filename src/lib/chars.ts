/** Radicaux et composants des caractères (d'après Make Me a Hanzi, LGPL-3 : voir data/LICENSE-chars.txt). */

export type Etymology = 's' | 'i' | 'p' | ''

export interface CharParts {
  char: string
  radical: string
  components: string[]
  /** s : idéophonogramme (un élément pour le sens, un pour le son), i : idéogramme composé, p : pictogramme */
  type: Etymology
  semantic: string
  phonetic: string
}

interface Raw {
  chars: Record<string, [string, string, Etymology, string, string]>
  names: Record<string, [string, string]>
  variants: Record<string, string>
}

let cache: Promise<Raw> | null = null
let data: Raw | null = null

export function loadChars(): Promise<Raw> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/chars.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<Raw>
    })
    .then((d) => (data = d))
  cache.catch(() => (cache = null))
  return cache
}

export function charsReady(): boolean {
  return data !== null
}

export function charParts(c: string): CharParts | null {
  const e = data?.chars[c]
  if (!e) return null
  return { char: c, radical: e[0], components: [...e[1]], type: e[2], semantic: e[3], phonetic: e[4] }
}

/** Nom français et pinyin d'un composant */
export function partName(c: string): { fr: string; pinyin: string } {
  const n = data?.names[c]
  return { fr: n?.[0] ?? '', pinyin: n?.[1] ?? '' }
}

/** Forme pleine d'un radical abrégé (亻 → 人), ou null */
export function variantOf(c: string): string | null {
  return data?.variants[c] ?? null
}

export interface RadicalEntry {
  radical: string
  chars: string[]
}

/** Radicaux du vocabulaire, du plus fréquent au plus rare, avec leurs caractères */
export function radicalIndex(): RadicalEntry[] {
  if (!data) return []
  const m = new Map<string, string[]>()
  for (const [c, e] of Object.entries(data.chars)) {
    const l = m.get(e[0]) ?? []
    l.push(c)
    m.set(e[0], l)
  }
  return [...m.entries()].map(([radical, chars]) => ({ radical, chars })).sort((a, b) => b.chars.length - a.chars.length)
}

/** Caractères du vocabulaire qui contiennent ce composant (radical ou non) */
export function charsWith(part: string): string[] {
  if (!data) return []
  return Object.entries(data.chars)
    .filter(([c, e]) => c !== part && (e[0] === part || e[1].includes(part)))
    .map(([c]) => c)
}

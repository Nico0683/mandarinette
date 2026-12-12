export interface Reading {
  pinyin: string
  fr: string[]
}

export interface Word {
  /** Identifiant = caractères simplifiés (uniques dans le vocabulaire) */
  id: string
  hanzi: string
  pinyin: string
  fr: string[]
  /** Niveau HSK 2.0 (1-6) */
  hsk2?: number
  /** Niveau HSK 3.0 (1-6, 7 = niveaux 7-9) */
  hsk3?: number
  /** Rang de fréquence (plus petit = plus courant) */
  freq: number
  /** Autres lectures (polyphones) */
  alt?: Reading[]
}

export type HskSystem = 'hsk3' | 'hsk2'

export const SYSTEMS: Record<HskSystem, { label: string; levels: number[] }> = {
  hsk3: { label: 'HSK 3.0', levels: [1, 2, 3, 4, 5, 6, 7] },
  hsk2: { label: 'HSK 2.0', levels: [1, 2, 3, 4, 5, 6] },
}

export function levelLabel(system: HskSystem, level: number): string {
  return system === 'hsk3' && level === 7 ? '7–9' : String(level)
}

export function levelOf(w: Word, system: HskSystem): number | undefined {
  return system === 'hsk3' ? w.hsk3 : w.hsk2
}

/** Libellé court pour un mot, ex. « HSK 1 » ou « HSK 2.0 · 3 » */
export function wordLevelLabel(w: Word, system: HskSystem): string {
  const l = levelOf(w, system)
  if (l) return `HSK ${levelLabel(system, l)}`
  const other: HskSystem = system === 'hsk3' ? 'hsk2' : 'hsk3'
  const lo = levelOf(w, other)
  return lo ? `${SYSTEMS[other].label} · ${levelLabel(other, lo)}` : 'HSK'
}

interface RawWord {
  h: string
  p: string
  f: string[]
  q: number
  o?: number
  n?: number
  x?: [string, string[]][]
}

let cache: Promise<Word[]> | null = null

/** Charge le vocabulaire HSK complet (≈ 11 500 mots, ~370 ko gzip). */
export function loadVocab(): Promise<Word[]> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/hsk.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json() as Promise<RawWord[]>
    })
    .then((raw) =>
      raw.map((r) => ({
        id: r.h,
        hanzi: r.h,
        pinyin: r.p,
        fr: r.f,
        hsk2: r.o,
        hsk3: r.n,
        freq: r.q,
        alt: r.x?.map(([pinyin, fr]) => ({ pinyin, fr })),
      })),
    )
    .catch((e) => {
      cache = null
      throw e
    })
  return cache
}

/** Phrases d'exemple (Tatoeba, CC BY 2.0 FR) : public/examples/<n>.json, voir scripts/build-examples.mjs */

export interface ExampleToken {
  /** Caractères du segment (simplifiés) */
  simp: string
  /** Mêmes caractères en traditionnel */
  trad: string
  /** Pinyin du segment ('' pour la ponctuation) */
  p: string
}

export interface Example {
  tokens: ExampleToken[]
  simp: string
  trad: string
  fr: string
  /** Numéro de la phrase sur tatoeba.org */
  id: number
}

type Raw = [string, string, string, string, number]

const SHARDS = 64
const shards = new Map<number, Promise<Record<string, Raw[]>>>()

function shardOf(w: string) {
  let h = 0
  for (const c of w) h = (Math.imul(h, 31) + c.codePointAt(0)!) >>> 0
  return h % SHARDS
}

function load(n: number) {
  let p = shards.get(n)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}examples/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json() as Promise<Record<string, Raw[]>>
    })
    p.catch(() => shards.delete(n))
    shards.set(n, p)
  }
  return p
}

/** Exemples d'un mot (simplifié), du plus simple au plus difficile */
export async function loadExamples(word: string): Promise<Example[]> {
  const raw = (await load(shardOf(word)))[word] ?? []
  return raw.map(([t, p, trad0, fr, id]) => {
    const parts = t.split('|')
    const pys = p.split('|')
    const simp = parts.join('')
    const trad = trad0 || simp
    const tc = [...trad]
    let i = 0
    const tokens = parts.map((s, k) => {
      const n = [...s].length
      const tok = { simp: s, trad: tc.slice(i, i + n).join(''), p: pys[k] ?? '' }
      i += n
      return tok
    })
    return { tokens, simp, trad, fr, id }
  })
}

export const TATOEBA_URL = (id: number) => `https://tatoeba.org/fr/sentences/show/${id}`

/**
 * Découpage d'un texte chinois en mots (plus long mot connu d'abord),
 * avec le vocabulaire HSK puis le dictionnaire étendu (CFDICT / CxDICT) chargé par morceaux.
 */
import { pinyin as toPinyin } from 'pinyin-pro'
import type { Word } from '../data/vocab'
import { numberedToAccented } from './pinyin'

/** [autre forme ou "", pinyin numéroté, "sens ; sens", drapeaux : 1 traduction automatique, 2 clé traditionnelle] */
type DictEntry = [string, string, string, number?]

export interface Token {
  text: string
  /** Mot chinois (sinon ponctuation, chiffres, lettres) */
  han: boolean
  pinyin?: string
  fr?: string[]
  /** Mot du vocabulaire HSK, ou mot du dictionnaire étendu présenté comme un Word */
  word?: Word
  /** Traduction automatique, moins sûre */
  auto?: boolean
  /** Hors vocabulaire HSK */
  extra?: boolean
}

const SHARDS = 64
const shards = new Map<number, Promise<Record<string, DictEntry>>>()
const HAN = /[㐀-鿿豈-﫿\u{20000}-\u{2ffff}]/u

function shard(n: number) {
  let p = shards.get(n)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}dict/${n}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, DictEntry>>) : {}))
      .catch(() => {
        shards.delete(n)
        return {}
      })
    shards.set(n, p)
  }
  return p
}

let vocabIndex: { words: Word[]; map: Map<string, Word> } | null = null
function index(words: Word[]) {
  if (vocabIndex?.words === words) return vocabIndex.map
  const map = new Map<string, Word>()
  // les mots les plus courants d'abord : un caractère partagé garde sa lecture la plus fréquente
  for (const w of [...words].sort((a, b) => a.freq - b.freq)) {
    for (const f of [w.hanzi, w.trad, ...(w.alt ?? []).map((a) => a.trad ?? '')]) if (f && !map.has(f)) map.set(f, w)
  }
  vocabIndex = { words, map }
  return map
}

const MAX_LEN = 8

/** Découpe tout le texte ; charge d'abord les morceaux de dictionnaire nécessaires */
export async function segment(text: string, words: Word[]): Promise<Token[]> {
  const vocab = index(words)
  const chars = [...text]
  const need = new Set(chars.filter((c) => HAN.test(c)).map((c) => c.codePointAt(0)! % SHARDS))
  const loaded = await Promise.all([...need].map(async (n) => [n, await shard(n)] as const))
  const dict = new Map(loaded)
  const lookup = (s: string): DictEntry | undefined => dict.get(s.codePointAt(0)! % SHARDS)?.[s]

  const entry = (s: string): Token | null => {
    const w = vocab.get(s)
    if (w) {
      const alt = w.alt?.find((a) => a.trad === s)
      return { text: s, han: true, pinyin: alt?.pinyin ?? w.pinyin, fr: alt?.fr ?? w.fr, word: w }
    }
    const e = lookup(s)
    if (!e) return null
    const p = numberedToAccented(e[1].toLowerCase()).replace(/\s+/g, '')
    const fr = e[2].split(' ; ')
    const flags = e[3] ?? 0
    const simp = flags & 2 ? e[0] : s
    const trad = flags & 2 ? s : e[0] || s
    return {
      text: s,
      han: true,
      pinyin: p,
      fr,
      auto: (flags & 1) === 1,
      extra: true,
      word: { id: `dict:${simp}`, hanzi: simp, trad, pinyin: p, fr, freq: Infinity },
    }
  }

  const tokens: Token[] = []
  let i = 0
  while (i < chars.length) {
    const c = chars[i]
    if (!HAN.test(c)) {
      // suite de caractères non chinois (chiffres, lettres, ponctuation)
      let j = i
      while (j < chars.length && !HAN.test(chars[j])) j++
      const t = chars.slice(i, j).join('')
      if (t.trim()) tokens.push({ text: t.trim(), han: false })
      i = j
      continue
    }
    // Le mot le plus long d'abord ; une traduction automatique (moins sûre) ne passe
    // devant un vrai mot du dictionnaire que s'il ne reste qu'un caractère seul.
    let found: Token | null = null
    let auto: Token | null = null
    for (let len = Math.min(MAX_LEN, chars.length - i); len >= 1 && !found; len--) {
      const s = chars.slice(i, i + len).join('')
      if (len > 1 && !chars.slice(i, i + len).every((x) => HAN.test(x))) continue
      const t = entry(s)
      if (!t) continue
      if (t.auto) auto ??= t
      else found = auto && len < 2 ? auto : t
    }
    found ??= auto
    if (!found) found = { text: c, han: true, pinyin: toPinyin(c), extra: true }
    tokens.push(found)
    i += [...found.text].length
  }
  return tokens
}

/**
 * Français → chinois pour le scanner : chaque mot (ou groupe de mots) français
 * est rapproché d'un mot du vocabulaire HSK dont c'est le sens.
 * Pas de traduction de phrase : les mots outils (le, de, et…) restent sans traduction.
 */
import type { Word } from '../data/vocab'
import { normalizeFr } from './pinyin'

export interface FrToken {
  /** Texte tel qu'il apparaît */
  text: string
  /** Mot chinois proposé */
  word?: Word
  /** Mot outil, non traduit */
  stop?: boolean
}

const STOP = new Set(
  (
    'le la les l un une des de du d et ou a au aux en pour par sur sous dans avec sans ce cet cette ces se s sa son ses ' +
    'mon ma mes ton ta tes notre nos votre vos leur leurs il elle ils elles je j tu nous vous on que qu qui quoi dont ' +
    'est sont ete etre ai as avons avez ont ne n y c m t lui me te'
  ).split(' '),
)

const MAX_WORDS = 4

/** Formules courantes absentes du vocabulaire HSK en tant que mots */
const PHRASES: [string, string, string, string][] = [
  ['bonjour', '你好', 'nǐhǎo', 'bonjour'],
  ['salut', '你好', 'nǐhǎo', 'bonjour'],
  ['bonsoir', '晚上好', 'wǎnshang hǎo', 'bonsoir'],
  ['bonne nuit', '晚安', 'wǎn’ān', 'bonne nuit'],
  ['s il vous plait', '请', 'qǐng', 's’il vous plaît'],
  ['excusez moi', '不好意思', 'bùhǎoyìsi', 'excusez-moi'],
  ['de rien', '不客气', 'bùkèqi', 'de rien'],
  ['ferme', '关门', 'guānmén', 'fermé (magasin)'],
  ['ouvert', '营业', 'yíngyè', 'ouvert (magasin)'],
  ['defense de fumer', '禁止吸烟', 'jìnzhǐ xīyān', 'interdit de fumer'],
  ['interdit de fumer', '禁止吸烟', 'jìnzhǐ xīyān', 'interdit de fumer'],
  ['sortie de secours', '安全出口', 'ānquán chūkǒu', 'sortie de secours'],
  ['entree', '入口', 'rùkǒu', 'entrée'],
  ['tous les jours', '每天', 'měitiān', 'tous les jours'],
]

let cache: { words: Word[]; map: Map<string, { w: Word; score: number }> } | null = null

const bareOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[.!?…]+$/, '')
    .replace(/[’'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Sens français → mot chinois (le plus courant, et dont c'est le sens principal), avec et sans accents */
function index(words: Word[]) {
  if (cache?.words === words) return cache.map
  const best = new Map<string, { w: Word; score: number }>()
  const put = (k: string, w: Word, score: number) => {
    const cur = best.get(k)
    if (!cur || score < cur.score) best.set(k, { w, score })
  }
  for (const w of words) {
    const senses = [...w.fr, ...(w.alt?.flatMap((a) => a.fr) ?? [])]
    senses.forEach((s, i) => {
      if (s.startsWith('(')) return
      const bare = bareOf(s)
      if (!bare || bare.split(' ').length > MAX_WORDS) return
      const score = i * 100_000 + w.freq + ([...w.hanzi].length > 4 ? 50_000 : 0)
      for (const k of [bare, bare.replace(/^(se |s )/, '')]) {
        put(k, w, score)
        put(`~${normalizeFr(k)}`, w, score + 1)
      }
    })
  }
  for (const [fr, hanzi, pinyin, sens] of PHRASES) {
    const w = words.find((x) => x.hanzi === hanzi) ?? { id: `dict:${hanzi}`, hanzi, trad: hanzi, pinyin: pinyin.replace(/\s+/g, ''), fr: [sens], freq: Infinity }
    best.set(fr, { w, score: -1 })
    best.set(`~${fr}`, { w, score: -1 })
  }
  cache = { words, map: best }
  return best
}

function find(map: Map<string, { w: Word; score: number }>, key: string, penalty = 0) {
  const a = map.get(key)
  const b = map.get(`~${normalizeFr(key)}`)
  const r = a && (!b || a.score <= b.score + 5000) ? a : b
  return r ? { w: r.w, score: r.score + penalty } : undefined
}

/** Formes de base possibles d'un mot (pluriel, féminin, conjugaisons courantes), la plus probable d'abord */
function lemmas(x: string): string[] {
  const out: string[] = []
  const add = (s: string) => s.length >= 2 && s !== x && !out.includes(s) && out.push(s)
  if (/ée?s?$/.test(x)) add(x.replace(/ée?s?$/, 'er'))
  if (/(ons|ez|ent)$/.test(x)) add(x.replace(/e?(ons|ez|ent)$/, 'er'))
  if (/(ait|ais|aient)$/.test(x)) add(x.replace(/(ait|ais|aient)$/, 'er'))
  if (/aux$/.test(x)) add(x.slice(0, -3) + 'al')
  if (/[sx]$/.test(x)) add(x.slice(0, -1))
  if (/es$/.test(x)) add(x.slice(0, -2))
  if (/euses?$/.test(x)) add(x.replace(/euses?$/, 'eur'))
  if (/ives?$/.test(x)) add(x.replace(/ives?$/, 'if'))
  if (/e$/.test(x)) add(x.slice(0, -1))
  if (/es?$/.test(x)) add(x.replace(/es?$/, 'er'))
  if (/(issez|issons|issent|is|it)$/.test(x)) add(x.replace(/(issez|issons|issent|is|it)$/, 'ir'))
  return out
}

/** Découpe une ligne française et propose un mot chinois pour chaque mot ou expression */
export function frToZh(line: string, words: Word[]): FrToken[] {
  const map = index(words)
  const raw = line.split(/(\s+|[’',.;:!?()«»"/]+)/).filter((t) => t && t.trim() && !/^[’',.;:!?()«»"/]+$/.test(t))
  const low = raw.map((t) => t.toLowerCase().replace(/-/g, ' '))
  const out: FrToken[] = []
  let i = 0
  while (i < raw.length) {
    let done = false
    // expressions de plusieurs mots d'abord (« pommes de terre », « salle de bain »)
    for (let n = Math.min(MAX_WORDS, raw.length - i); n >= 2 && !done; n--) {
      const part = low.slice(i, i + n)
      const r = find(map, part.join(' ')) ?? find(map, part.map((x) => x.replace(/s$/, '')).join(' '))
      if (r) {
        out.push({ text: raw.slice(i, i + n).join(' '), word: r.w })
        i += n
        done = true
      }
    }
    if (done) continue
    const t = low[i]
    const bare = normalizeFr(t)
    const phrase = map.get(bare)?.score === -1 ? map.get(bare) : undefined
    if (phrase) out.push({ text: raw[i], word: phrase.w })
    else if (STOP.has(bare) || /^\d+([.,]\d+)?$/.test(t) || t.length < 2) out.push({ text: raw[i], stop: true })
    else {
      // forme exacte ou forme de base : on garde le mot le plus courant
      const cands = [find(map, t), ...lemmas(t).map((l, k) => find(map, l, 20_000 + k))].filter((c) => !!c)
      cands.sort((a, b) => a.score - b.score)
      out.push({ text: raw[i], word: cands[0]?.w })
    }
    i++
  }
  return out
}

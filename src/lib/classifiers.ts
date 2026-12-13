/** Classificateurs 量词 (données : complete-hsk-vocabulary, MIT ; usages rédigés en français). */
import type { Word } from '../data/vocab'
import { shuffle } from './exercise'
import { splitPinyin } from './tones'

interface Raw {
  measures: Record<string, [string, string]>
  nouns: Record<string, string[]>
}

let cache: Promise<Raw> | null = null
let data: Raw | null = null

export function loadClassifiers(): Promise<Raw> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/classifiers.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<Raw>
    })
    .then((d) => (data = d))
  cache.catch(() => (cache = null))
  return cache
}

export const classifiersReady = () => data !== null

export interface Measure {
  char: string
  pinyin: string
  usage: string
}

export function measure(c: string): Measure | null {
  const m = data?.measures[c]
  return m ? { char: c, pinyin: m[0], usage: m[1] } : null
}

/** Classificateurs d'un nom (le plus spécifique d'abord, 个 en dernier) */
export function classifiersOf(id: string): string[] {
  const l = data?.nouns[id] ?? []
  return [...l.filter((c) => c !== '个'), ...l.filter((c) => c === '个')]
}

/** Tous les classificateurs, du plus employé au plus rare, avec leurs noms */
export function allMeasures(): (Measure & { nouns: string[] })[] {
  if (!data) return []
  const by = new Map<string, string[]>()
  for (const [n, l] of Object.entries(data.nouns)) for (const c of l) by.set(c, [...(by.get(c) ?? []), n])
  return Object.keys(data.measures).map((c) => ({ ...measure(c)!, nouns: by.get(c) ?? [] }))
}

/** Noms qui se comptent avec autre chose que 个, parmi ces mots */
export function countableNouns(words: Word[]): Word[] {
  return words.filter((w) => classifiersOf(w.id).some((c) => c !== '个'))
}

/** « 一 » se lit yí devant un 4e ton, yì devant les autres */
export function yiBefore(pinyin: string): string {
  const t = splitPinyin(pinyin, 1)?.find((x) => x.tone)?.tone
  return t === 4 ? 'yí' : 'yì'
}

const COMMON = ['本', '张', '条', '只', '辆', '件', '把', '位', '杯', '双', '台', '家', '座', '支', '块', '头', '朵', '棵', '封', '首', '间', '所', '部', '瓶', '篇', '顶', '匹', '颗', '根', '片', '份']

export interface MeasureChoice {
  id: string
  label: string
  correct: boolean
}

/** Bonne réponse (classificateur propre au nom) et 3 leurres courants */
export function measureChoices(w: Word): { answer: string; choices: MeasureChoice[] } {
  const own = classifiersOf(w.id)
  const answer = own[0]
  const wrong = shuffle(COMMON.filter((c) => !own.includes(c))).slice(0, 3)
  return { answer, choices: shuffle([answer, ...wrong]).map((c) => ({ id: c, label: c, correct: c === answer })) }
}

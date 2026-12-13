import { levelOf, SYSTEMS, type HskSystem, type Word } from '../data/vocab'
import type { Deck } from './storage'

/** Compétences entraînées */
export type Skill = 'meaning' | 'hanzi' | 'tone' | 'pinyin' | 'oral' | 'writing' | 'order' | 'cloze' | 'measure' | 'grammar' | 'culture'

export const SKILLS: Record<Skill, { label: string; zh: string }> = {
  meaning: { label: 'Sens', zh: '意' },
  hanzi: { label: 'Caractères', zh: '字' },
  tone: { label: 'Tons', zh: '声' },
  pinyin: { label: 'Pinyin', zh: '拼' },
  oral: { label: 'Oral', zh: '说' },
  writing: { label: 'Écriture', zh: '写' },
  order: { label: 'Phrases', zh: '句' },
  cloze: { label: 'Phrases à trous', zh: '填' },
  measure: { label: 'Classificateurs', zh: '量' },
  grammar: { label: 'Grammaire', zh: '语' },
  culture: { label: 'Culture', zh: '文' },
}

export interface SkillStat {
  correct: number
  total: number
}

export interface ProgressData {
  /** Nombre d'exercices par jour (clé AAAA-MM-JJ, heure locale) */
  activity: Record<string, number>
  skills: Partial<Record<Skill, SkillStat>>
}

const KEY = 'hanzi-fr:progress:v1'

export function dayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const j = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${j}`
}

export function loadProgress(): ProgressData {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ProgressData | null
    return { activity: p?.activity ?? {}, skills: p?.skills ?? {} }
  } catch {
    return { activity: {}, skills: {} }
  }
}

export function saveProgress(p: ProgressData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* stockage indisponible */
  }
}

export function recordActivity(p: ProgressData, skill?: Skill, correct?: boolean): ProgressData {
  const k = dayKey()
  const next: ProgressData = { activity: { ...p.activity, [k]: (p.activity[k] ?? 0) + 1 }, skills: { ...p.skills } }
  if (skill) {
    const s = next.skills[skill] ?? { correct: 0, total: 0 }
    next.skills[skill] = { correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }
  }
  return next
}

/** Série : nombre de jours consécutifs avec au moins un exercice (aujourd'hui ou jusqu'à hier). */
export function streak(activity: Record<string, number>): number {
  const d = new Date()
  if (!activity[dayKey(d)]) d.setDate(d.getDate() - 1)
  let n = 0
  while (activity[dayKey(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Derniers jours, du plus ancien au plus récent */
export function lastDays(activity: Record<string, number>, count = 14) {
  const out: { key: string; label: string; count: number }[] = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    out.push({ key: dayKey(d), label: d.toLocaleDateString('fr-FR', { weekday: 'narrow' }), count: activity[dayKey(d)] ?? 0 })
  }
  return out
}

/** Intervalle à partir duquel un mot est considéré comme maîtrisé (jours) */
export const MASTERED_DAYS = 21

export type WordState = 'new' | 'learning' | 'mastered'
export function wordState(deck: Deck, id: string): WordState {
  const c = deck[id]
  if (!c) return 'new'
  return c.interval >= MASTERED_DAYS ? 'mastered' : 'learning'
}

export interface LevelProgress {
  level: number
  total: number
  learning: number
  mastered: number
}

export function levelsProgress(words: Word[], deck: Deck, system: HskSystem): LevelProgress[] {
  const map = new Map(SYSTEMS[system].levels.map((l) => [l, { level: l, total: 0, learning: 0, mastered: 0 }]))
  for (const w of words) {
    const l = levelOf(w, system)
    const e = l ? map.get(l) : undefined
    if (!e) continue
    e.total++
    const s = wordState(deck, w.id)
    if (s === 'learning') e.learning++
    else if (s === 'mastered') e.mastered++
  }
  return [...map.values()]
}

/**
 * Niveau estimé : un niveau est « validé » quand 80 % de ses mots sont étudiés (dont la moitié maîtrisés).
 * Renvoie le dernier niveau validé (0 si aucun) et le niveau en cours avec son avancement (0-1).
 */
export function estimateLevel(levels: LevelProgress[]) {
  let validated = 0
  for (const l of levels) {
    const studied = (l.learning + l.mastered) / (l.total || 1)
    const mastered = l.mastered / (l.total || 1)
    if (studied >= 0.8 && mastered >= 0.4) validated = l.level
    else break
  }
  const current = levels.find((l) => l.level === validated + 1) ?? null
  const ratio = current ? (current.learning * 0.5 + current.mastered) / (current.total || 1) : 1
  return { validated, current, ratio }
}

/** Meilleure série de jours consécutifs */
export function bestStreak(activity: Record<string, number>): number {
  const days = Object.keys(activity).filter((k) => activity[k] > 0).sort()
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number)
    const cur = new Date(y, m - 1, d)
    const gap = prev ? Math.round((cur.getTime() - prev.getTime()) / 86_400_000) : 0
    run = prev && gap === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = cur
  }
  return best
}

/** Nombre de jours où l'objectif a été atteint */
export function goalDays(activity: Record<string, number>, goal: number): number {
  return Object.values(activity).filter((n) => n >= goal).length
}

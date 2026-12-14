import { BookText, Ear, Keyboard, Languages, Mic, PenLine, Puzzle, Ruler, Shuffle, Sparkles, TextCursorInput, type LucideIcon } from 'lucide-react'
import { levelOf, type Word } from '../data/vocab'
import type { Skill } from './progress'
import { inScope } from './queue'
import type { Settings } from './settings'
import type { Deck } from './storage'

/** Exercices de « Pratiquer » */
export type Mode = Skill | 'mix'

export const MODES: { id: Mode; title: string; desc: string; icon: LucideIcon; short?: string }[] = [
  { id: 'meaning', title: 'QCM · Sens', short: 'Sens', desc: '汉字 → français', icon: Languages },
  { id: 'hanzi', title: 'QCM · Caractères', short: 'Caractères', desc: 'français → 汉字', icon: Sparkles },
  { id: 'tone', title: 'QCM · Tons', short: 'Tons', desc: 'trouver le bon pinyin', icon: Ear },
  { id: 'pinyin', title: 'Pinyin au clavier', short: 'Pinyin', desc: 'écrire la prononciation', icon: Keyboard },
  { id: 'oral', title: 'Oral', desc: 'prononcer au micro', icon: Mic },
  { id: 'writing', title: 'Écriture', desc: 'tracer de mémoire', icon: PenLine },
  { id: 'order', title: 'Phrases en ordre', short: 'Ordre', desc: 'remettre les mots', icon: Puzzle },
  { id: 'cloze', title: 'Phrases à trous', short: 'Trous', desc: 'trouver le mot manquant', icon: TextCursorInput },
  { id: 'measure', title: 'Classificateurs', short: 'Classif.', desc: '一本书, 一只猫…', icon: Ruler },
  { id: 'grammar', title: 'Grammaire', short: 'Quiz gram.', desc: '了, 把, 比, 是…的…', icon: BookText },
  { id: 'mix', title: 'Mélange', desc: 'un peu de tout', icon: Shuffle },
]

/** Le menu, rangé par familles */
export const FAMILIES: { title: string; zh: string; modes: Mode[] }[] = [
  { title: 'Vocabulaire', zh: '词汇', modes: ['meaning', 'hanzi', 'pinyin'] },
  { title: 'Écoute et prononciation', zh: '听说', modes: ['tone', 'oral'] },
  { title: 'Écriture', zh: '书写', modes: ['writing'] },
  { title: 'Phrases et grammaire', zh: '句子', modes: ['order', 'cloze', 'measure', 'grammar'] },
]


/** Mots d'entraînement : ceux déjà étudiés (les plus fragiles d'abord), sinon les premiers des niveaux choisis */
export function practiceWords(words: Word[], deck: Deck, settings: Settings, focusIds?: string[]): { candidates: Word[]; studied: boolean } {
  if (focusIds) {
    const byId = new Map(words.map((w) => [w.id, w]))
    return { candidates: focusIds.map((id) => byId.get(id)).filter((w): w is Word => !!w), studied: true }
  }
  const st = words.filter((w) => deck[w.id]).sort((a, b) => deck[a.id].due - deck[b.id].due)
  if (st.length >= 8) return { candidates: st, studied: true }
  const fresh = words
    .filter((w) => !deck[w.id] && inScope(w, settings))
    .sort((a, b) => (levelOf(a, settings.system) ?? 0) - (levelOf(b, settings.system) ?? 0) || a.freq - b.freq)
  return { candidates: [...st, ...fresh].slice(0, 40), studied: false }
}

import type { HskSystem, Script } from '../data/vocab'

export interface Settings {
  system: HskSystem
  /** Niveaux d'où proviennent les nouvelles cartes */
  levels: number[]
  newPerDay: number
  /** Caractères simplifiés, traditionnels ou les deux */
  script: Script
  /** Colorer pinyin et caractères selon les tons */
  toneColors: boolean
  /** Thème à apprendre : les nouvelles cartes viennent de ce thème (tous niveaux) au lieu des niveaux */
  theme: string | null
  /** Apparence : suit le téléphone, ou forcée en clair / sombre */
  appearance: Appearance
  /** Objectif du jour : nombre de cartes et d'exercices */
  dailyGoal: number
  /** Rappel quotidien (notification, si le téléphone le permet) à partir de cette heure */
  reminder: { on: boolean; hour: number }
  /** Bruitages (bonne ou mauvaise réponse, traits, fin de série) */
  sounds: boolean
}

export type Appearance = 'auto' | 'light' | 'dark'

const KEY = 'hanzi-fr:settings:v1'
export const DEFAULT_SETTINGS: Settings = { system: 'hsk3', levels: [1], newPerDay: 10, script: 'both', toneColors: true, theme: null, appearance: 'auto', dailyGoal: 20, reminder: { on: false, hour: 19 }, sounds: true }

export function loadSettings(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Settings> | null
    return { ...DEFAULT_SETTINGS, ...s }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* stockage indisponible */
  }
}

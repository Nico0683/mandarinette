import type { HskSystem } from '../data/vocab'

export interface Settings {
  system: HskSystem
  /** Niveaux d'où proviennent les nouvelles cartes */
  levels: number[]
  newPerDay: number
}

const KEY = 'hanzi-fr:settings:v1'
export const DEFAULT_SETTINGS: Settings = { system: 'hsk3', levels: [1], newPerDay: 10 }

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

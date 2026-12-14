import { dayKey } from './progress'

const KEY = 'hanzi-fr:daily:v1'

/** La séance du jour a-t-elle déjà été faite aujourd'hui ? */
export function dailyDone(): boolean {
  try {
    return localStorage.getItem(KEY) === dayKey()
  } catch {
    return false
  }
}

export function markDaily() {
  try {
    localStorage.setItem(KEY, dayKey())
  } catch {
    /* stockage indisponible */
  }
}

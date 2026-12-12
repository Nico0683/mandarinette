import { newCardState, startOfDay, type CardState } from './sm2'

const KEY = 'hanzi-fr:srs:v1'
const STATS_KEY = 'hanzi-fr:stats:v1'

export type Deck = Record<string, CardState>

export interface DailyStats {
  day: number
  reviewed: number
  newSeen: number
}

/** Anciens identifiants (première version, 30 mots) → caractères */
const LEGACY_IDS: Record<string, string> = {
  nihao: '你好', xiexie: '谢谢', zaijian: '再见', wo: '我', ni: '你', 'ta-m': '他', 'ta-f': '她', women: '我们',
  shi: '是', bu: '不', hao: '好', ai: '爱', xihuan: '喜欢', chi: '吃', he: '喝', shui: '水', cha: '茶',
  mifan: '米饭', zhongguo: '中国', ren: '人', pengyou: '朋友', laoshi: '老师', xuesheng: '学生', jia: '家',
  da: '大', xiao: '小', yi: '一', er: '二', san: '三', jintian: '今天',
}

export function loadDeck(): Deck {
  try {
    const deck = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Deck
    let migrated = false
    for (const [old, id] of Object.entries(LEGACY_IDS)) {
      if (deck[old]) {
        deck[id] ??= deck[old]
        delete deck[old]
        migrated = true
      }
    }
    if (migrated) saveDeck(deck)
    return deck
  } catch {
    return {}
  }
}

export function saveDeck(deck: Deck) {
  try {
    localStorage.setItem(KEY, JSON.stringify(deck))
  } catch {
    /* stockage indisponible */
  }
}

export function getCard(deck: Deck, id: string): CardState {
  return deck[id] ?? newCardState()
}

export function loadStats(): DailyStats {
  const today = startOfDay(Date.now())
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY) ?? 'null') as DailyStats | null
    if (s && s.day === today) return s
  } catch {
    /* ignore */
  }
  return { day: today, reviewed: 0, newSeen: 0 }
}

export function saveStats(stats: DailyStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    /* stockage indisponible */
  }
}

export function resetProgress() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(STATS_KEY)
}

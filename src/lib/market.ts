/**
 * Mini-jeu « Le marché » : marchandises, prix et phrases de l'échange.
 * Aucune dépendance : le script d'enregistrement des voix l'importe aussi (liste de toutes les répliques).
 */

/** Morceau de phrase : caractères et pinyin (vide pour la ponctuation) */
export type Tok = [string, string]

export interface Good {
  zh: string
  py: string
  fr: string
  /** Pluriel ou forme avec article, pour la mission */
  frMany: string
  emoji: string
  unit: '斤' | '个'
  prices: number[]
}

export const GOODS: Good[] = [
  { zh: '苹果', py: 'píngguǒ', fr: 'pomme', frMany: 'pommes', emoji: '🍎', unit: '斤', prices: [6, 8, 12] },
  { zh: '香蕉', py: 'xiāngjiāo', fr: 'banane', frMany: 'bananes', emoji: '🍌', unit: '斤', prices: [4, 5, 7] },
  { zh: '西瓜', py: 'xīguā', fr: 'pastèque', frMany: 'pastèques', emoji: '🍉', unit: '个', prices: [15, 20, 25] },
  { zh: '葡萄', py: 'pútao', fr: 'raisin', frMany: 'raisin', emoji: '🍇', unit: '斤', prices: [9, 12, 15] },
  { zh: '橙子', py: 'chéngzi', fr: 'orange', frMany: 'oranges', emoji: '🍊', unit: '斤', prices: [5, 6, 9] },
  { zh: '草莓', py: 'cǎoméi', fr: 'fraise', frMany: 'fraises', emoji: '🍓', unit: '斤', prices: [18, 20, 25] },
  { zh: '桃子', py: 'táozi', fr: 'pêche', frMany: 'pêches', emoji: '🍑', unit: '斤', prices: [7, 8, 10] },
  { zh: '芒果', py: 'mángguǒ', fr: 'mangue', frMany: 'mangues', emoji: '🥭', unit: '个', prices: [4, 5, 6] },
  { zh: '包子', py: 'bāozi', fr: 'brioche baozi', frMany: 'baozi', emoji: '🥟', unit: '个', prices: [3, 4] },
  { zh: '梨', py: 'lí', fr: 'poire', frMany: 'poires', emoji: '🍐', unit: '斤', prices: [4, 6] },
]

export const UNIT_PY: Record<Good['unit'], string> = { 斤: 'jīn', 个: 'gè' }
export const QTY = [2, 3, 4, 5]

/** Prix après marchandage */
export const lower = (p: number) => (p >= 15 ? p - 5 : p >= 8 ? p - 2 : p - 1)

const DIG = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
const DPY = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ']

/** Nombre en chinois (0–999) ; `liang` : 两 pour 2 devant un classificateur ou 块 */
export function zhNum(n: number, liang = false): { zh: string; py: string } {
  if (n === 2 && liang) return { zh: '两', py: 'liǎng' }
  if (n < 10) return { zh: DIG[n], py: DPY[n] }
  if (n < 20) return { zh: `十${n % 10 ? DIG[n % 10] : ''}`, py: `shí${n % 10 ? ` ${DPY[n % 10]}` : ''}` }
  if (n < 100) {
    const t = Math.floor(n / 10)
    const u = n % 10
    return { zh: `${DIG[t]}十${u ? DIG[u] : ''}`, py: `${DPY[t]} shí${u ? ` ${DPY[u]}` : ''}` }
  }
  const h = Math.floor(n / 100)
  const r = n % 100
  const head = { zh: `${DIG[h]}百`, py: `${h === 1 ? 'yì' : DPY[h]} bǎi` }
  if (!r) return head
  if (r < 10) return { zh: `${head.zh}零${DIG[r]}`, py: `${head.py} líng ${DPY[r]}` }
  const t = Math.floor(r / 10)
  const u = r % 10
  return { zh: `${head.zh}${DIG[t]}十${u ? DIG[u] : ''}`, py: `${head.py} ${DPY[t]} shí${u ? ` ${DPY[u]}` : ''}` }
}

/** « 一 » devant le classificateur : yí devant un 4e ton (个), yì sinon (斤) */
const yiBefore = (u: Good['unit']) => (u === '个' ? 'yí' : 'yì')
const num = (n: number, liang = false): Tok => {
  const z = zhNum(n, liang)
  return [z.zh, z.py]
}

// --- Répliques -------------------------------------------------------------
export const greet = (): Tok[] => [['你好', 'nǐhǎo'], ['！', ''], ['要', 'yào'], ['什么', 'shénme'], ['？', '']]
export const askPrice = (g: Good): Tok[] => [[g.zh, g.py], ['多少钱', 'duōshao qián'], [`一${g.unit}`, `${yiBefore(g.unit)} ${UNIT_PY[g.unit]}`], ['？', '']]
export const priceIs = (g: Good, p: number): Tok[] => [[g.zh, g.py], num(p, true), ['块', 'kuài'], [`一${g.unit}`, `${yiBefore(g.unit)} ${UNIT_PY[g.unit]}`], ['。', '']]
export const bargain = (): Tok[] => [['太', 'tài'], ['贵', 'guì'], ['了', 'le'], ['！', ''], ['便宜', 'piányi'], ['一点儿', 'yìdiǎnr'], ['吧', 'ba'], ['！', '']]
export const agree = (g: Good, p: number): Tok[] => [['好吧', 'hǎo ba'], ['，', ''], num(p, true), ['块', 'kuài'], [`一${g.unit}`, `${yiBefore(g.unit)} ${UNIT_PY[g.unit]}`], ['。', '']]
export const order = (g: Good, q: number, wrongTwo = false, unit: Good['unit'] = g.unit): Tok[] => [
  ['我', 'wǒ'],
  ['要', 'yào'],
  q === 2 && wrongTwo ? ['二', 'èr'] : num(q, true),
  [unit, UNIT_PY[unit]],
  [g.zh, g.py],
  ['。', ''],
]
export const total = (t: number): Tok[] => [['一共', 'yígòng'], num(t), ['块', 'kuài'], ['。', '']]
export const thanks = (): Tok[] => [['谢谢', 'xièxie'], ['！', ''], ['慢走', 'màn zǒu'], ['！', '']]

/** Toutes les répliques possibles (pour l'enregistrement des voix) */
export function allLines(): Tok[][] {
  const out: Tok[][] = [greet(), bargain(), thanks()]
  const totals = new Set<number>()
  for (const g of GOODS) {
    out.push(askPrice(g))
    for (const q of QTY) out.push(order(g, q))
    for (const p of g.prices) {
      out.push(priceIs(g, p), agree(g, lower(p)))
      for (const q of QTY) totals.add(p * q).add(lower(p) * q)
    }
  }
  for (const t of totals) out.push(total(t))
  return out
}

export const zhOf = (t: Tok[]) => t.map((x) => x[0]).join('')
export function pyOf(t: Tok[]): string {
  const s = t
    .map((x) => (x[1] ? ` ${x[1]}` : x[0].replace('，', ',').replace('。', '.').replace('！', '!').replace('？', '?')))
    .join('')
    .trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

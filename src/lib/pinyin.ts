const TONE_MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

/** Indice de la voyelle qui porte le ton, selon les règles standard. */
function toneVowelIndex(syllable: string): number {
  const s = syllable.toLowerCase()
  const a = s.indexOf('a')
  if (a >= 0) return a
  const e = s.indexOf('e')
  if (e >= 0) return e
  const ou = s.indexOf('ou')
  if (ou >= 0) return ou
  for (let i = s.length - 1; i >= 0; i--) {
    if ('iouü'.includes(s[i])) return i
  }
  return -1
}

function applyTone(syllable: string, tone: number): string {
  const base = syllable.replace(/u:|v/g, 'ü').replace(/U:|V/g, 'Ü')
  if (tone < 1 || tone > 4) return base // ton neutre (5 ou 0)
  const idx = toneVowelIndex(base)
  if (idx < 0) return base
  const ch = base[idx]
  const lower = ch.toLowerCase()
  let marked = TONE_MARKS[lower]?.[tone - 1] ?? ch
  if (ch !== lower) marked = marked.toUpperCase()
  return base.slice(0, idx) + marked + base.slice(idx + 1)
}

/**
 * Convertit du pinyin numéroté en pinyin accentué.
 * « wo3 ai4 ni3 » → « wǒ ài nǐ », « nv3 » → « nǚ », « xian4zai4 » → « xiànzài ».
 */
export function numberedToAccented(input: string): string {
  return input.replace(/([a-zA-ZüÜ:]+?)([0-5])/g, (_, syl: string, t: string) =>
    applyTone(syl, Number(t)),
  )
}

/** Retire accents et tons : utile pour la recherche tolérante. */
export function stripTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/u:|v/gi, 'u')
    .replace(/[0-5]/g, '')
    .toLowerCase()
}

/** Normalisation pour comparer du texte français (sans accents ni casse). */
export function normalizeFr(input: string): string {
  return input.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export const HAN_RE = /\p{Script=Han}/u

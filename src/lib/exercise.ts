import { pinyin as toPinyin } from 'pinyin-pro'
import { levelOf, mainForm, type HskSystem, type Script, type Word } from '../data/vocab'
import { numberedToAccented, stripTones } from './pinyin'

export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

const compact = (s: string) => s.normalize('NFC').replace(/[\s'’-]/g, '').toLowerCase()

/** Mots « voisins » pour fabriquer des leurres crédibles : même niveau, puis fréquence proche. */
function neighbours(word: Word, pool: Word[], system: HskSystem, n: number, accept: (w: Word) => boolean): Word[] {
  const lvl = levelOf(word, system)
  const sameLevel = pool.filter((w) => w.id !== word.id && levelOf(w, system) === lvl && accept(w))
  const others = pool.filter((w) => w.id !== word.id && levelOf(w, system) !== lvl && accept(w))
  const near = [...sameLevel, ...others.sort((a, b) => Math.abs(a.freq - word.freq) - Math.abs(b.freq - word.freq)).slice(0, 60)]
  return shuffle(near).slice(0, n)
}

export interface Choice {
  id: string
  label: string
  correct: boolean
}

const meaningLabel = (w: Word) => w.fr.slice(0, 2).join(', ')

/** QCM sens : on voit les caractères, on choisit la traduction. */
export function meaningChoices(word: Word, pool: Word[], system: HskSystem): Choice[] {
  const own = new Set(word.fr.map((f) => f.toLowerCase()))
  const wrong = neighbours(word, pool, system, 3, (w) => !w.fr.some((f) => own.has(f.toLowerCase())))
  return shuffle([word, ...wrong].map((w) => ({ id: w.id, label: meaningLabel(w), correct: w.id === word.id })))
}

/** QCM caractères : on voit la traduction, on choisit les caractères (même longueur si possible). */
export function hanziChoices(word: Word, pool: Word[], system: HskSystem, script: Script): Choice[] {
  let wrong = neighbours(word, pool, system, 3, (w) => w.hanzi.length === word.hanzi.length && w.pinyin !== word.pinyin)
  if (wrong.length < 3) wrong = [...wrong, ...neighbours(word, pool, system, 3 - wrong.length, (w) => !wrong.includes(w))]
  return shuffle([word, ...wrong].map((w) => ({ id: w.id, label: mainForm(w, script), correct: w.id === word.id })))
}

/** Syllabes numérotées du pinyin principal du mot, si on peut les retrouver de façon sûre. */
function numberedSyllables(word: Word): string[] | null {
  const syl = toPinyin(word.hanzi, { toneType: 'num', type: 'array', v: true }) as string[]
  const rebuilt = numberedToAccented(syl.map((s) => s.replace(/0$/, '5')).join(' '))
  return compact(rebuilt) === compact(word.pinyin) ? syl.map((s) => s.replace(/0$/, '5')) : null
}

function joinAccented(syl: string[]) {
  return syl
    .map((s, i) => {
      const acc = numberedToAccented(s)
      return i > 0 && /^[aeoāáǎàēéěèōóǒò]/.test(acc) ? `'${acc}` : acc
    })
    .join('')
}

/** QCM tons : même syllabes, tons différents (ex. diànnǎo / diānnáo / diànnào…). */
export function toneChoices(word: Word, pool: Word[], system: HskSystem): Choice[] {
  const syl = numberedSyllables(word)
  const labels = new Set([word.pinyin])
  if (syl) {
    for (let tries = 0; labels.size < 4 && tries < 60; tries++) {
      const variant = syl.map((s) => {
        if (Math.random() < 0.55 || syl.length === 1) {
          const base = s.replace(/[1-5]$/, '')
          return base + (1 + Math.floor(Math.random() * 4))
        }
        return s
      })
      labels.add(joinAccented(variant))
    }
  }
  // Repli : pinyin d'autres mots proches
  if (labels.size < 4) {
    for (const w of neighbours(word, pool, system, 10, (w) => w.hanzi.length === word.hanzi.length)) {
      if (labels.size >= 4) break
      labels.add(w.pinyin)
    }
  }
  return shuffle([...labels].map((label) => ({ id: label, label, correct: label === word.pinyin })))
}

export type PinyinVerdict = 'correct' | 'tones' | 'wrong'

/** Vérifie une saisie de pinyin (chiffres « dian4nao3 » ou accents, espaces libres). */
export function checkPinyin(input: string, word: Word): PinyinVerdict {
  const typed = compact(numberedToAccented(input.trim()).replace(/5/g, ''))
  if (!typed) return 'wrong'
  const readings = [word.pinyin, ...(word.alt?.map((a) => a.pinyin) ?? [])]
  if (readings.some((r) => compact(r) === typed)) return 'correct'
  if (readings.some((r) => compact(stripTones(r)) === compact(stripTones(typed)))) return 'tones'
  return 'wrong'
}

/** Vérifie ce que la reconnaissance vocale a entendu. */
export function checkSpeech(heard: string[], word: Word): { ok: boolean; best: string } {
  const target = compact(stripTones(word.pinyin))
  for (const h of heard) {
    const clean = h.replace(/[\s，。,.!?！？、]/g, '')
    if (clean.includes(word.hanzi) || clean.includes(word.trad)) return { ok: true, best: clean }
    const py = compact(stripTones(toPinyin(clean, { toneType: 'none' })))
    if (py === target || py.includes(target)) return { ok: true, best: clean }
  }
  return { ok: false, best: heard[0]?.replace(/[\s，。,.!?！？、]/g, '') ?? '' }
}

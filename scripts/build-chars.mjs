// Radicaux et composants des caractères du vocabulaire, d'après Make Me a Hanzi (dictionary.txt, LGPL-3).
// Usage : node scripts/build-chars.mjs  →  public/data/chars.json
// { chars: { 字: [radical, composants, type, sémantique, phonétique] }, names: { 字: [sens, pinyin] }, variants: { 亻: '人' } }
// Modifications : on ne garde que les caractères du vocabulaire HSK, les composants de premier niveau,
// et on remplace les définitions anglaises par des noms français.
import { readFileSync, writeFileSync } from 'node:fs'

const vocab = JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))
const radicalNames = JSON.parse(readFileSync('scripts/radicals-fr.json', 'utf8'))
const mmah = new Map(
  readFileSync('scripts/sources/mmah-dictionary.txt', 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l))
    .map((e) => [e.character, e]),
)

// Formes de radicaux qui changent d'aspect selon leur place dans le caractère
const VARIANTS = {
  亻: '人', 氵: '水', 氺: '水', 扌: '手', 忄: '心', '⺗': '心', 讠: '言', 纟: '糸', 钅: '金', 饣: '食', 刂: '刀', 礻: '示',
  衤: '衣', '⺮': '竹', 犭: '犬', 灬: '火', '⺼': '肉', 攵: '攴', 罒: '网', '⺳': '网', 王: '玉', 耂: '老', 爫: '爪', 冫: '冰',
  辶: '辵', 艹: '艸', '⺌': '小', 丷: '八', 㔾: '卩', '⺊': '卜',
}

// Sens d'un mot du vocabulaire, raccourci
const gloss = new Map()
const vpy = new Map()
for (const w of vocab) if ([...w.h].length === 1 && !vpy.has(w.h)) vpy.set(w.h, w.p)
for (const w of vocab) if (!gloss.has(w.h)) gloss.set(w.h, w.f[0].replace(/\s*\(.*?\)\s*/g, ' ').trim())
const cfdict = new Map()
for (const l of readFileSync('scripts/sources/cfdict.u8', 'utf8').split('\n')) {
  const m = /^\S+ (\S+) \[[^\]]+\] \/(.+)\/$/.exec(l.trimEnd())
  if (m && [...m[1]].length === 1 && !cfdict.has(m[1])) {
    const g = m[2]
      .split('/')
      .map((x) => x.replace(/\s*\(.*?\)\s*/g, ' ').trim())
      .find((x) => x && !/^(variante|voir|nom de famille|radical|ancienne forme|forme)/i.test(x) && !/[\u4e00-\u9fff]/.test(x))
    if (g) cfdict.set(m[1], g)
  }
}

/** Composants de premier niveau d'une description IDS (opérateurs ⿰⿱…) */
function components(ids) {
  const s = [...ids]
  let i = 0
  const arity = (c) => ('⿲⿳'.includes(c) ? 3 : /[⿰-⿻]/.test(c) ? 2 : 0)
  function node() {
    const c = s[i++]
    const n = arity(c)
    if (!n) return c
    const kids = []
    for (let k = 0; k < n; k++) kids.push(node())
    return kids
  }
  const root = node()
  if (!Array.isArray(root)) return []
  const flat = (x) => (Array.isArray(x) ? x.flatMap(flat) : [x])
  // un sous-arbre (sans caractère propre) est remplacé par ses feuilles
  return root.flatMap(flat).filter((c) => c && c !== '？')
}

const chars = {}
const used = new Set()
const set = new Set(vocab.flatMap((w) => [...w.h]))
for (const c of [...set].sort()) {
  const e = mmah.get(c)
  if (!e) continue
  const comps = components(e.decomposition ?? '')
  const et = e.etymology ?? {}
  const type = { pictophonetic: 's', ideographic: 'i', pictographic: 'p' }[et.type] ?? ''
  chars[c] = [e.radical, comps.join(''), type, et.semantic ?? '', et.phonetic ?? '']
  for (const x of [e.radical, ...comps, et.semantic, et.phonetic]) if (x) used.add(x)
}

const names = {}
let missing = []
for (const c of [...used].sort()) {
  const fr = radicalNames[c] ?? radicalNames[VARIANTS[c]] ?? gloss.get(c) ?? cfdict.get(c) ?? ''
  const py = vpy.get(c) ?? mmah.get(c)?.pinyin?.[0] ?? ''
  if (!fr) missing.push(c)
  names[c] = [fr, py]
}
const radicals = new Set(Object.values(chars).map((x) => x[0]))
console.log('caractères', Object.keys(chars).length, '/', set.size, '· noms', Object.keys(names).length, '· sans nom', missing.length, missing.join(''))
console.log('radicaux sans nom', [...radicals].filter((r) => !names[r]?.[0]).join(''))
writeFileSync('public/data/chars.json', JSON.stringify({ chars, names, variants: VARIANTS }))

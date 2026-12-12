// Construit public/data/hsk.json : vocabulaire HSK 2.0 (niveaux 1-6) et HSK 3.0 (1-9)
// avec traductions françaises.
//
// Sources (voir README, section Licences) :
//  - scripts/sources/hsk-complete.json  github.com/drkameleon/complete-hsk-vocabulary (MIT)
//  - scripts/sources/cfdict.u8          CFDICT, Chine Informations (CC BY-SA 3.0), via github.com/licryle/CxDICT
//  - scripts/sources/cfdict-llm.json    compléments CxDICT pour les entrées absentes de CFDICT (CC BY-SA 4.0)
//  - scripts/sources/hsk2-pinyin.json   github.com/clem109/hsk-vocabulary (MIT) : lecture usuelle des mots HSK 2.0
//  - scripts/manual-fr.json             traductions ajoutées à la main pour les derniers mots manquants
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = (f) => join(root, 'scripts', f)

const MAX_SENSES = 6

// --- Normalisation du pinyin -------------------------------------------------
const TONES = { ā: 'a1', á: 'a2', ǎ: 'a3', à: 'a4', ē: 'e1', é: 'e2', ě: 'e3', è: 'e4', ī: 'i1', í: 'i2', ǐ: 'i3', ì: 'i4', ō: 'o1', ó: 'o2', ǒ: 'o3', ò: 'o4', ū: 'u1', ú: 'u2', ǔ: 'u3', ù: 'u4', ǖ: 'v1', ǘ: 'v2', ǚ: 'v3', ǜ: 'v4', ü: 'v' }
/** Clé de comparaison : syllabes numérotées, minuscules, sans espaces (« àihào » → « ai4hao4 » approx.) */
function key(p) {
  // retire les tons pour une comparaison tolérante (les sources mélangent accents et chiffres)
  return p
    .toLowerCase()
    .replace(/u:/g, 'v')
    .replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, (c) => TONES[c][0])
    .replace(/[\s'’·,-]/g, '')
}
function numericKey(p) {
  return p.toLowerCase().replace(/u:/g, 'v').replace(/ü/g, 'v').replace(/\s+/g, ' ').trim()
}

/** « ài hào » → « àihào », « Xī ān » → « Xī'ān » */
function joinPinyin(p) {
  const syl = p.trim().replace(/u:/g, 'ü').replace(/˙/g, '').replace(/[0-5]/g, '').split(/\s+/)
  return syl.reduce((acc, s, i) => {
    if (i === 0) return s
    if (i === syl.length - 1 && /^(r|er)$/.test(s)) return acc + 'r' // érhuà : 一会儿 yīhuìr
    const needsApostrophe = /^[aeoāáǎàēéěèōóǒò]/i.test(s)
    return acc + (needsApostrophe ? "'" : '') + s
  }, '')
}

// --- Dictionnaires français --------------------------------------------------
const cfdict = new Map() // `${simplifié}|${numérique}` → sens[]
const cfdictLoose = new Map() // `${simplifié}|${sans tons}` → sens[]
for (const line of readFileSync(src('sources/cfdict.u8'), 'utf8').split('\n')) {
  if (line.startsWith('#')) continue
  const m = line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.*)\/\s*$/)
  if (!m) continue
  const senses = m[4].split('/').filter(Boolean)
  for (const [map, k] of [
    [cfdict, `${m[2]}|${numericKey(m[3])}`],
    [cfdictLoose, `${m[2]}|${key(m[3]).replace(/[0-5]/g, '')}`],
  ]) {
    map.set(k, [...(map.get(k) ?? []), ...senses])
  }
}

const llm = new Map()
for (const v of Object.values(JSON.parse(readFileSync(src('sources/cfdict-llm.json'), 'utf8')))) {
  const senses = v.senses.map((s) => s.definition).filter(Boolean)
  for (const k of [`${v.simplified}|${numericKey(v.pinyin)}`, `${v.simplified}|${key(v.pinyin).replace(/[0-5]/g, '')}`]) {
    if (!llm.has(k)) llm.set(k, senses)
  }
}

const manual = JSON.parse(readFileSync(src('manual-fr.json'), 'utf8'))

function clean(senses) {
  const out = []
  for (let s of senses) {
    s = s.trim()
    if (!s || /^voir\b/i.test(s) || /^CL:/.test(s) || /^\(\d+e radical/.test(s) || /^(forme ancienne|variante|forme traditionnelle|ancienne forme)\b/i.test(s)) continue
    if (!out.includes(s)) out.push(s)
  }
  return out.slice(0, MAX_SENSES)
}

function french(simplified, numeric, pinyin) {
  const strict = `${simplified}|${numericKey(numeric)}`
  const loose = `${simplified}|${key(pinyin).replace(/[0-5]/g, '')}`
  return (
    cfdict.get(strict) ??
    llm.get(strict) ??
    cfdictLoose.get(loose) ??
    llm.get(loose) ??
    null
  )
}

const hsk2Pinyin = {
  ...JSON.parse(readFileSync(src('sources/hsk2-pinyin.json'), 'utf8')),
  ...JSON.parse(readFileSync(src('pinyin-overrides.json'), 'utf8')), // corrections manuelles
}
const MINOR = /^(surname|variant of|old variant|unofficial variant|erhua variant|archaic variant|used in|see |abbr\. for|\(archaic\)|\(old\))/i
const isMinor = (en) => en.length > 0 && en.every((m) => MINOR.test(m))

const isSurnameOnly = (fr) => fr.every((s) => /nom de famille|patronyme/i.test(s))

// --- Assemblage --------------------------------------------------------------
const hsk = JSON.parse(readFileSync(src('sources/hsk-complete.json'), 'utf8'))
const words = []
const missing = []

for (const w of hsk) {
  const old = w.level.find((l) => l.startsWith('old-'))
  const neu = w.level.find((l) => l.startsWith('new-'))
  if (!old && !neu) continue

  // Lectures : on écarte noms de famille / variantes et formes en majuscule (noms propres)
  let forms = w.forms.filter((f) => !isMinor(f.meanings))
  if (!forms.length) forms = w.forms
  const lower = forms.filter((f) => !/^[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(f.transcriptions.pinyin))
  if (lower.length) forms = lower
  // Lecture principale : celle de la liste HSK 2.0 si connue, sinon celle qui a le plus de sens
  const tonal = (p) => p.normalize('NFC').toLowerCase().replace(/[\s'’·-]/g, '')
  const ref = hsk2Pinyin[w.simplified] ? tonal(hsk2Pinyin[w.simplified]) : null
  const exact = (f) => ref !== null && tonal(f.transcriptions.pinyin) === ref
  forms = [...forms].sort((a, b) => Number(exact(b)) - Number(exact(a)) || b.meanings.length - a.meanings.length)

  const readings = []
  for (const f of forms) {
    const pinyin = joinPinyin(f.transcriptions.pinyin)
    if (readings.some((r) => r.p === pinyin)) continue
    let fr = manual[`${w.simplified}|${pinyin}`] ?? manual[w.simplified] ?? french(w.simplified, f.transcriptions.numeric, f.transcriptions.pinyin)
    fr = fr ? clean(fr) : []
    // Mot en 儿 défini seulement comme « variante de X » : on reprend les sens de X
    if (!fr.length && w.simplified.endsWith('儿')) {
      const base = w.simplified.slice(0, -1)
      const num = f.transcriptions.numeric.replace(/\s*r5?$/, '')
      fr = clean(french(base, num, f.transcriptions.pinyin.replace(/r$/, '')) ?? [])
    }
    readings.push({ p: pinyin, f: fr, en: f.meanings, t: f.traditional })
  }
  let kept = readings.filter((r) => r.f.length)
  if (kept.length > 1) {
    const nonSurname = kept.filter((r) => !isSurnameOnly(r.f))
    if (nonSurname.length) kept = nonSurname
  }
  if (!kept.length) {
    missing.push({ h: w.simplified, p: readings[0].p, en: readings[0].en.slice(0, 3) })
    continue
  }

  const entry = { h: w.simplified, p: kept[0].p, f: kept[0].f, q: w.frequency }
  // Forme traditionnelle (omise quand identique à la forme simplifiée)
  if (kept[0].t && kept[0].t !== w.simplified) entry.t = kept[0].t
  if (old) entry.o = Number(old.slice(4))
  if (neu) entry.n = Number(neu.slice(4))
  if (kept.length > 1)
    entry.x = kept.slice(1, 3).map((r) => (r.t && r.t !== (entry.t ?? w.simplified) ? [r.p, r.f.slice(0, 3), r.t] : [r.p, r.f.slice(0, 3)]))
  words.push(entry)
}

if (missing.length) {
  console.error(`${missing.length} mot(s) sans traduction française — à compléter dans scripts/manual-fr.json :`)
  for (const m of missing) console.error(JSON.stringify(m))
  process.exitCode = 1
}

// Ordre d'apprentissage : niveau HSK 3.0, puis fréquence
words.sort((a, b) => (a.n ?? 99) - (b.n ?? 99) || (a.o ?? 99) - (b.o ?? 99) || a.q - b.q)
mkdirSync(join(root, 'public/data'), { recursive: true })
writeFileSync(join(root, 'public/data/hsk.json'), '[\n' + words.map((w) => JSON.stringify(w)).join(',\n') + '\n]\n')
console.log(`hsk.json : ${words.length} mots (HSK 2.0 : ${words.filter((w) => w.o).length}, HSK 3.0 : ${words.filter((w) => w.n).length})`)

// Dictionnaire étendu pour le scanner (mots hors HSK) : public/dict/<n>.json, n = 1er caractère % 64
// Sources : CFDICT (CC BY-SA 3.0) et, pour les entrées absentes, CxDICT (CC BY-SA 4.0, traductions automatiques).
// Format : { mot: [autre forme ou "", pinyin numéroté, "sens 1 ; sens 2", drapeaux] }
// drapeaux (absent = 0) : 1 = traduction automatique, 2 = la clé est la forme traditionnelle
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
const src = (p) => new URL(p, import.meta.url)
const hskRaw = JSON.parse(readFileSync(src('../public/data/hsk.json'), 'utf8'))
const hsk = new Set(hskRaw.map((w) => w.h))
const hskTrad = new Set(hskRaw.flatMap((w) => [w.t ?? w.h, ...(w.x ?? []).map((x) => x[2] ?? '')]))
const MAX = 3
const out = {}
const bad = (s) => !s || /^voir\b/i.test(s) || /^CL:/.test(s) || /^\(\d+e radical/.test(s) || /^(forme ancienne|variante|forme traditionnelle|ancienne forme)\b/i.test(s) || /nom de famille/i.test(s)
function add(simp, trad, pin, senses, auto) {
  if (hsk.has(simp) || /[a-zA-Z0-9]/.test(simp)) return
  senses = [...new Set(senses.map((s) => s.trim()).filter((s) => !bad(s)))].slice(0, MAX)
  if (!senses.length) return
  const cur = out[simp]
  if (cur) {
    // même mot, autre lecture : on ajoute quelques sens si la place le permet
    if (cur[3] === (auto ? 1 : 0) && cur[1].toLowerCase() === pin.toLowerCase()) {
      const all = [...new Set([...cur[2].split(' ; '), ...senses])].slice(0, MAX)
      cur[2] = all.join(' ; ')
    }
    return
  }
  out[simp] = [trad === simp ? '' : trad, pin, senses.join(' ; '), auto ? 1 : 0]
}
for (const line of readFileSync(src('sources/cfdict.u8'), 'utf8').split('\n')) {
  const m = line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.*)\/\s*$/)
  if (!m || line.startsWith('#')) continue
  // nom propre (pinyin en majuscule) seulement si rien d'autre
  add(m[2], m[1], m[3].replace(/u:/g, 'v'), m[4].split('/'), false)
}
for (const v of Object.values(JSON.parse(readFileSync(src('sources/cfdict-llm.json'), 'utf8')))) {
  if (out[v.simplified] || [...v.simplified].length > 4 || /[A-Z]/.test(v.pinyin)) continue
  // traductions automatiques abîmées (caractères chinois, renvois de dictionnaire) : écartées
  const senses = v.senses.flatMap((s) => (s.definition ?? '').split(/;\s*/)).filter((s) => !/[\u3400-\u9fff|[\]]/.test(s))
  add(v.simplified, v.traditional, v.pinyin.replace(/u:/g, 'v'), senses, true)
}
// corrections à la main (plats et panneaux courants), prioritaires sur tout le reste
for (const [simp, [trad, pin, fr]] of Object.entries(JSON.parse(readFileSync(src('dict-overrides.json'), 'utf8')))) {
  if (!hsk.has(simp)) out[simp] = [trad, pin, fr, 0]
}
// clés traditionnelles, pour lire aussi les textes de Taïwan, Hong Kong…
for (const [simp, v] of Object.entries({ ...out })) {
  const trad = v[0]
  if (trad && !out[trad] && !hskTrad.has(trad)) out[trad] = [simp, v[1], v[2], v[3] | 2]
}
const n = Object.keys(out).length
for (const v of Object.values(out)) if (!v[3]) v.pop()
const SHARDS = 64
const shards = Array.from({ length: SHARDS }, () => ({}))
for (const [k, v] of Object.entries(out)) shards[k.codePointAt(0) % SHARDS][k] = v
rmSync(src('../public/dict'), { recursive: true, force: true })
mkdirSync(src('../public/dict'))
shards.forEach((sh, i) => writeFileSync(src(`../public/dict/${i}.json`), JSON.stringify(sh)))
console.log(n, 'entrées')

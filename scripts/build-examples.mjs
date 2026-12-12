// Phrases d'exemple chinois–français tirées de Tatoeba (CC BY 2.0 FR).
// Usage : node scripts/build-examples.mjs <dossier contenant pairs.tsv>
// pairs.tsv = id_cmn \t phrase chinoise \t id_fra \t phrase française (liens directs Tatoeba)
// pairs-via-eng.tsv = idem, traduction passant par une phrase anglaise (moins prioritaire)
// Sortie : public/examples/<n>.json, { mot: [[mots, pinyins, trad, fr, id], …] }
//   mots / pinyins : segments séparés par « | » (ponctuation : pinyin vide)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import * as OpenCC from 'opencc-js'
import { pinyin, segment } from 'pinyin-pro'

const SRC = process.argv[2]
if (!SRC) throw new Error('Dossier de pairs.tsv manquant')
export const SHARDS = 64
const PER_WORD = 4
const OUT = 'public/examples'

const toSimp = OpenCC.Converter({ from: 't', to: 'cn' })
const toTrad = OpenCC.Converter({ from: 'cn', to: 'tw' })

const vocab = JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))
const dict = new Map(vocab.map((r) => [r.h, r]))
const level = (r) => r?.n ?? r?.o ?? 7
const MAXW = 4

const HAN = /\p{Script=Han}/u
const PUNCT = '，。！？、：；“”‘’《》…—「」『』（）·'
const OK = new RegExp(`^[\\p{Script=Han}${PUNCT}]+$`, 'u')
const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').toLowerCase()

// Pinyin d'un segment : syllabes collées, apostrophe devant a/e/o
function join1(syl) {
  return syl.map((s, i) => (i && /^[aeoāáǎàēéěèōóǒò]/.test(s) ? `'${s}` : s)).join('')
}

function analyse(zh) {
  const chars = [...zh]
  const py = pinyin(zh, { type: 'array', toneSandhi: false })
  if (py.length !== chars.length) return null
  // segmentation pinyin-pro, puis fusion gloutonne en mots du HSK
  const base = segment(zh).map((x) => x.origin)
  const toks = []
  for (let i = 0; i < base.length; ) {
    let take = 1
    for (let k = Math.min(base.length - i, MAXW); k > 1; k--) {
      const w = base.slice(i, i + k).join('')
      if ([...w].length <= MAXW && dict.has(w)) {
        take = k
        break
      }
    }
    toks.push(base.slice(i, i + take).join(''))
    i += take
  }
  let pos = 0
  return toks.map((t) => {
    const n = [...t].length
    const syl = py.slice(pos, pos + n)
    pos += n
    if (!HAN.test(t)) return { t, p: '', ctx: '' }
    const ctx = join1(syl)
    const r = dict.get(t)
    // pinyin du dictionnaire si c'est la même lecture (tons neutres, érhua…)
    const p = r && sameReading(r.p, ctx) ? r.p : ctx
    return { t, p, ctx }
  })
}

function sameReading(dictP, ctx) {
  const a = strip(dictP).replace(/[\s'-]/g, '')
  const b = strip(ctx).replace(/'/g, '')
  return a === b || (a.endsWith('r') && b === `${a.slice(0, -1)}er`)
}

const read = (f, indirect) =>
  readFileSync(join(SRC, f), 'utf8').trim().split('\n').map((l) => [...l.split('\t'), indirect])
const rows = [...read('pairs.tsv', false), ...read('pairs-via-eng.tsv', true)]
// une traduction française par phrase chinoise (directe d'abord, puis la plus courte)
const bySent = new Map()
for (const [cid, zh0, , fr, indirect] of rows) {
  const zh = toSimp(zh0.trim())
  if (!OK.test(zh)) continue
  const len = [...zh].filter((c) => HAN.test(c)).length
  if (len < 3 || len > 22 || fr.length > 140) continue
  const prev = bySent.get(zh)
  if (prev && prev.indirect < indirect) continue
  if (!prev || prev.indirect > indirect || fr.length < prev.fr.length)
    bySent.set(zh, { zh, fr: fr.trim(), id: +cid, len, indirect: +indirect })
}
console.log('phrases utilisables :', bySent.size)

const cand = new Map() // mot -> [{score, ex}]
let n = 0
for (const s of bySent.values()) {
  if (++n % 2000 === 0) console.log(n)
  const toks = analyse(s.zh)
  if (!toks) continue
  const words = toks.filter((x) => x.p)
  const unknown = words.filter((x) => !dict.has(x.t)).length
  const maxLv = Math.max(1, ...words.map((x) => (dict.has(x.t) ? level(dict.get(x.t)) : 7)))
  const trad = toTrad(s.zh)
  const ex = [
    toks.map((x) => x.t).join('|'),
    toks.map((x) => x.p).join('|'),
    trad !== s.zh && [...trad].length === [...s.zh].length ? trad : '',
    s.fr,
    s.id,
  ]
  const seen = new Set()
  for (const x of words) {
    const r = dict.get(x.t)
    if (!r || seen.has(x.t)) continue
    seen.add(x.t)
    // la lecture dans la phrase doit être celle du mot (polyphones : 行 xíng / háng)
    if (!sameReading(r.p, x.ctx)) continue
    // phrases courtes, vocabulaire du même niveau ou plus facile
    const score = Math.abs(s.len - 8) + 2 * Math.max(0, maxLv - level(r)) + 3 * unknown + 3 * s.indirect
    const list = cand.get(x.t) ?? []
    list.push({ score, ex })
    cand.set(x.t, list)
  }
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const shards = Array.from({ length: SHARDS }, () => ({}))
let covered = 0
let total = 0
for (const [w, list] of cand) {
  list.sort((a, b) => a.score - b.score || a.ex[0].length - b.ex[0].length)
  const pick = []
  const fr = new Set()
  for (const c of list) {
    if (fr.has(c.ex[3])) continue
    fr.add(c.ex[3])
    pick.push(c.ex)
    if (pick.length === PER_WORD) break
  }
  shards[shardOf(w)][w] = pick
  covered++
  total += pick.length
}
shards.forEach((s, i) => writeFileSync(join(OUT, `${i}.json`), JSON.stringify(s)))
writeFileSync(
  join(OUT, 'LICENCE.txt'),
  'Phrases d’exemple : Tatoeba (https://tatoeba.org), licence CC BY 2.0 FR.\n' +
    'Chaque phrase garde son numéro Tatoeba : https://tatoeba.org/fr/sentences/show/<numéro>\n' +
    'Conversion simplifié/traditionnel (OpenCC) et pinyin (pinyin-pro) ajoutés automatiquement.\n',
)
console.log(`mots avec exemples : ${covered}/${vocab.length}, exemples : ${total}`)

function shardOf(w) {
  let h = 0
  for (const c of w) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0
  return h % SHARDS
}

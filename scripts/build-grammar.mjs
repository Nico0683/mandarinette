// Points de grammaire : scripts/grammar-fr.mjs → public/data/grammar.json (pinyin et traditionnel calculés).
// Usage : node scripts/build-grammar.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import * as OpenCC from 'opencc-js'
import { pinyin } from 'pinyin-pro'
import { GRAMMAR } from './grammar-fr.mjs'

const vocab = new Map()
for (const w of JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))) if (!vocab.has(w.h)) vocab.set(w.h, w.p)
const PROPER = { 上海: 'Shànghǎi', 法国: 'Fǎguó', 法国人: 'Fǎguórén', 中国人: 'Zhōngguórén', 中国: 'Zhōngguó', 日语: 'Rìyǔ', 汉语: 'Hànyǔ' }
const toTrad = OpenCC.Converter({ from: 'cn', to: 'tw' })
const HAN = /\p{Script=Han}/u
const OVR = /\|[^\s|]+$/
const clean = (s) => s.replace(/(\p{Script=Han})\|[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/gu, '$1')
const join1 = (syl) => syl.map((s, i) => (i && /^[aeoāáǎàēéěèōóǒò]/.test(s) ? `'${s}` : s)).join('')

function sentence(zh) {
  const raw = zh.trim().split(/\s+/)
  const words = raw.map((w) => w.replace(OVR, ''))
  const all = words.join('')
  const py = pinyin(all, { type: 'array', toneSandhi: false })
  let pos = 0
  return raw.map((w, i) => {
    const simp = words[i]
    const n = [...simp].length
    const syl = py.slice(pos, pos + n)
    pos += n
    const forced = OVR.exec(w)?.[0].slice(1)
    const p = !HAN.test(simp) ? '' : (forced ?? PROPER[simp] ?? (n > 1 ? vocab.get(simp) : undefined) ?? join1(syl))
    return [simp, toTrad(simp), p]
  })
}

const out = GRAMMAR.map((g) => ({
  ...g,
  text: clean(g.text),
  tip: clean(g.tip),
  ex: g.ex.map((e) => {
    const tokens = sentence(e.zh)
    const b = e.b === undefined ? g.blank : e.b
    if (b && tokens.filter((t) => t[0] === b).length < 1) throw new Error(`${g.id} : « ${b} » absent de ${e.zh}`)
    return { tokens, fr: e.fr, b: b ?? null, wrong: e.wrong ?? g.wrong ?? [] }
  }),
}))

if (process.argv.includes('--check')) {
  for (const g of out) for (const e of g.ex) console.log(g.id.padEnd(14), e.tokens.map((t) => t[0]).join(''), '·', e.tokens.filter((t) => t[2]).map((t) => t[2]).join(' '))
}
writeFileSync('public/data/grammar.json', JSON.stringify({ points: out }))
console.log('points', out.length, '· phrases', out.reduce((n, g) => n + g.ex.length, 0))

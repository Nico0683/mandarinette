// Phrases de voyage : scripts/travel-fr.mjs → public/data/travel.json (pinyin calculé mot par mot).
// Usage : node scripts/build-travel.mjs [--show]
import { writeFileSync } from 'node:fs'
import { annotate, runPinyin } from './pinyin-lib.mjs'
import { TOPICS } from './travel-fr.mjs'

const HAN = /\p{Script=Han}/u
const PUNCT = { '！': '!', '？': '?', '。': '.', '，': ',', '…': '…', '/': '/' }

function phrase(src) {
  const tokens = src.trim().split(/\s+/)
  let zh = ''
  let py = ''
  const w = []
  for (const t of tokens) {
    const [h, forced] = t.split('|')
    if (!HAN.test(h)) {
      // ponctuation : collée au mot précédent (sauf « / » et « … » isolés)
      zh += h === '/' ? ' / ' : h
      py += h === '/' ? ' /' : PUNCT[h] ?? h
      continue
    }
    w.push([h, forced ?? runPinyin(h).replace(/ /g, '')])
    zh += h
    py += (py && !py.endsWith(' ') ? ' ' : '') + (forced ?? runPinyin(h).replace(/ /g, ''))
  }
  py = py.replace(/^\s+/, '').replace(/\/(?=\S)/g, '/ ').replace(/([.!?]) \/ ?(\S)/g, (_, p, c) => `${p} / ${c.toUpperCase()}`)
  return { zh: zh.trim(), py: py.charAt(0).toUpperCase() + py.slice(1), w }
}

const topics = TOPICS.map((t) => ({
  ...t,
  phrases: t.phrases.map(([zh, fr, note]) => ({ ...phrase(zh), fr, ...(note ? { note: annotate(note) } : {}) })),
}))
// Le découpage en mots sert seulement à l'enregistrement audio (scripts/sources/phrases.json)
writeFileSync('scripts/sources/phrases-travel.json', JSON.stringify(topics.flatMap((t) => t.phrases.map((p) => ({ text: p.zh, w: p.w })))))
for (const t of topics) for (const p of t.phrases) delete p.w
writeFileSync('public/data/travel.json', JSON.stringify({ topics }))
console.log('thèmes', topics.length, '· phrases', topics.reduce((n, t) => n + t.phrases.length, 0))
if (process.argv.includes('--show')) for (const t of topics) for (const p of t.phrases) console.log(p.zh.padEnd(18, '　'), p.py)

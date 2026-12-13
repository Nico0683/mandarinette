// Classificateurs (量词) des noms du vocabulaire, d'après complete-hsk-vocabulary (MIT).
// Usage : node scripts/build-classifiers.mjs  →  public/data/classifiers.json
// { measures: { 本: [pinyin, usage] }, nouns: { 书: ['本', …] } }
import { readFileSync, writeFileSync } from 'node:fs'

const vocab = JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))
const hsk = JSON.parse(readFileSync('scripts/sources/hsk-complete.json', 'utf8'))
const usage = JSON.parse(readFileSync('scripts/classifiers-fr.json', 'utf8'))

const ids = new Set(vocab.map((w) => w.h))
const py = new Map()
for (const w of vocab) if (!py.has(w.h)) py.set(w.h, w.p)
// lecture du classificateur (certains caractères ont plusieurs lectures)
const READ = { 只: 'zhī', 张: 'zhāng', 场: 'chǎng', 片: 'piàn', 处: 'chù', 头: 'tóu', 节: 'jié', 盘: 'pán', 种: 'zhǒng', 间: 'jiān', 把: 'bǎ', 条: 'tiáo', 份: 'fèn', 号: 'hào', 套: 'tào', 部: 'bù', 支: 'zhī', 颗: 'kē', 位: 'wèi', 对: 'duì', 口: 'kǒu', 面: 'miàn', 道: 'dào', 门: 'mén', 封: 'fēng', 首: 'shǒu', 家: 'jiā', 个: 'gè', 次: 'cì', 身: 'shēn', 枝: 'zhī', 架: 'jià', 册: 'cè' }

// Corrections : 一位人 ne se dit pas
const OVERRIDES = { 人: ['个'] }
const nouns = { ...OVERRIDES }
for (const e of hsk) {
  if (!ids.has(e.simplified) || nouns[e.simplified]) continue
  const cl = [...new Set(e.forms.flatMap((f) => f.classifiers ?? []))].filter((c) => usage[c])
  if (cl.length) nouns[e.simplified] = cl
}
const used = new Set(Object.values(nouns).flat())
const measures = {}
for (const c of Object.keys(usage)) if (used.has(c)) measures[c] = [READ[c] ?? py.get(c) ?? '', usage[c]]
const missingPy = Object.entries(measures).filter(([, m]) => !m[0]).map(([c]) => c)
console.log('noms', Object.keys(nouns).length, '· sans 个 seul', Object.values(nouns).filter((l) => l.some((c) => c !== '个')).length, '· classificateurs', Object.keys(measures).length, '· sans pinyin', missingPy.join(''))
writeFileSync('public/data/classifiers.json', JSON.stringify({ measures, nouns }))

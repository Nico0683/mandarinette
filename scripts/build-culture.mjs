// Leçons de culture : scripts/culture-fr.mjs → public/data/culture.json (pinyin du vocabulaire calculé).
// Usage : node scripts/build-culture.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pinyin } from 'pinyin-pro'
import { CATEGORIES, LESSONS } from './culture-fr.mjs'

const vocab = new Map()
for (const w of JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))) if (!vocab.has(w.h)) vocab.set(w.h, w.p)
const py = (zh) => vocab.get(zh) ?? pinyin(zh, { toneSandhi: false }).replace(/ /g, '')

const lessons = LESSONS.map((l) => {
  if (!existsSync(`public/culture/${l.img}.svg`)) throw new Error(`illustration manquante : ${l.img}`)
  for (const q of l.quiz) if (q.a >= q.c.length) throw new Error(`${l.id} : réponse hors choix`)
  return { ...l, words: l.words.map(([zh, fr]) => {
    const [h, forced] = zh.split('|')
    return [h, forced ?? py(h), fr]
  }) }
})
writeFileSync('public/data/culture.json', JSON.stringify({ categories: CATEGORIES, lessons }))
console.log('leçons', lessons.length, '· mots', lessons.reduce((n, l) => n + l.words.length, 0))
for (const l of lessons) console.log(l.id.padEnd(12), l.words.map((w) => `${w[0]} ${w[1]}`).join(' · '))

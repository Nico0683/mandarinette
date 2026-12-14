// Leçons de culture : scripts/culture-fr.mjs → public/data/culture.json.
// Le pinyin est calculé pour le vocabulaire, les titres, et chaque groupe de caractères des textes :
// « 春节 » devient « {春节|chūnjié} » (affiché « 春节 (chūnjié) »). Un pinyin déjà écrit juste après
// les caractères (« 春节 Chūnjié ») ou forcé (« 春节|chūnjié ») est repris tel quel.
// Usage : node scripts/build-culture.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pinyin } from 'pinyin-pro'
import { CATEGORIES, LESSONS } from './culture-fr.mjs'

import { annotate, runPinyin } from './pinyin-lib.mjs'

const lessons = LESSONS.map((l) => {
  if (!existsSync(`public/culture/${l.img}.svg`) && !process.argv.includes("--no-img")) throw new Error(`illustration manquante : ${l.img}`)
  for (const q of l.quiz) if (q.a >= q.c.length) throw new Error(`${l.id} : réponse hors choix`)
  const [zh, zpy] = l.zh.split('|')
  return {
    ...l,
    zh,
    py: zpy ?? runPinyin(zh),
    intro: annotate(l.intro),
    parts: l.parts.map(([h, t]) => [h, annotate(t)]),
    fact: annotate(l.fact),
    quiz: l.quiz.map((q) => ({ q: annotate(q.q), c: q.c.map(annotate), a: q.a, why: annotate(q.why) })),
    words: l.words.map(([w, fr]) => {
      const [h, forced] = w.split('|')
      return [h, forced ?? runPinyin(h).replace(/ /g, ''), fr]
    }),
  }
})
const cats = CATEGORIES.map((c) => ({ ...c, py: runPinyin(c.zh) }))
writeFileSync('public/data/culture.json', JSON.stringify({ categories: cats, lessons }))
console.log('leçons', lessons.length, '· mots', lessons.reduce((n, l) => n + l.words.length, 0))
if (process.argv.includes('--show'))
  for (const l of lessons) {
    console.log(`\n## ${l.id} ${l.zh} ${l.py}`)
    const all = [l.intro, ...l.parts.map((p) => p[1]), l.fact, ...l.quiz.flatMap((q) => [q.q, ...q.c, q.why])]
    console.log(all.join(' ').match(/\{[^}]+\}/g)?.join(' '))
    console.log(l.words.map((w) => `${w[0]} ${w[1]}`).join(' · '))
  }

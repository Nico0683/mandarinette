// Leçons de culture : scripts/culture-fr.mjs → public/data/culture.json.
// Le pinyin est calculé pour le vocabulaire, les titres, et chaque groupe de caractères des textes :
// « 春节 » devient « {春节|chūnjié} » (affiché « 春节 (chūnjié) »). Un pinyin déjà écrit juste après
// les caractères (« 春节 Chūnjié ») ou forcé (« 春节|chūnjié ») est repris tel quel.
// Usage : node scripts/build-culture.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pinyin } from 'pinyin-pro'
import { CATEGORIES, LESSONS } from './culture-fr.mjs'

const vocab = new Map()
for (const w of JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))) if (!vocab.has(w.h)) vocab.set(w.h, w.p)

// Noms propres et expressions que le calcul automatique découpe ou lit mal
const FIX = {
  福倒了: 'fú dào le', 倒: 'dào', 马马虎虎: 'mǎmǎhūhū', 屈原: 'Qū Yuán', 龙井: 'Lóngjǐng', 普洱: 'Pǔ’ěr', 微信: 'Wēixìn', 支付宝: 'Zhīfùbǎo',
  王小明: 'Wáng Xiǎomíng', 小明: 'Xiǎomíng', 王: 'Wáng', 李: 'Lǐ', 张: 'Zhāng', 李小龙: 'Lǐ Xiǎolóng', 老王: 'Lǎo Wáng', 小李: 'Xiǎo Lǐ',
  小王: 'Xiǎo Wáng', 王小: 'Wáng Xiǎo', 王老师: 'Wáng lǎoshī', 李医生: 'Lǐ yīshēng', 煎饼果子: 'jiānbing guǒzi', 麻婆豆腐: 'Mápó dòufu',
  宫保鸡丁: 'gōngbǎo jīdīng', 不到长城非好汉: 'bú dào Chángchéng fēi hǎohàn', 举头望明月: 'jǔ tóu wàng míngyuè', 文房四宝: 'wénfáng sìbǎo',
  八大菜系: 'bā dà càixì', 抢着买单: 'qiǎngzhe mǎidān', 豆浆油条: 'dòujiāng yóutiáo', 乌龙茶: 'wūlóngchá', 生肖: 'shēngxiào', 广场舞: 'guǎngchǎngwǔ',
  年年有余: 'niánnián yǒu yú', 你吃了吗: 'nǐ chī le ma', 你属什么: 'nǐ shǔ shénme', 龙的传人: 'lóng de chuánrén',
  长江: 'Chángjiāng', 黄河: 'Huánghé', 秦岭: 'Qínlǐng', 天安门: 'Tiān’ānmén', 上海: 'Shànghǎi', 外滩: 'Wàitān', 南京: 'Nánjīng', 深圳: 'Shēnzhèn',
  西安: 'Xī’ān', 广州: 'Guǎngzhōu', 香港: 'Xiānggǎng', 西湖: 'Xīhú', 成都: 'Chéngdū', 北京: 'Běijīng', 故宫: 'Gùgōng', 汉族: 'Hànzú', 壮族: 'Zhuàngzú',
  回族: 'Huízú', 维吾尔族: 'Wéiwú’ěrzú', 藏族: 'Zàngzú', 蒙古族: 'Měnggǔzú', 苗族: 'Miáozú', 傣族: 'Dǎizú', 吴语: 'Wúyǔ', 粤语: 'Yuèyǔ', 闽语: 'Mǐnyǔ',
  客家话: 'Kèjiāhuà', 华语: 'Huáyǔ', 国语: 'Guóyǔ', 汉语: 'Hànyǔ', 中国: 'Zhōngguó', 嫦娥: 'Cháng’é',
  福到了: 'fú dào le', 我爱你: 'wǒ ài nǐ', 干: 'gān',
  上有天堂: 'shàng yǒu tiāntáng', 下有苏杭: 'xià yǒu Sū Háng', 珠穆朗玛峰: 'Zhūmùlǎngmǎ Fēng', 蒙古包: 'měnggǔbāo',
}

/** Pinyin d'un groupe de caractères, découpé en mots (mots du vocabulaire HSK reconnus en priorité) */
function runPinyin(run) {
  if (FIX[run]) return FIX[run]
  if (vocab.has(run)) return vocab.get(run)
  const chars = [...run]
  const syl = pinyin(run, { type: 'array', toneSandhi: false })
  const out = []
  for (let i = 0; i < chars.length; ) {
    let n = Math.min(4, chars.length - i)
    while (n > 1 && !vocab.has(chars.slice(i, i + n).join(''))) n--
    const w = chars.slice(i, i + n).join('')
    out.push(n > 1 ? vocab.get(w) : syl[i])
    i += n
  }
  // groupe court sans mot connu : on l'écrit comme un seul mot (春联 chūnlián)
  return out.length === chars.length && chars.length <= 3 ? out.join('') : out.join(' ')
}
const bare = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '')

const HAN_RUN = /\p{Script=Han}+/gu
const LATIN = /^\s+([A-Za-zÀ-ÿāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ'’]+)/
const PY_CHARS = /^\|([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü' ]+)/

/** Annote chaque groupe de caractères d'un texte avec son pinyin */
function annotate(text) {
  let out = ''
  let last = 0
  for (const m of text.matchAll(HAN_RUN)) {
    if (m.index < last) continue
    const run = m[0]
    out += text.slice(last, m.index)
    let rest = text.slice(m.index + run.length)
    let py = null
    const forced = PY_CHARS.exec(rest)
    if (forced) {
      py = forced[1].trim()
      rest = rest.slice(forced[0].length)
    } else {
      // pinyin écrit à la main juste après ?
      const target = bare(pinyin(run, { toneType: 'none' }))
      let acc = ''
      let eaten = 0
      const words = []
      for (let k = 0; k < 6 && acc.length < target.length; k++) {
        const w = LATIN.exec(rest.slice(eaten))
        if (!w) break
        acc += bare(w[1])
        words.push(w[1])
        eaten += w[0].length
      }
      if (acc && acc === target) {
        py = words.join(' ')
        rest = rest.slice(eaten)
      }
    }
    out += `{${run}|${py ?? runPinyin(run)}}`
    last = text.length - rest.length
  }
  return out + text.slice(last)
}

const lessons = LESSONS.map((l) => {
  if (!existsSync(`public/culture/${l.img}.svg`)) throw new Error(`illustration manquante : ${l.img}`)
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

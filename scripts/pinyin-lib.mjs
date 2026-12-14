// Pinyin des textes rédigés (culture, voyage) : vocabulaire HSK d'abord, puis pinyin-pro, plus quelques corrections.
import { readFileSync } from 'node:fs'
import { pinyin } from 'pinyin-pro'

export const vocab = new Map()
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
  福到了: 'fú dào le', 法国人: 'Fǎguórén', 法国: 'Fǎguó', 我爱你: 'wǒ ài nǐ', 干: 'gān',
  春眠不觉晓: 'chūn mián bù jué xiǎo', 处处闻啼鸟: 'chùchù wén tí niǎo', 夜来风雨声: 'yè lái fēng yǔ shēng', 花落知多少: 'huā luò zhī duōshǎo',
  更上一层楼: 'gèng shàng yī céng lóu', 静夜思: 'Jìng yè sī', 学而时习之: 'xué ér shí xí zhī', 不亦说乎: 'bù yì yuè hū', 唐人街: 'Tángrénjiē',
  秦始皇: 'Qín Shǐhuáng', 李白: 'Lǐ Bái', 杜甫: 'Dù Fǔ', 孔子: 'Kǒngzǐ', 老子: 'Lǎozǐ', 论语: 'Lúnyǔ', 无为: 'wúwéi', 阴阳: 'yīnyáng',
  蔡伦: 'Cài Lún', 毕昇: 'Bì Shēng', 少林寺: 'Shàolín Sì', 成龙: 'Chéng Lóng', 武侠: 'wǔxiá', 楚河汉界: 'Chǔ hé Hàn jiè', 汉朝: 'Hàncháo',
  唐朝: 'Tángcháo', 宋朝: 'Sòngcháo', 元朝: 'Yuáncháo', 明朝: 'Míngcháo', 清朝: 'Qīngcháo', 唐诗三百首: 'Tángshī sānbǎi shǒu', 五言: 'wǔyán',
  七言: 'qīyán', 四大发明: 'sì dà fāmíng', 唐诗: 'Tángshī', 儒家和道家: 'Rújiā hé Dàojiā', 棋牌: 'qípái', 春晓: 'Chūn xiǎo',
  上有天堂: 'shàng yǒu tiāntáng', 下有苏杭: 'xià yǒu Sū Háng', 珠穆朗玛峰: 'Zhūmùlǎngmǎ Fēng', 蒙古包: 'měnggǔbāo',
}

/** Pinyin d'un groupe de caractères, découpé en mots (mots du vocabulaire HSK reconnus en priorité) */
export function runPinyin(run) {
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
export function annotate(text) {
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


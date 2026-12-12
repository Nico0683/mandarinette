/** Découpage du pinyin accentué en syllabes avec leur ton, pour colorer les tons. */

export type Tone = 1 | 2 | 3 | 4 | 5

/** Morceau de pinyin : une syllabe (ton 1-5) ou un séparateur (espace, apostrophe…) */
export interface PinyinPart {
  text: string
  tone: Tone | 0
  /** Syllabe avec érhua (« huìr ») : correspond à deux caractères (会儿) */
  erhua?: boolean
}

// Syllabes valides du mandarin, sans ton (ü noté v)
const SYLLABLES = new Set('a ai an ang ao ba bai ban bang bao bei ben beng bi bia bian biao bie bin bing bo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng hm hng hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lun luo lv lve m ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu n na nai nan nang nao ne nei nen neng ng ni nian niang niao nie nin ning niu nong nou nu nuan nuo nv nve o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru ruan rui run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo ê'.split(' '))

const MARKS: Record<string, [string, Tone]> = {}
for (const [base, marks] of Object.entries({ a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ', n: 'ńňǹ', m: 'ḿ' })) {
  ;[...marks].forEach((m, i) => (MARKS[m] = [base, (base === 'n' ? i + 2 : base === 'm' ? 2 : i + 1) as Tone]))
}

interface Letter {
  ch: string // lettre normalisée (minuscule, sans ton, ü → v)
  tone: Tone | 0
}

function letters(s: string): Letter[] {
  return [...s].map((c) => {
    const lower = c.toLowerCase()
    const m = MARKS[lower]
    if (m) return { ch: m[0], tone: m[1] }
    return { ch: lower === 'ü' ? 'v' : lower, tone: 0 }
  })
}

const cache = new Map<string, PinyinPart[] | null>()

/**
 * Découpe « xièxie » en [xiè (4), xie (5)]. Avec `chars` (nombre de caractères du mot),
 * le découpage doit tomber juste : un caractère par syllabe (deux pour une syllabe en -r).
 * Renvoie null si le pinyin ne se découpe pas.
 */
export function splitPinyin(p: string, chars?: number): PinyinPart[] | null {
  const key = `${p}|${chars ?? ''}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const res = split(p.normalize('NFC'), chars)
  cache.set(key, res)
  return res
}

const SEP = /[\s'’·-]/

function split(p: string, chars?: number): PinyinPart[] | null {
  const L = letters(p)
  const raw = [...p]
  const isSep = raw.map((c) => SEP.test(c))
  // Sans contrainte de longueur : le découpage le plus court (l'érhua compte un peu plus)
  const memo = new Map<string, { parts: PinyinPart[]; cost: number } | null>()
  const go = (i: number, k: number | undefined): { parts: PinyinPart[]; cost: number } | null => {
    if (i === L.length) return k === undefined || k === 0 ? { parts: [], cost: 0 } : null
    const mk = `${i},${k}`
    if (memo.has(mk)) return memo.get(mk)!
    let best: { parts: PinyinPart[]; cost: number } | null = null
    if (isSep[i]) {
      let j = i
      while (j < L.length && isSep[j]) j++
      const rest = go(j, k)
      if (rest) best = { parts: [{ text: raw.slice(i, j).join(''), tone: 0 }, ...rest.parts], cost: rest.cost }
    } else if (k === undefined || k > 0) {
      for (let j = i + 1; j <= Math.min(L.length, i + 6); j++) {
        if (isSep[j - 1]) break
        let s = L.slice(i, j).map((x) => x.ch).join('')
        let erhua = false
        if (!SYLLABLES.has(s) && s.length > 1 && s.endsWith('r') && s !== 'er' && SYLLABLES.has(s.slice(0, -1))) {
          erhua = true
          s = s.slice(0, -1)
        }
        if (!SYLLABLES.has(s)) continue
        const rest = go(j, k === undefined ? undefined : k - (erhua ? 2 : 1))
        if (!rest) continue
        const cost = rest.cost + (erhua ? 1.5 : 1)
        if (best && best.cost <= cost) continue
        const tone = (L.slice(i, j).find((x) => x.tone)?.tone || 5) as Tone
        best = { parts: [{ text: raw.slice(i, j).join(''), tone, ...(erhua ? { erhua } : {}) }, ...rest.parts], cost }
      }
    }
    memo.set(mk, best)
    return best
  }
  return go(0, chars)?.parts ?? null
}

/**
 * Ton de chaque caractère d'un mot, d'après son pinyin (null si le découpage ne correspond pas).
 * Le 儿 d'une syllabe en -r prend le ton neutre.
 */
export function charTones(han: string, p: string): Tone[] | null {
  const chars = [...han]
  const parts = splitPinyin(p, chars.length)
  if (!parts) return null
  const tones: Tone[] = []
  for (const x of parts) {
    if (!x.tone) continue
    tones.push(x.tone)
    if (x.erhua) tones.push(5)
  }
  return tones.length === chars.length ? tones : null
}

/** Classe de couleur de chaque ton (voir --color-tone1…5 dans index.css) */
export const TONE_CLASS: Record<Tone, string> = { 1: 'text-tone1', 2: 'text-tone2', 3: 'text-tone3', 4: 'text-tone4', 5: 'text-tone5' }

export const TONE_LEGEND: { tone: Tone; label: string; example: string; han: string }[] = [
  { tone: 1, label: '1er ton', example: 'mā', han: '妈' },
  { tone: 2, label: '2e ton', example: 'má', han: '麻' },
  { tone: 3, label: '3e ton', example: 'mǎ', han: '马' },
  { tone: 4, label: '4e ton', example: 'mà', han: '骂' },
  { tone: 5, label: 'neutre', example: 'ma', han: '吗' },
]

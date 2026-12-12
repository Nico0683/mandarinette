export interface Word {
  id: string
  hanzi: string
  pinyin: string
  fr: string[]
  category: string
  hsk: number
}

/** Premier jeu de 30 mots du niveau HSK 1. */
export const HSK1: Word[] = [
  { id: 'nihao', hanzi: '你好', pinyin: 'nǐ hǎo', fr: ['bonjour', 'salut'], category: 'Salutations', hsk: 1 },
  { id: 'xiexie', hanzi: '谢谢', pinyin: 'xièxie', fr: ['merci'], category: 'Salutations', hsk: 1 },
  { id: 'zaijian', hanzi: '再见', pinyin: 'zàijiàn', fr: ['au revoir'], category: 'Salutations', hsk: 1 },
  { id: 'wo', hanzi: '我', pinyin: 'wǒ', fr: ['je', 'moi'], category: 'Pronoms', hsk: 1 },
  { id: 'ni', hanzi: '你', pinyin: 'nǐ', fr: ['tu', 'toi'], category: 'Pronoms', hsk: 1 },
  { id: 'ta-m', hanzi: '他', pinyin: 'tā', fr: ['il', 'lui'], category: 'Pronoms', hsk: 1 },
  { id: 'ta-f', hanzi: '她', pinyin: 'tā', fr: ['elle'], category: 'Pronoms', hsk: 1 },
  { id: 'women', hanzi: '我们', pinyin: 'wǒmen', fr: ['nous'], category: 'Pronoms', hsk: 1 },
  { id: 'shi', hanzi: '是', pinyin: 'shì', fr: ['être', "c'est"], category: 'Verbes', hsk: 1 },
  { id: 'bu', hanzi: '不', pinyin: 'bù', fr: ['non', 'ne… pas'], category: 'Mots-outils', hsk: 1 },
  { id: 'hao', hanzi: '好', pinyin: 'hǎo', fr: ['bien', 'bon'], category: 'Adjectifs', hsk: 1 },
  { id: 'ai', hanzi: '爱', pinyin: 'ài', fr: ['aimer', 'amour'], category: 'Verbes', hsk: 1 },
  { id: 'xihuan', hanzi: '喜欢', pinyin: 'xǐhuan', fr: ['aimer bien', 'apprécier'], category: 'Verbes', hsk: 1 },
  { id: 'chi', hanzi: '吃', pinyin: 'chī', fr: ['manger'], category: 'Verbes', hsk: 1 },
  { id: 'he', hanzi: '喝', pinyin: 'hē', fr: ['boire'], category: 'Verbes', hsk: 1 },
  { id: 'shui', hanzi: '水', pinyin: 'shuǐ', fr: ['eau'], category: 'Nourriture', hsk: 1 },
  { id: 'cha', hanzi: '茶', pinyin: 'chá', fr: ['thé'], category: 'Nourriture', hsk: 1 },
  { id: 'mifan', hanzi: '米饭', pinyin: 'mǐfàn', fr: ['riz (cuit)'], category: 'Nourriture', hsk: 1 },
  { id: 'zhongguo', hanzi: '中国', pinyin: 'Zhōngguó', fr: ['Chine'], category: 'Lieux', hsk: 1 },
  { id: 'ren', hanzi: '人', pinyin: 'rén', fr: ['personne', 'être humain'], category: 'Personnes', hsk: 1 },
  { id: 'pengyou', hanzi: '朋友', pinyin: 'péngyou', fr: ['ami', 'amie'], category: 'Personnes', hsk: 1 },
  { id: 'laoshi', hanzi: '老师', pinyin: 'lǎoshī', fr: ['professeur', 'enseignant'], category: 'Personnes', hsk: 1 },
  { id: 'xuesheng', hanzi: '学生', pinyin: 'xuésheng', fr: ['étudiant', 'élève'], category: 'Personnes', hsk: 1 },
  { id: 'jia', hanzi: '家', pinyin: 'jiā', fr: ['maison', 'famille', 'foyer'], category: 'Lieux', hsk: 1 },
  { id: 'da', hanzi: '大', pinyin: 'dà', fr: ['grand'], category: 'Adjectifs', hsk: 1 },
  { id: 'xiao', hanzi: '小', pinyin: 'xiǎo', fr: ['petit'], category: 'Adjectifs', hsk: 1 },
  { id: 'yi', hanzi: '一', pinyin: 'yī', fr: ['un', '1'], category: 'Nombres', hsk: 1 },
  { id: 'er', hanzi: '二', pinyin: 'èr', fr: ['deux', '2'], category: 'Nombres', hsk: 1 },
  { id: 'san', hanzi: '三', pinyin: 'sān', fr: ['trois', '3'], category: 'Nombres', hsk: 1 },
  { id: 'jintian', hanzi: '今天', pinyin: 'jīntiān', fr: ["aujourd'hui"], category: 'Temps', hsk: 1 },
]

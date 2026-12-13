/** Badges : étapes franchies (mots appris, niveaux HSK, séries, thèmes…), calculés à partir de la progression. */
import { getThemes, levelLabel, type HskSystem, type Word } from '../data/vocab'
import { levelsProgress, type ProgressData } from './progress'
import type { Deck } from './storage'

export type BadgeIcon = 'sprout' | 'brain' | 'graduation' | 'flame' | 'target' | 'puzzle' | 'theme'
/** Rang de la médaille : bronze, argent, or, jade */
export type Tier = 1 | 2 | 3 | 4

export interface Badge {
  id: string
  group: string
  title: string
  zh: string
  desc: string
  icon: BadgeIcon
  /** Icône du thème (badges de thème) */
  themeIcon?: string
  tier: Tier
  value: number
  target: number
}

export const BADGE_GROUPS = ['Mots appris', 'Mots maîtrisés', 'Niveaux HSK', 'Régularité', 'Exercices', 'Thèmes'] as const

function tierOf(i: number, n: number): Tier {
  return Math.min(4, 1 + Math.floor((i * 4) / n)) as Tier
}

/** Meilleure série de jours consécutifs avec au moins un exercice */
export function bestStreak(activity: Record<string, number>): number {
  const days = Object.keys(activity)
    .filter((k) => activity[k] > 0)
    .map((k) => {
      const [y, m, d] = k.split('-').map(Number)
      return Date.UTC(y, m - 1, d) / 86_400_000
    })
    .sort((a, b) => a - b)
  let best = 0
  let run = 0
  for (let i = 0; i < days.length; i++) {
    run = i && days[i] - days[i - 1] === 1 ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

export function computeBadges(words: Word[], deck: Deck, progress: ProgressData, system: HskSystem): Badge[] {
  const out: Badge[] = []
  const studied = Object.keys(deck).length
  const levels = levelsProgress(words, deck, system)
  const mastered = levels.reduce((n, l) => n + l.mastered, 0)
  const exercises = Object.values(progress.activity).reduce((a, b) => a + b, 0)
  const best = bestStreak(progress.activity)

  const series = (
    group: string,
    prefix: string,
    icon: BadgeIcon,
    value: number,
    steps: [number, string, string][],
    desc: (n: number) => string,
  ) =>
    steps.forEach(([target, title, zh], i) =>
      out.push({ id: `${prefix}-${target}`, group, title, zh, desc: desc(target), icon, tier: tierOf(i, steps.length), value, target }),
    )

  series('Mots appris', 'mots', 'sprout', studied, [
    [10, 'Premiers pas', '起步'],
    [50, 'Jeune pousse', '萌芽'],
    [100, 'Cent mots', '百词'],
    [250, 'Lettré en herbe', '书生'],
    [500, 'Bibliothèque vivante', '书库'],
    [1000, 'Mille mots', '千词'],
    [2500, 'Érudit', '学者'],
    [5000, 'Grand maître', '大师'],
  ], (n) => `Étudier ${n.toLocaleString('fr-FR')} mots`)

  series('Mots maîtrisés', 'maitrise', 'brain', mastered, [
    [10, 'Bonne mémoire', '记住'],
    [50, 'Mémoire solide', '牢记'],
    [200, 'Mémoire d’éléphant', '过目不忘'],
    [500, 'Bibliothèque intérieure', '博闻'],
    [1000, 'Mémoire de jade', '玉忆'],
  ], (n) => `Maîtriser ${n.toLocaleString('fr-FR')} mots (révision espacée d’au moins 3 semaines)`)

  // Un niveau est validé à 80 % de mots étudiés, dont la moitié maîtrisés
  levels.forEach((l, i) => {
    const studiedRatio = (l.learning + l.mastered) / (l.total || 1)
    const masteredRatio = l.mastered / (l.total || 1)
    const done = studiedRatio >= 0.8 && masteredRatio >= 0.4
    const label = levelLabel(system, l.level)
    out.push({
      id: `${system}-${l.level}`,
      group: 'Niveaux HSK',
      title: `HSK ${label} validé`,
      zh: `${label} 级`,
      desc: `Étudier 80 % des mots du HSK ${label}, dont la moitié maîtrisés`,
      icon: 'graduation',
      tier: tierOf(i, levels.length),
      // avancement sur 100, le badge est obtenu quand les deux conditions sont remplies
      value: done ? 100 : Math.floor(Math.min(studiedRatio / 0.8, masteredRatio / 0.4, 1) * 99),
      target: 100,
    })
  })

  series('Régularité', 'serie', 'flame', best, [
    [3, 'Bon départ', '开始'],
    [7, 'Une semaine', '一周'],
    [14, 'Quinze jours', '两周'],
    [30, 'Un mois entier', '一个月'],
    [100, 'Cent jours', '百日'],
    [365, 'Une année', '一年'],
  ], (n) => `Pratiquer ${n} jours de suite`)

  series('Exercices', 'exos', 'target', exercises, [
    [50, 'Échauffement', '热身'],
    [200, 'Assidu', '勤奋'],
    [1000, 'Infatigable', '不倦'],
    [5000, 'Persévérance', '坚持'],
  ], (n) => `Faire ${n.toLocaleString('fr-FR')} révisions ou exercices`)

  const order = progress.skills.order?.correct ?? 0
  series('Exercices', 'phrases', 'puzzle', order, [
    [10, 'Petites phrases', '造句'],
    [50, 'Bâtisseur de phrases', '句子高手'],
    [200, 'Grammairien', '语法家'],
  ], (n) => `Remettre ${n} phrases dans l’ordre sans erreur`)

  // Un thème est terminé quand 80 % de ses mots sont étudiés
  getThemes().forEach((t) => {
    const seen = t.words.filter((id) => deck[id]).length
    const target = Math.ceil(t.words.length * 0.8)
    out.push({
      id: `theme-${t.id}`,
      group: 'Thèmes',
      title: t.label,
      zh: t.zh,
      desc: `Étudier ${target} mots du thème (80 %)`,
      icon: 'theme',
      themeIcon: t.icon,
      tier: 3,
      value: seen,
      target,
    })
  })
  return out
}

export const earned = (b: Badge) => b.value >= b.target

const KEY = 'hanzi-fr:badges:v1'
/** Date d'obtention de chaque badge (pour l'afficher et ne fêter qu'une fois) */
export function loadEarned(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}
export function saveEarned(m: Record<string, number>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(m))
  } catch {
    /* stockage indisponible */
  }
}

/** Bronze, argent, or, jade */
export const TIERS: Record<Tier, { ring: string; face: string; label: string }> = {
  1: { ring: '#b8733a', face: 'linear-gradient(145deg,#f1c59b,#c9834a)', label: 'bronze' },
  2: { ring: '#8e979f', face: 'linear-gradient(145deg,#eef1f3,#a9b1b8)', label: 'argent' },
  3: { ring: '#c4931c', face: 'linear-gradient(145deg,#ffe8a3,#e2b23a)', label: 'or' },
  4: { ring: '#24785a', face: 'linear-gradient(145deg,#a9e6c9,#3fa37a)', label: 'jade' },
}


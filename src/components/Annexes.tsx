import { lazy, Suspense } from 'react'
import type { Word } from '../data/vocab'
import type { Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'

/** Pages annexes, ouvertes depuis l'accueil ou le bouton central (chargées à la demande) */
export type Annex = 'lists' | 'themes' | 'radicals' | 'classifiers' | 'culture' | 'travel' | 'fiches' | 'games'

const ListsPage = lazy(() => import('../views/ListsPage').then((m) => ({ default: m.ListsPage })))
const ThemesPage = lazy(() => import('../views/ThemesPage').then((m) => ({ default: m.ThemesPage })))
const RadicalsPage = lazy(() => import('../views/RadicalsPage').then((m) => ({ default: m.RadicalsPage })))
const ClassifiersPage = lazy(() => import('../views/ClassifiersPage').then((m) => ({ default: m.ClassifiersPage })))
const CulturePage = lazy(() => import('../views/CulturePage').then((m) => ({ default: m.CulturePage })))
const FichesPage = lazy(() => import('../views/FichesPage').then((m) => ({ default: m.FichesPage })))
const GamesPage = lazy(() => import('../views/GamesPage').then((m) => ({ default: m.GamesPage })))
const TravelPage = lazy(() => import('../views/TravelPage').then((m) => ({ default: m.TravelPage })))

interface Props {
  annex: Annex
  /** Leçon de culture à ouvrir directement */
  lesson?: string
  words: Word[]
  deck: Deck
  settings: Settings
  onWrite: (h: string) => void
  onPractice: (mode: string, focus?: { name: string; ids: string[] }) => void
  onTheme: (id: string) => void
  onResult: (skill: Skill, ok: boolean) => void
  /** Réponse dans un jeu (objectif du jour) */
  onPlay: () => void
  onReview: () => void
  onClose: () => void
}

export function Annexes({ annex, lesson, words, deck, settings, onWrite, onPractice, onTheme, onResult, onPlay, onReview, onClose }: Props) {
  const { system, script } = settings
  const common = { words, deck, system, script, onWrite, onClose }
  return (
    <Suspense fallback={<div className="fixed inset-0 z-40 bg-black/30" />}>
      {annex === 'lists' && <ListsPage {...common} onPractice={(name, ids) => onPractice('menu', { name, ids })} />}
      {annex === 'culture' && <CulturePage {...common} onResult={onResult} initialLesson={lesson} />}
      {annex === 'themes' && <ThemesPage deck={deck} current={settings.theme} onTheme={onTheme} onClose={onClose} />}
      {annex === 'radicals' && <RadicalsPage {...common} />}
      {annex === 'classifiers' && <ClassifiersPage {...common} onPractice={() => onPractice('measure')} />}
      {annex === 'travel' && <TravelPage onClose={onClose} />}
      {annex === 'games' && <GamesPage words={words} deck={deck} settings={settings} onPlay={onPlay} onReview={onReview} onWrite={onWrite} onClose={onClose} />}
      {annex === 'fiches' && <FichesPage settings={settings} onClose={onClose} />}
    </Suspense>
  )
}

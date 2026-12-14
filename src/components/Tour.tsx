import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { useLayoutEffect, useState, type ReactNode } from 'react'

/** Une étape : un élément mis en lumière (data-tour="…") et son explication */
interface Step {
  target?: string
  title: string
  zh: string
  text: ReactNode
}

const STEPS: Step[] = [
  {
    title: 'Comment ça marche ?',
    zh: '怎么用',
    text: (
      <ol className="mt-2 space-y-2">
        {[
          ['Chaque jour', 'faites la Séance du jour, depuis l’Accueil : ~10 minutes.'],
          ['Les cartes', 'reviennent toutes seules au bon moment pour ne pas oublier.'],
          ['Le reste', 'quand vous en avez envie : exercices, écriture, culture…'],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mandarine text-sm font-bold text-ink">{i + 1}</span>
            <span>
              <b>{t}</b> {d}
            </span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    target: 'daily',
    title: 'La Séance du jour',
    zh: '今日练习',
    text: 'Le plus simple : appuyez ici chaque jour. Elle enchaîne vos cartes, quelques exercices, un point de grammaire et un peu de culture.',
  },
  {
    target: 'review',
    title: 'Réviser',
    zh: '复习',
    text: 'Vos cartes mémoire : les nouveaux mots et ceux à revoir. Le chiffre indique les cartes qui vous attendent aujourd’hui.',
  },
  {
    target: 'hub',
    title: 'Le bouton Activités',
    zh: '活动',
    text: 'Tout le reste est ici : jeux et défis, exercices (sens, tons, pinyin, oral, phrases…), grammaire, culture, phrases de voyage, fiches PDF, vos listes.',
  },
  {
    target: 'write',
    title: 'Écriture',
    zh: '书写',
    text: 'Tracez les caractères au doigt, trait par trait, avec le modèle animé. Ou entraînez-vous à les écrire de mémoire.',
  },
  {
    target: 'dict',
    title: 'Dictionnaire',
    zh: '词典',
    text: 'Cherchez un mot en français, en pinyin ou en caractères. Écoutez-le, voyez des exemples, ajoutez-le à vos listes.',
  },
  {
    target: 'progress',
    title: 'Progrès',
    zh: '进步',
    text: 'Vos jours d’affilée, vos réussites par exercice et vos badges.',
  },
  {
    target: 'settings',
    title: 'Réglages',
    zh: '设置',
    text: 'Votre niveau HSK, l’objectif du jour, le rappel, le mode sombre… Et « Revoir la visite » si besoin.',
  },
  {
    title: 'À vous de jouer !',
    zh: '加油！',
    text: 'Commencez par la Séance du jour : c’est tout ce qu’il faut pour progresser chaque jour.',
  },
]

/** Visite guidée : met en lumière chaque rubrique de l'appli. */
export function Tour({ startLabel, onDone }: { startLabel?: string; onDone: (start: boolean) => void }) {
  const [i, setI] = useState(0)
  const step = STEPS[i]
  const last = i === STEPS.length - 1
  const [rect, setRect] = useState<DOMRect | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const el = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null
      setRect(el ? el.getBoundingClientRect() : null)
    }
    const el = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null
    el?.scrollIntoView({ block: 'nearest' })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [step.target])

  const pad = 6
  // La bulle se place du côté où il y a le plus de place
  const below = rect ? rect.top + rect.height / 2 < window.innerHeight / 2 : false
  const bubbleStyle: React.CSSProperties = rect
    ? below
      ? { top: rect.bottom + pad + 12 }
      : { bottom: window.innerHeight - rect.top + pad + 12 }
    : { top: '50%', transform: 'translateY(-50%)' }

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-label={`Visite guidée : ${step.title}`}>
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl ring-4 ring-mandarine transition-all duration-300"
          style={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.62)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/62" />
      )}
      {/* Bloque les clics sur l'appli pendant la visite */}
      <div className="absolute inset-0" />

      <div className="absolute inset-x-0 flex justify-center px-4" style={bubbleStyle}>
        <div key={i} className="animate-pop w-full max-w-sm rounded-3xl bg-paper p-4 shadow-2xl">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">{step.title}</h2>
            <span className="han text-accent">{step.zh}</span>
          </div>
          <div className="mt-1 text-[15px] leading-relaxed">{step.text}</div>

          <div className="mt-3 flex items-center gap-2">
            <span className="flex-1 text-xs text-muted">
              {i + 1} / {STEPS.length}
            </span>
            {!last && (
              <button type="button" onClick={() => onDone(false)} className="px-2 py-2 text-sm font-medium text-muted">
                Passer
              </button>
            )}
            {i > 0 && (
              <button type="button" aria-label="Précédent" onClick={() => setI(i - 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card">
                <ArrowLeft size={18} />
              </button>
            )}
            {!last && (
              <button type="button" onClick={() => setI(i + 1)} className="flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 font-semibold text-onfill">
                {i === 0 ? 'Visiter' : 'Suivant'} <ArrowRight size={16} />
              </button>
            )}
          </div>
          {last && (
            <div className="mt-2 space-y-1">
              <button type="button" onClick={() => onDone(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-mandarine py-3.5 font-semibold text-ink active:scale-[0.98]">
                <Sparkles size={18} /> {startLabel ?? 'Faire la Séance du jour'}
              </button>
              <button type="button" onClick={() => onDone(false)} className="w-full py-2 text-sm font-medium text-muted">
                Plus tard, explorer l’appli
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { Settings } from '../lib/settings'
import { ReminderPanel } from './ReminderPanel'

const LEVELS: { levels: number[]; title: string; text: string }[] = [
  { levels: [1], title: 'Je débute', text: 'Aucun ou très peu de mots : on commence par le HSK 1.' },
  { levels: [1, 2], title: 'Je connais les bases', text: 'Bonjour, merci, les chiffres… HSK 1 et 2.' },
  { levels: [3], title: 'Niveau intermédiaire', text: 'Je me débrouille au quotidien : HSK 3.' },
  { levels: [4], title: 'Niveau avancé', text: 'Je lis des textes simples : HSK 4 et plus.' },
]
const GOALS: { n: number; title: string; time: string }[] = [
  { n: 10, title: 'Tranquille', time: '~5 min par jour' },
  { n: 20, title: 'Régulier', time: '~10 min par jour' },
  { n: 30, title: 'Motivé', time: '~15 min par jour' },
  { n: 50, title: 'Intensif', time: '~25 min par jour' },
]

/** Premier lancement : bienvenue, niveau, objectif du jour, rappel. */
export function Onboarding({ settings, onChange, onDone }: { settings: Settings; onChange: (s: Settings) => void; onDone: (start: boolean) => void }) {
  const [step, setStep] = useState(0)
  const last = 3
  const base = import.meta.env.BASE_URL

  return (
    <div className="pt-safe pb-safe fixed inset-0 z-[70] flex justify-center bg-paper">
      <div className="flex h-full w-full max-w-md flex-col px-5">
        <div className="flex items-center gap-3 py-3">
          {step > 0 ? (
            <button type="button" aria-label="Retour" onClick={() => setStep((s) => s - 1)} className="rounded-full p-1.5 text-muted">
              <ArrowLeft size={22} />
            </button>
          ) : (
            <span className="w-[34px]" />
          )}
          <div className="flex flex-1 gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-mandarine' : 'bg-line'}`} />
            ))}
          </div>
          <button type="button" onClick={() => onDone(false)} className="text-sm font-medium text-muted">
            Passer
          </button>
        </div>

        <div key={step} className="animate-pop min-h-0 flex-1 overflow-y-auto pb-4">
          {step === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <img src={`${base}logo.svg`} alt="" className="h-28 w-28" />
              <h1 className="mt-3 font-display text-3xl font-semibold">Bienvenue !</h1>
              <p className="han text-xl text-accent">欢迎！</p>
              <p className="mt-3 text-[17px] leading-relaxed">
                Mandarinette vous accompagne pour apprendre le chinois depuis le français, <b>un quartier à la fois</b>.
              </p>
              <ul className="mt-5 w-full space-y-2 text-left">
                {[
                  ['Une séance du jour', 'cartes, exercices, grammaire et culture, en ~10 minutes'],
                  ['Tout le HSK en français', 'avec l’audio de chaque mot et l’écriture au doigt'],
                  ['Culture et voyage', 'des leçons illustrées et les phrases utiles sur place'],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3 rounded-2xl border border-line bg-card p-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-jade text-onfill">
                      <Check size={15} strokeWidth={3} />
                    </span>
                    <span>
                      <b>{t}</b> : {d}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 1 && (
            <>
              <h2 className="mt-4 font-display text-2xl font-semibold">Quel est votre niveau ?</h2>
              <p className="mt-1 text-muted">Les nouveaux mots viendront de ces niveaux. Vous pourrez changer à tout moment.</p>
              <div className="mt-4 space-y-2">
                {LEVELS.map((l) => {
                  const sel = settings.levels.join() === l.levels.join() && !settings.theme
                  return (
                    <Choice key={l.title} selected={sel} onClick={() => onChange({ ...settings, system: 'hsk3', levels: l.levels, theme: null })}>
                      <b className="block">{l.title}</b>
                      <span className="text-sm text-muted">{l.text}</span>
                    </Choice>
                  )
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="mt-4 font-display text-2xl font-semibold">Votre objectif du jour</h2>
              <p className="mt-1 text-muted">Nombre de cartes et d’exercices par jour. La régularité compte plus que la quantité !</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {GOALS.map((g) => (
                  <Choice key={g.n} selected={settings.dailyGoal === g.n} onClick={() => onChange({ ...settings, dailyGoal: g.n })}>
                    <b className="block font-display text-2xl">{g.n}</b>
                    <b className="block">{g.title}</b>
                    <span className="text-sm text-muted">{g.time}</span>
                  </Choice>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="mt-4 font-display text-2xl font-semibold">Un petit rappel ?</h2>
              <p className="mt-1 mb-4 text-muted">À quelle heure voulez-vous qu’on vous rappelle votre séance, les jours où vous n’avez pas encore pratiqué ?</p>
              <ReminderPanel settings={settings} onChange={onChange} />
            </>
          )}
        </div>

        <div className="pb-4">
          {step < last ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="w-full rounded-2xl bg-ink py-4 font-semibold text-onfill active:scale-[0.98]">
              {step === 0 ? 'C’est parti' : 'Continuer'}
            </button>
          ) : (
            <>
              <button type="button" onClick={() => onDone(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-mandarine py-4 font-semibold text-ink active:scale-[0.98]">
                <Sparkles size={18} /> Commencer ma première séance
              </button>
              <button type="button" onClick={() => onDone(false)} className="mt-1 w-full py-2.5 text-sm font-medium text-muted">
                Plus tard, découvrir l’appli d’abord
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative w-full rounded-2xl border-2 p-3.5 text-left transition ${selected ? 'border-accent bg-accent-soft' : 'border-line bg-card'}`}
    >
      {children}
      {selected && (
        <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-onfill">
          <Check size={15} strokeWidth={3} />
        </span>
      )}
    </button>
  )
}

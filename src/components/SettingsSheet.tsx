import { RotateCcw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { levelLabel, levelOf, SYSTEMS, type HskSystem, type Script, type Word } from '../data/vocab'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  onChange: (s: Settings) => void
  onReset: () => void
  onClose: () => void
}

const NEW_PER_DAY = [5, 10, 20, 30]

const SCRIPTS: { id: Script; zh: string; label: string }[] = [
  { id: 'simp', zh: '简', label: 'Simplifié' },
  { id: 'trad', zh: '繁', label: 'Traditionnel' },
  { id: 'both', zh: '简繁', label: 'Les deux' },
]

export function SettingsSheet({ words, deck, settings, onChange, onReset, onClose }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)
  const { system } = settings

  const perLevel = useMemo(() => {
    const m = new Map<number, { total: number; seen: number }>()
    for (const w of words) {
      const l = levelOf(w, system)
      if (!l) continue
      const e = m.get(l) ?? { total: 0, seen: 0 }
      e.total++
      if (deck[w.id]) e.seen++
      m.set(l, e)
    }
    return m
  }, [words, deck, system])

  function toggleLevel(l: number) {
    const has = settings.levels.includes(l)
    const levels = has ? settings.levels.filter((x) => x !== l) : [...settings.levels, l].sort((a, b) => a - b)
    if (levels.length) onChange({ ...settings, levels })
  }

  function setSystem(s: HskSystem) {
    if (s !== system) onChange({ ...settings, system: s, levels: [1] })
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-ink/40" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Réglages"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop pb-safe mx-auto max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-paper px-4 pt-3"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Réglages</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className="rounded-full p-2 text-muted">
            <X size={20} />
          </button>
        </div>

        <Section title="Programme">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(SYSTEMS) as HskSystem[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSystem(s)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  s === system ? 'border-accent bg-accent-soft' : 'border-line bg-card'
                }`}
              >
                <div className={`font-semibold ${s === system ? 'text-accent' : ''}`}>{SYSTEMS[s].label}</div>
                <div className="text-xs text-muted">{s === 'hsk3' ? 'Depuis 2021 · 9 niveaux' : 'Ancien · 6 niveaux'}</div>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Écriture" hint="Les deux : le simplifié en grand, le traditionnel en dessous quand il diffère.">
          <div className="grid grid-cols-3 gap-2">
            {SCRIPTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange({ ...settings, script: s.id })}
                className={`rounded-2xl border px-2 py-2.5 transition ${
                  settings.script === s.id ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-card'
                }`}
              >
                <div className="han text-lg">{s.zh}</div>
                <div className="text-xs">{s.label}</div>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Niveaux à apprendre" hint="Les nouvelles cartes viennent de ces niveaux. Les mots déjà vus restent en révision.">
          <div className="space-y-2">
            {SYSTEMS[system].levels.map((l) => {
              const e = perLevel.get(l) ?? { total: 0, seen: 0 }
              const on = settings.levels.includes(l)
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => toggleLevel(l)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
                    on ? 'border-accent bg-accent-soft' : 'border-line bg-card'
                  }`}
                >
                  <span
                    className={`flex h-10 w-14 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                      on ? 'bg-accent text-white' : 'bg-paper text-muted'
                    }`}
                  >
                    {levelLabel(system, l)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between text-sm">
                      <span className="font-medium">HSK {levelLabel(system, l)}</span>
                      <span className="text-muted">
                        {e.seen} / {e.total.toLocaleString('fr-FR')}
                      </span>
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full bg-jade" style={{ width: `${(e.seen / (e.total || 1)) * 100}%` }} />
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section title="Nouvelles cartes par jour">
          <div className="grid grid-cols-4 gap-2">
            {NEW_PER_DAY.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...settings, newPerDay: n })}
                className={`rounded-xl border py-2.5 font-semibold ${
                  settings.newPerDay === n ? 'border-accent bg-accent text-white' : 'border-line bg-card'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Progression">
          <button
            type="button"
            onClick={() => {
              if (confirmReset) {
                onReset()
                setConfirmReset(false)
              } else setConfirmReset(true)
            }}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl border py-3 font-medium ${
              confirmReset ? 'border-accent bg-accent text-white' : 'border-line bg-card text-accent'
            }`}
          >
            <RotateCcw size={16} />
            {confirmReset ? 'Confirmer : tout effacer' : 'Réinitialiser la progression'}
          </button>
        </Section>

        <p className="pb-4 text-xs leading-relaxed text-muted">
          Vocabulaire : listes HSK de drkameleon/complete-hsk-vocabulary (MIT). Traductions : CFDICT © Chine Informations
          (CC BY-SA 3.0) et compléments CxDICT (CC BY-SA 4.0). Tracés : hanzi-writer-data (Make Me a Hanzi).
        </p>
      </div>
    </div>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      {hint && <p className="mb-2 text-xs text-muted">{hint}</p>}
      {children}
    </section>
  )
}

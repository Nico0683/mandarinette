import { CircleHelp, Volume2, VolumeX, Download, Moon, RotateCcw, Share2, Upload, Sun, SunMoon, X, type LucideIcon } from 'lucide-react'
import { shareApp } from '../lib/install'
import { exportBackup, lastBackup, readBackup, restoreBackup, type BackupInfo } from '../lib/backup'
import { TONE_CLASS, TONE_LEGEND } from '../lib/tones'
import { useMemo, useState } from 'react'
import { ReminderPanel } from './ReminderPanel'
import { getThemes, levelLabel, levelOf, SYSTEMS, type HskSystem, type Script, type Word } from '../data/vocab'
import { ThemeIcon } from './ThemeIcon'
import type { Appearance, Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'
import { setSoundsEnabled, sfx } from '../lib/sfx'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  onChange: (s: Settings) => void
  onReset: () => void
  onTour: () => void
  onClose: () => void
}

const NEW_PER_DAY = [5, 10, 20, 30]
const GOALS = [10, 20, 30, 50]

const APPEARANCES: { id: Appearance; label: string; icon: LucideIcon }[] = [
  { id: 'auto', label: 'Comme le téléphone', icon: SunMoon },
  { id: 'light', label: 'Clair', icon: Sun },
  { id: 'dark', label: 'Sombre', icon: Moon },
]

const SCRIPTS: { id: Script; zh: string; label: string }[] = [
  { id: 'simp', zh: '简', label: 'Simplifié' },
  { id: 'trad', zh: '繁', label: 'Traditionnel' },
  { id: 'both', zh: '简繁', label: 'Les deux' },
]

export function SettingsSheet({ words, deck, settings, onChange, onReset, onTour, onClose }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)
  const { system } = settings
  const themeOn = settings.theme ? getThemes().find((t) => t.id === settings.theme) : undefined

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
    if (settings.theme) {
      // Choisir un niveau quitte le thème en cours
      onChange({ ...settings, theme: null, levels: [l] })
      return
    }
    const has = settings.levels.includes(l)
    const levels = has ? settings.levels.filter((x) => x !== l) : [...settings.levels, l].sort((a, b) => a - b)
    if (levels.length) onChange({ ...settings, levels })
  }

  function setSystem(s: HskSystem) {
    if (s !== system) onChange({ ...settings, system: s, levels: [1] })
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50" onClick={onClose}>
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

        <Section title="Apparence">
          <div className="grid grid-cols-3 gap-2">
            {APPEARANCES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={settings.appearance === id}
                onClick={() => onChange({ ...settings, appearance: id })}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-xs transition ${
                  settings.appearance === id ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-card'
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Sons" hint="Petits bruitages : bonne ou mauvaise réponse, chaque trait d’un caractère, fin de série. Créés par l’appli, sans fichier. Montez le volume « multimédia » du téléphone.">
          <button
            type="button"
            role="switch"
            aria-checked={settings.sounds}
            onClick={() => {
              const on = !settings.sounds
              onChange({ ...settings, sounds: on })
              if (on) {
                setSoundsEnabled(true)
                sfx.correct()
              }
            }}
            className="flex w-full items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 font-medium">
              {settings.sounds ? <Volume2 size={18} /> : <VolumeX size={18} />} Bruitages
            </span>
            <span className={`relative h-6 w-11 rounded-full transition ${settings.sounds ? 'bg-jade' : 'bg-line'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${settings.sounds ? 'left-[22px]' : 'left-0.5'}`} />
            </span>
          </button>
          {settings.sounds && (
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  ['Bonne', () => sfx.correct()],
                  ['Erreur', () => sfx.wrong()],
                  ['Traits', () => [0, 1, 2, 3].forEach((k) => setTimeout(() => (k < 3 ? sfx.stroke(k) : sfx.complete()), k * 260))],
                ] as const
              ).map(([l, f]) => (
                <button key={l} type="button" onClick={f} className="rounded-xl border border-line bg-card py-2 text-sm font-medium">
                  ▶ {l}
                </button>
              ))}
            </div>
          )}
        </Section>

        <Section title="Couleurs des tons" hint="Pinyin et caractères prennent la couleur de leur ton. Masquées pendant les exercices sur les tons.">
          <button
            type="button"
            role="switch"
            aria-checked={settings.toneColors}
            onClick={() => onChange({ ...settings, toneColors: !settings.toneColors })}
            className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-2.5 text-left"
          >
            <span className="grid flex-1 grid-cols-5 gap-1 text-center">
              {TONE_LEGEND.map((t) => (
                <span key={t.tone} className={settings.toneColors ? TONE_CLASS[t.tone] : 'text-muted'}>
                  <span className="han block text-xl leading-tight">{t.han}</span>
                  <span className="block text-sm font-medium">{t.example}</span>
                  <span className="block text-[10px] text-muted">{t.label}</span>
                </span>
              ))}
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${settings.toneColors ? 'bg-jade' : 'bg-line'}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-card shadow transition-all ${settings.toneColors ? 'left-6' : 'left-1'}`} />
            </span>
          </button>
        </Section>

        <Section title="Niveaux à apprendre" hint="Les nouvelles cartes viennent de ces niveaux. Les mots déjà vus restent en révision.">
          {themeOn && (
            <div className="mb-2 flex items-center gap-3 rounded-2xl border border-accent bg-accent-soft px-3 py-2.5">
              <ThemeIcon name={themeOn.icon} size={20} className="text-accent" />
              <span className="min-w-0 flex-1 text-sm">
                Thème en cours : <b>{themeOn.label}</b>
                <span className="block text-xs text-muted">Choisissez un niveau pour revenir au programme HSK.</span>
              </span>
              <button type="button" onClick={() => onChange({ ...settings, theme: null })} className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-accent">
                Arrêter
              </button>
            </div>
          )}
          <div className="space-y-2">
            {SYSTEMS[system].levels.map((l) => {
              const e = perLevel.get(l) ?? { total: 0, seen: 0 }
              const on = !settings.theme && settings.levels.includes(l)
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
                      on ? 'bg-accent text-onfill' : 'bg-paper text-muted'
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
                  settings.newPerDay === n ? 'border-accent bg-accent text-onfill' : 'border-line bg-card'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Objectif du jour" hint="Cartes révisées et exercices faits chaque jour. Suivez-le dans « Progrès ».">
          <div className="grid grid-cols-4 gap-2">
            {GOALS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...settings, dailyGoal: n })}
                className={`rounded-xl border py-2.5 font-semibold ${settings.dailyGoal === n ? 'border-accent bg-accent text-onfill' : 'border-line bg-card'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Rappel quotidien" hint="Un petit rappel les jours où vous n’avez pas encore pratiqué.">
          <ReminderPanel settings={settings} onChange={onChange} />
        </Section>

        <Section title="Sauvegarde" hint="Votre progression n’est que sur ce téléphone. Gardez-en une copie pour la retrouver sur un autre appareil ou après avoir vidé le navigateur.">
          <BackupPanel />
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
              confirmReset ? 'border-accent bg-accent text-onfill' : 'border-line bg-card text-accent'
            }`}
          >
            <RotateCcw size={16} />
            {confirmReset ? 'Confirmer : tout effacer' : 'Réinitialiser la progression'}
          </button>
        </Section>

        <Section title="Aide">
          <button type="button" onClick={onTour} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-medium">
            <CircleHelp size={16} /> Revoir la visite guidée
          </button>
        </Section>

        <Section title="Faire découvrir">
          <ShareButton />
        </Section>

        <Section title="Sources et licences">
          <ul className="space-y-1.5 pb-4 text-xs leading-relaxed text-muted">
            {CREDITS.map(([what, text, url]) => (
              <li key={what}>
                <b className="font-semibold text-ink">{what}</b> :{' '}
                <a href={url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
                  {text}
                </a>
              </li>
            ))}
            <li>
              <a href={`${import.meta.env.BASE_URL}confidentialite.html`} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
                Politique de confidentialité
              </a>{' '}
              : aucune donnée collectée, votre progression reste sur votre appareil.
            </li>
            <li>
              Le vocabulaire traduit de Mandarinette (fichier <code>data/hsk.json</code>) et les fiches PDF qui le reprennent sont dérivés de
              CFDICT et diffusés sous la même licence,{' '}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
                CC BY-SA 4.0
              </a>
              .
            </li>
            <li>
              Leçons, exercices, illustrations, sons et voix : créés pour Mandarinette, avec l’aide d’outils d’intelligence artificielle.
            </li>
            <li>
              « HSK » désigne le test officiel de Chinese Testing International (CTI). Mandarinette est indépendante, ni affiliée à CTI ni
              approuvée par elle.
            </li>
            <li>
              <a href={`${import.meta.env.BASE_URL}licences-tierces.txt`} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
                Licences des composants
              </a>{' '}
              ·{' '}
              <a href={`${import.meta.env.BASE_URL}mentions-legales.html`} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
                Mentions légales
              </a>
            </li>
          </ul>
        </Section>
      </div>
    </div>
  )
}

const CREDITS: [string, string, string][] = [
  ['Listes HSK', 'complete-hsk-vocabulary, drkameleon (MIT)', 'https://github.com/drkameleon/complete-hsk-vocabulary'],
  ['Traductions', 'CFDICT © Chine Informations (CC BY-SA 3.0)', 'https://chine.in/mandarin/dictionnaire/CFDICT/'],
  ['Compléments', 'CxDICT, licryle (CC BY-SA 4.0)', 'https://github.com/licryle/CxDICT'],
  ['Phrases d’exemple', 'Tatoeba et ses contributeurs (CC BY 2.0 FR)', 'https://tatoeba.org/fr'],
  ['Traditionnel ↔ simplifié', 'OpenCC (Apache 2.0)', 'https://github.com/BYVoid/OpenCC'],
  ['Tracés des caractères', 'Make Me a Hanzi / hanzi-writer-data (Arphic Public License)', 'https://github.com/skishore/makemeahanzi'],
  ['Radicaux et composants', 'Make Me a Hanzi, dictionary.txt (LGPL-3, modifié)', `${import.meta.env.BASE_URL}data/LICENSE-chars.txt`],
  ['Illustrations culture', 'Mandarinette, dessins originaux (CC0)', `${import.meta.env.BASE_URL}culture/LICENCE.txt`],
  ['Voix', 'Kokoro-82M v1.1-zh, hexgrad (Apache 2.0), via sherpa-onnx', 'https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh'],
  ['Classificateurs', 'complete-hsk-vocabulary (MIT), explications originales', 'https://github.com/drkameleon/complete-hsk-vocabulary'],
  ['Écriture au doigt', 'hanzi-writer, David Chanin (MIT)', 'https://github.com/chanind/hanzi-writer'],
  ['Pinyin', 'pinyin-pro (MIT)', 'https://github.com/zh-lx/pinyin-pro'],
  ['Police', 'Fredoka (SIL Open Font License) ; fiches PDF : Noto Sans SC et Inter (OFL)', 'https://github.com/hafontia-zz/Fredoka'],
  ['Interface', 'React (MIT), Workbox (MIT)', `${import.meta.env.BASE_URL}licences-tierces.txt`],
  ['Bruitages', 'synthétisés par l’appli (aucun fichier)', `${import.meta.env.BASE_URL}licences-tierces.txt`],
  ['Icônes', 'Lucide (ISC)', 'https://lucide.dev'],
]

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      {hint && <p className="mb-2 text-xs text-muted">{hint}</p>}
      {children}
    </section>
  )
}

function ShareButton() {
  const [msg, setMsg] = useState<string | null>(null)
  return (
    <>
      <button
        type="button"
        onClick={() =>
          void shareApp().then((r) => setMsg(r === 'copied' ? 'Lien copié : collez-le où vous voulez.' : r === 'failed' ? 'nico0683.github.io/mandarinette' : null))
        }
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-medium text-accent"
      >
        <Share2 size={16} />
        Partager Mandarinette
      </button>
      {msg && <p className="mt-2 text-center text-sm text-muted">{msg}</p>}
    </>
  )
}

function BackupPanel() {
  const [last, setLast] = useState(lastBackup)
  const [pending, setPending] = useState<BackupInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() =>
            void exportBackup().then((r) => {
              if (r !== 'cancelled') setLast(lastBackup())
            })
          }
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-medium text-accent"
        >
          <Download size={16} />
          Sauvegarder
        </button>
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-medium text-accent">
          <Upload size={16} />
          Restaurer
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              setError(null)
              readBackup(f).then(setPending, (err: Error) => setError(err.message))
            }}
          />
        </label>
      </div>
      <p className="text-center text-xs text-muted">{last ? `Dernière sauvegarde : ${fmt(last)}` : 'Aucune sauvegarde pour l’instant.'}</p>
      {error && <p className="rounded-2xl bg-accent-soft px-3 py-2 text-sm text-accent">{error}</p>}
      {pending && (
        <div className="rounded-2xl border border-accent bg-accent-soft p-3 text-sm">
          <p>
            Sauvegarde du <b>{fmt(pending.date)}</b> : {pending.words.toLocaleString('fr-FR')} mot{pending.words > 1 ? 's' : ''} étudié
            {pending.words > 1 ? 's' : ''}, {pending.days} jour{pending.days > 1 ? 's' : ''} d’activité.
          </p>
          <p className="mt-1 text-xs text-muted">Elle remplacera toute la progression actuelle de ce téléphone.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPending(null)} className="rounded-xl border border-line bg-card py-2.5 font-medium">
              Annuler
            </button>
            <button type="button" onClick={() => restoreBackup(pending)} className="rounded-xl bg-accent py-2.5 font-semibold text-onfill">
              Restaurer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

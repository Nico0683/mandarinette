import { Check, Mic, Play, Square, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Word } from '../data/vocab'
import { checkTones, melody, pitchTrack, SHAPE_LABEL, spokenTones, TONE_HINT, type ToneCheck } from '../lib/pitch'
import { audioContext, playFile, playRecording, record, recordSupported, trim, type Recording, type RecorderHandle } from '../lib/record'
import { audioSupported, speak } from '../lib/speech'
import { splitPinyin, TONE_CLASS, type Tone } from '../lib/tones'

interface Props {
  word: Word
  done: boolean
  onAnswer: (ok: boolean, note?: string) => void
}

/** Syllabes du mot avec leur ton (érhua : la syllabe en -r compte pour une) */
function syllablesOf(word: Word) {
  const parts = splitPinyin(word.pinyin, [...word.hanzi].length)?.filter((x) => x.tone) ?? []
  const chars = [...word.hanzi]
  const tones = parts.map((x) => x.tone as Tone)
  const spoken = spokenTones(chars.slice(0, tones.length), tones)
  return parts.map((x, i) => ({ text: x.text, tone: spoken[i], written: tones[i] }))
}

/**
 * Exercice oral : l'élève s'enregistre, l'appli mesure la mélodie de sa voix
 * et vérifie la forme de chaque ton (plat, montant, creusé, descendant).
 */
export function OralPractice({ word, done, onAnswer }: Props) {
  const syl = syllablesOf(word)
  const [state, setState] = useState<'idle' | 'recording' | 'result'>('idle')
  const [level, setLevel] = useState(0)
  // Auto-évaluation choisie (pas de micro, ou impossible de parler maintenant)
  const [manual, setManual] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [check, setCheck] = useState<ToneCheck | null>(null)
  const [voice, setVoice] = useState<Recording | null>(null)
  const handle = useRef<RecorderHandle | null>(null)
  const answered = useRef(false)

  useEffect(() => () => {
    handle.current?.stop()
  }, [])

  async function playModel() {
    const ok = await playFile(`${import.meta.env.BASE_URL}audio/${encodeURIComponent(word.hanzi)}.mp3`)
    if (!ok) speak(word.hanzi)
  }

  async function start() {
    audioContext() // réveille l'audio pendant le toucher (iPhone)
    setError(null)
    setState('recording')
    handle.current = await record({
      maxSeconds: 2.5 + syl.length * 0.8,
      onLevel: setLevel,
      onDone: (rec, err) => {
        handle.current = null
        setLevel(0)
        if (!rec) {
          setError(err ?? 'Enregistrement impossible.')
          setState(check ? 'result' : 'idle')
          return
        }
        const r = trim(rec)
        setVoice(r)
        const m = melody(pitchTrack(r.samples, r.sampleRate), syl.length)
        if (!m || m.voiced < 0.08 * syl.length) {
          setError('Je n’ai pas bien entendu la voix. Réessayez, un peu plus fort et plus lentement.')
          setState(check ? 'result' : 'idle')
          return
        }
        const res = checkTones(m, syl.map((s) => s.tone))
        setCheck(res)
        setState('result')
        if (!answered.current) {
          answered.current = true
          const wrong = res.syllables.map((s, i) => (s.ok ? null : syl[i].text)).filter(Boolean)
          onAnswer(res.ok, res.ok ? 'Tons reconnus dans votre voix.' : `Ton à revoir : ${wrong.join(', ')}`)
        }
      },
    })
  }

  if (!recordSupported || manual) {
    return (
      <div className="space-y-2">
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
          {manual ? 'Écoutez le modèle, répétez dans votre tête ou à voix basse, puis évaluez-vous.' : 'Le micro n’est pas accessible sur ce navigateur. Écoutez, répétez à voix haute, puis évaluez-vous.'}
        </p>
        {manual && audioSupported && (
          <button type="button" onClick={() => void playModel()} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-semibold text-accent">
            <Volume2 size={18} /> Écouter le modèle
          </button>
        )}
        {!done && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onAnswer(false)} className="rounded-2xl border border-line bg-card py-3.5 font-semibold">
              À retravailler
            </button>
            <button type="button" onClick={() => onAnswer(true)} className="rounded-2xl bg-jade py-3.5 font-semibold text-onfill">
              Je l'ai bien dit
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {check && <ToneChart check={check} syl={syl} />}
      {error && <p className="text-center text-sm text-vermillon">{error}</p>}
      <div className="flex items-center gap-4">
        {audioSupported ? (
          <button
            type="button"
            onClick={() => void playModel()}
            aria-label="Écouter le modèle"
            className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-line bg-card text-accent"
          >
            <Volume2 size={22} />
            <span className="text-[9px] leading-none">modèle</span>
          </button>
        ) : (
          <span className="w-14" />
        )}
        <button
          type="button"
          onClick={() => (state === 'recording' ? handle.current?.stop() : void start())}
          aria-label={state === 'recording' ? 'Arrêter' : 'Parler'}
          className={`relative flex h-20 w-20 items-center justify-center rounded-full text-onfill shadow-lg transition active:scale-95 ${
            state === 'recording' ? 'bg-vermillon' : 'bg-accent'
          }`}
        >
          {state === 'recording' && (
            <span className="absolute inset-0 rounded-full bg-vermillon/40" style={{ transform: `scale(${1 + level * 0.6})`, transition: 'transform 80ms' }} />
          )}
          <span className="relative">{state === 'recording' ? <Square size={28} /> : <Mic size={32} />}</span>
        </button>
        {voice ? (
          <button
            type="button"
            onClick={() => playRecording(voice)}
            aria-label="Réécouter ma voix"
            className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-line bg-card text-accent"
          >
            <Play size={20} />
            <span className="text-[9px] leading-none">ma voix</span>
          </button>
        ) : (
          <span className="w-14" />
        )}
      </div>
      <p className="text-center text-xs text-muted">
        {state === 'recording'
          ? 'Je vous écoute… (arrêt automatique quand vous vous taisez)'
          : check
            ? 'Touchez le micro pour réessayer.'
            : 'Écoutez le modèle, touchez le micro puis dites le mot.'}
      </p>
      {!check && state !== 'recording' && (
        <button type="button" onClick={() => setManual(true)} className="mt-1 text-xs font-medium text-accent underline underline-offset-2">
          Impossible de parler maintenant ? S’auto-évaluer
        </button>
      )}
    </div>
  )
}

/** Courbe de la voix de l'élève, syllabe par syllabe, avec la forme attendue en pointillés */
function ToneChart({ check, syl }: { check: ToneCheck; syl: { text: string; tone: number; written: number }[] }) {
  const W = 300
  const H = 96
  const n = check.syllables.length
  const sw = W / n
  const y = (st: number) => H / 2 - Math.max(-7, Math.min(7, st)) * (H / 16)
  const target: Record<number, (t: number) => number> = {
    1: () => 4,
    2: (t) => -1 + 5 * t,
    3: (t) => (t < 0.6 ? -1.5 - 4.5 * (t / 0.6) : -6 + 4.5 * ((t - 0.6) / 0.4)),
    4: (t) => 5 - 10 * t,
    5: () => -1,
  }
  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full rounded-2xl border border-line bg-card" role="img" aria-label="Mélodie de votre voix">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--color-line)" strokeDasharray="2 4" />
        {check.syllables.map((s, i) => {
          const x0 = i * sw + 6
          const w = sw - 12
          const pts = s.shape.st
          const tpl = Array.from({ length: 20 }, (_, k) => `${x0 + (k / 19) * w},${y(target[s.tone](k / 19))}`).join(' ')
          const you = pts.map((v, k) => `${x0 + (k / Math.max(1, pts.length - 1)) * w},${y(v)}`).join(' ')
          return (
            <g key={i}>
              {i > 0 && <line x1={i * sw} x2={i * sw} y1="6" y2={H - 6} stroke="var(--color-line)" />}
              <polyline points={tpl} fill="none" stroke={`var(--color-tone${s.tone})`} strokeOpacity="0.45" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 9" />
              <polyline points={you} fill="none" stroke={s.ok ? 'var(--color-jade)' : 'var(--color-vermillon)'} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )
        })}
      </svg>
      <ul className="mt-2 space-y-1">
        {check.syllables.map((s, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className={`mt-0.5 ${s.ok ? 'text-jade' : 'text-vermillon'}`}>{s.ok ? <Check size={16} /> : <X size={16} />}</span>
            <span className={`w-14 shrink-0 font-semibold ${TONE_CLASS[(syl[i].written || 5) as Tone]}`}>{syl[i].text}</span>
            <span className="min-w-0 flex-1 text-muted">
              {s.ok ? (
                <>bien : {TONE_HINT[s.tone]}</>
              ) : (
                <>
                  doit {TONE_HINT[s.tone].replace(/^reste/, 'rester').replace(/^monte/, 'monter').replace(/^descend /, 'descendre ').replace(/^descend$/, 'descendre').replace(/^léger/, 'être léger')} · votre voix {SHAPE_LABEL[s.shape.shape]}
                </>
              )}
              {s.tone !== syl[i].written && <span className="block text-xs">(ici prononcé au {s.tone}e ton : changement de ton)</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-center text-[11px] text-muted">Pointillés : forme attendue · trait plein : votre voix</p>
    </div>
  )
}

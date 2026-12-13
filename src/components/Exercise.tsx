import { Check, Lightbulb, Mic, Square, Volume2, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { mainForm, otherForm, type Script, type Word } from '../data/vocab'
import { checkPinyin, checkSpeech, hanziChoices, meaningChoices, toneChoices, type Choice } from '../lib/exercise'
import { listen, listenSupported, type ListenHandle } from '../lib/listen'
import { numberedToAccented } from '../lib/pinyin'
import type { Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import { audioSupported, speak } from '../lib/speech'
import { pinyin as toPinyin } from 'pinyin-pro'
import { AudioButton } from './AudioButton'
import { Han, Pinyin } from './Tones'
import { CharWriter } from './CharWriter'

interface Props {
  word: Word
  type: Skill
  pool: Word[]
  settings: Settings
  /** Appelé une seule fois, dès la première réponse */
  onAnswer: (correct: boolean) => void
  /** Bouton « Continuer » */
  onNext: () => void
}

const QUESTION: Record<Skill, string> = {
  meaning: 'Que signifie ce mot ?',
  hanzi: 'Quels caractères correspondent ?',
  tone: 'Quelle est la bonne prononciation ?',
  pinyin: 'Écrivez le pinyin',
  oral: 'Prononcez ce mot',
  writing: 'Tracez les caractères de mémoire',
  order: 'Remettez les mots dans l’ordre',
}

function hanziClass(len: number) {
  if (len <= 2) return 'text-6xl'
  if (len <= 3) return 'text-5xl'
  return 'text-4xl'
}

export function Exercise({ word, type, pool, settings, onAnswer, onNext }: Props) {
  const [result, setResult] = useState<boolean | null>(null)
  const [note, setNote] = useState<string | null>(null)
  // Les choix sont tirés une seule fois par question (le composant est recréé à chaque question)
  const choices = useMemo(
    () =>
      type === 'meaning'
        ? meaningChoices(word, pool, settings.system)
        : type === 'hanzi'
          ? hanziChoices(word, pool, settings.system, settings.script)
          : type === 'tone'
            ? toneChoices(word, pool, settings.system)
            : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  function answer(ok: boolean, message?: string) {
    if (result !== null) return
    setResult(ok)
    setNote(message ?? null)
    onAnswer(ok)
  }

  const main = mainForm(word, settings.script)
  const other = otherForm(word, settings.script)
  const showsHanzi = type !== 'hanzi' && type !== 'writing'
  const showsPinyin = type === 'oral' || type === 'writing'
  const showsMeaning = type === 'hanzi' || type === 'pinyin' || type === 'oral' || type === 'writing'

  return (
    <div className="flex h-full flex-col">
      {/* Énoncé */}
      <div className="animate-pop relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto rounded-3xl border border-line bg-card px-5 py-8 text-center shadow-sm">
        <p className="text-sm font-medium text-muted">{QUESTION[type]}</p>
        {showsHanzi && (
          <div className="flex flex-col items-center">
            <Han text={main} p={word.pinyin} plain={!showsPinyin} className={`han ${hanziClass(main.length)} font-medium`} />
            {other && (
              <span className="han mt-1 text-xl text-muted">
                繁 <Han text={other} p={word.pinyin} plain={!showsPinyin} />
              </span>
            )}
          </div>
        )}
        {showsPinyin && <Pinyin p={word.pinyin} han={word.hanzi} className="text-2xl font-medium" />}
        {showsMeaning && <span className="text-xl leading-snug font-semibold">{word.fr.slice(0, 3).join(' · ')}</span>}
        {(type === 'meaning' || type === 'oral') && <AudioButton text={word.hanzi} />}
      </div>

      {/* Réponse */}
      <div className="mt-3 shrink-0">
        {choices.length > 0 && <Choices han={type === 'hanzi'} choices={choices} onPick={(c) => answer(c.correct)} done={result !== null} />}
        {type === 'pinyin' && result === null && <PinyinInput word={word} onAnswer={answer} />}
        {type === 'oral' && <OralInput word={word} done={result !== null} onAnswer={answer} />}
        {type === 'writing' && result === null && <WritingInput text={main} onAnswer={answer} />}
      </div>

      {result !== null && <Feedback word={word} script={settings.script} correct={result} note={note} onNext={onNext} />}
    </div>
  )
}

function Choices({ choices, onPick, done, han }: { choices: Choice[]; onPick: (c: Choice) => void; done: boolean; han?: boolean }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="grid grid-cols-2 gap-2">
      {choices.map((c) => {
        const state = !done ? 'idle' : c.correct ? 'right' : picked === c.id ? 'wrong' : 'dim'
        return (
          <button
            key={c.id}
            type="button"
            disabled={done}
            onClick={() => {
              setPicked(c.id)
              onPick(c)
            }}
            className={`flex min-h-16 items-center justify-center rounded-2xl border-2 px-3 py-2 text-center leading-snug font-medium transition active:scale-[0.97] ${
              han ? 'han text-3xl' : 'text-base'
            } ${
              state === 'right'
                ? 'border-jade bg-jade-soft text-jade'
                : state === 'wrong'
                  ? 'border-vermillon bg-vermillon/10 text-vermillon'
                  : state === 'dim'
                    ? 'border-line bg-card opacity-50'
                    : 'border-line bg-card'
            }`}
          >
            {c.label}
          </button>
        )
      })}
    </div>
  )
}

function PinyinInput({ word, onAnswer }: { word: Word; onAnswer: (ok: boolean, note?: string) => void }) {
  const [value, setValue] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const preview = numberedToAccented(value)
  function submit() {
    if (!value.trim()) return
    const v = checkPinyin(value, word)
    onAnswer(v === 'correct', v === 'tones' ? 'Presque ! Les syllabes sont justes, mais pas les tons.' : undefined)
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="space-y-2"
    >
      <div className="rounded-2xl border-2 border-line bg-card px-4 py-2 focus-within:border-accent">
        <input
          ref={input}
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="ex. dian4nao3"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          className="w-full bg-transparent py-1.5 text-lg outline-none"
        />
        <div className="h-6 text-lg font-medium text-accent">{value && preview !== value ? preview : ''}</div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {['1', '2', '3', '4'].map((t, i) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setValue((v) => v + t)
              input.current?.focus()
            }}
            className="rounded-xl border border-line bg-card py-2.5 font-medium"
            aria-label={`Ton ${t}`}
          >
            {['ā', 'á', 'ǎ', 'à'][i]}
          </button>
        ))}
        <button type="submit" className="rounded-xl bg-ink py-2.5 font-semibold text-onfill">
          OK
        </button>
      </div>
      <p className="text-center text-xs text-muted">Tapez le chiffre du ton après chaque syllabe (ou utilisez les boutons).</p>
    </form>
  )
}

function OralInput({ word, done, onAnswer }: { word: Word; done: boolean; onAnswer: (ok: boolean, note?: string) => void }) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState<{ text: string; ok: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const handle = useRef<ListenHandle | null>(null)

  function start() {
    setError(null)
    setListening(true)
    handle.current = listen(
      (alts) => {
        const r = checkSpeech(alts, word)
        setHeard({ text: r.best, ok: r.ok })
        onAnswer(r.ok, r.best ? `Entendu : ${r.best} (${toPinyin(r.best)})` : undefined)
      },
      setError,
      () => setListening(false),
    )
  }

  if (!listenSupported) {
    // Repli : écouter, répéter, puis s'auto-évaluer
    return (
      <div className="space-y-2">
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
          La reconnaissance vocale n'est pas disponible ici (essayez Chrome sur Android ou Safari sur iPhone). Écoutez, répétez à voix
          haute, puis évaluez-vous.
        </p>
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
      {error && <p className="text-center text-sm text-vermillon">{error}</p>}
      {heard && !done && <p className="text-sm text-muted">Entendu : {heard.text}</p>}
      <div className="flex items-center gap-4">
        {audioSupported && (
          <button
            type="button"
            onClick={() => speak(word.hanzi)}
            aria-label="Écouter le modèle"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-card text-accent"
          >
            <Volume2 size={24} />
          </button>
        )}
        <button
          type="button"
          onClick={() => (listening ? handle.current?.stop() : start())}
          aria-label={listening ? 'Arrêter' : 'Parler'}
          className={`flex h-20 w-20 items-center justify-center rounded-full text-onfill shadow-lg transition active:scale-95 ${
            listening ? 'animate-pulse bg-vermillon' : 'bg-accent'
          }`}
        >
          {listening ? <Square size={28} /> : <Mic size={32} />}
        </button>
        <span className="w-14" />
      </div>
      <p className="text-xs text-muted">{listening ? 'Je vous écoute…' : done ? 'Vous pouvez réessayer pour vous entraîner.' : 'Touchez le micro puis parlez'}</p>
    </div>
  )
}

function WritingInput({ text, onAnswer }: { text: string; onAnswer: (ok: boolean, note?: string) => void }) {
  const chars = [...text]
  const [idx, setIdx] = useState(0)
  const mistakes = useRef(0)
  const size = Math.min(window.innerWidth - 48, window.innerHeight - 470, 300)
  return (
    <div className="flex flex-col items-center gap-2">
      {chars.length > 1 && (
        <div className="flex gap-1.5">
          {chars.map((c, i) => (
            <span
              key={i}
              className={`han flex h-9 w-9 items-center justify-center rounded-lg border text-lg ${
                i < idx ? 'border-jade bg-jade-soft text-jade' : i === idx ? 'border-accent' : 'border-line text-transparent'
              }`}
            >
              {i < idx ? c : '?'}
            </span>
          ))}
        </div>
      )}
      <CharWriter
        key={idx}
        char={chars[idx]}
        size={Math.max(170, size)}
        exercise
        onComplete={(m) => {
          mistakes.current += m
          setTimeout(() => {
            if (idx < chars.length - 1) setIdx(idx + 1)
            else {
              const ok = mistakes.current <= chars.length * 2
              onAnswer(ok, `${mistakes.current} erreur${mistakes.current > 1 ? 's' : ''} de tracé`)
            }
          }, 700)
        }}
      />
      <button type="button" onClick={() => onAnswer(false, 'Passé')} className="inline-flex items-center gap-1 text-sm text-muted">
        <Lightbulb size={14} /> Je ne sais pas
      </button>
    </div>
  )
}

function Feedback({ word, script, correct, note, onNext }: { word: Word; script: Script; correct: boolean; note: string | null; onNext: () => void }) {
  return (
    <div
      className={`animate-pop mt-3 shrink-0 rounded-3xl p-4 ${correct ? 'bg-jade-soft' : 'bg-vermillon/10'}`}
      role="status"
    >
      <div className={`mb-1 flex items-center gap-2 font-semibold ${correct ? 'text-jade' : 'text-vermillon'}`}>
        {correct ? <Check size={20} /> : <X size={20} />}
        {correct ? 'Bravo ! 很好' : 'Pas tout à fait'}
      </div>
      {note && <p className="mb-1 text-sm text-muted">{note}</p>}
      <div className="flex items-center gap-3">
        <Han text={mainForm(word, script)} p={word.pinyin} className="han text-3xl" />
        <div className="min-w-0 flex-1">
          <Pinyin p={word.pinyin} han={word.hanzi} className="block font-medium" />
          <div className="truncate text-sm">{word.fr.slice(0, 3).join(', ')}</div>
        </div>
        <AudioButton text={word.hanzi} size="sm" className="bg-card" />
      </div>
      <button
        type="button"
        autoFocus
        onClick={onNext}
        className={`mt-3 w-full rounded-2xl py-3.5 font-semibold text-onfill ${correct ? 'bg-jade' : 'bg-ink'}`}
      >
        Continuer
      </button>
    </div>
  )
}

import HanziWriter, { type CharDataLoaderFn } from 'hanzi-writer'
import { Eye, EyeOff, Lightbulb, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { sfx } from '../lib/sfx'

const CDN = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0'

const get = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))

// Option de build : tracés regroupés en paquets (hébergements limités en nombre de fichiers)
const SHARDS = Number(import.meta.env.VITE_HANZI_SHARDS) || 0
const shardCache = new Map<number, Promise<Record<string, unknown>>>()
function fromShard(char: string) {
  const i = char.codePointAt(0)! % SHARDS
  let p = shardCache.get(i)
  if (!p) {
    p = get(`${import.meta.env.BASE_URL}hanzi-shards/${i}.json`)
    shardCache.set(i, p)
  }
  return p.then((s) => s[char] ?? Promise.reject(new Error('absent')))
}

/** Données locales (copiées au build pour le hors-ligne), sinon CDN. */
const loader: CharDataLoaderFn = (char, onLoad, onError) => {
  const local = SHARDS ? fromShard(char) : get(`${import.meta.env.BASE_URL}hanzi-data/${char}.json`)
  local
    .catch(() => get(`${CDN}/${encodeURIComponent(char)}.json`))
    .then(onLoad)
    .catch(onError)
}

type Status = 'loading' | 'ready' | 'error' | 'done'

interface Props {
  char: string
  size: number
  onComplete?: (mistakes: number) => void
  /** Mode exercice : sans modèle au départ et sans bouton « Animer » (qui donnerait la réponse) */
  exercise?: boolean
}

export function CharWriter({ char, size, onComplete, exercise = false }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [showOutline, setShowOutline] = useState(!exercise)
  const [mistakes, setMistakes] = useState(0)
  const [strokes, setStrokes] = useState({ done: 0, total: 0 })
  const completeRef = useRef(onComplete)
  useEffect(() => {
    completeRef.current = onComplete
  }, [onComplete])

  function startQuiz(w = writer.current) {
    if (!w) return
    setMistakes(0)
    setStatus('ready')
    w.hideCharacter()
    void w.quiz({
      showHintAfterMisses: 3,
      leniency: 1.2,
      onCorrectStroke: (d) => {
        // Dernier trait : le son « caractère terminé » le remplace
        if (d.strokesRemaining > 0) sfx.stroke(d.strokeNum)
        setStrokes({ done: d.strokeNum + 1, total: d.strokeNum + 1 + d.strokesRemaining })
      },
      onMistake: () => {
        sfx.strokeMiss()
        setMistakes((m) => m + 1)
      },
      onComplete: (summary) => {
        sfx.complete()
        setStatus('done')
        completeRef.current?.(summary.totalMistakes)
      },
    })
  }

  useEffect(() => {
    if (!el.current) return
    el.current.innerHTML = ''
    setStatus('loading')
    setStrokes({ done: 0, total: 0 })
    // Couleurs de la charte, en clair comme en sombre
    const css = getComputedStyle(document.documentElement)
    const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
    const w = HanziWriter.create(el.current, char, {
      width: size,
      height: size,
      padding: Math.round(size * 0.06),
      showCharacter: false,
      showOutline,
      strokeColor: v('--color-ink', '#1f1b16'),
      outlineColor: v('--color-grid', '#eadfd0'),
      highlightColor: v('--color-jade', '#2f7d62'),
      drawingColor: v('--color-accent', '#b9520b'),
      drawingWidth: Math.max(14, Math.round(size / 18)),
      strokeAnimationSpeed: 1.2,
      delayBetweenStrokes: 220,
      charDataLoader: loader,
      onLoadCharDataSuccess: (data) => setStrokes({ done: 0, total: data.strokes.length }),
      onLoadCharDataError: () => setStatus('error'),
    })
    writer.current = w
    startQuiz(w)
    return () => {
      writer.current = null
      w.cancelQuiz()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char, size])

  useEffect(() => {
    const w = writer.current
    if (!w) return
    if (showOutline) w.showOutline()
    else w.hideOutline()
  }, [showOutline])

  function animate() {
    const w = writer.current
    if (!w) return
    w.cancelQuiz()
    setStatus('ready')
    void w.animateCharacter({ onComplete: () => startQuiz() })
  }

  function hint() {
    // Affiche brièvement le caractère complet comme indice
    const w = writer.current
    if (!w) return
    void w.showCharacter({ duration: 200 })
    setTimeout(() => void w.hideCharacter({ duration: 400 }), 900)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative">
        <div
          ref={el}
          className="mizige overflow-hidden rounded-3xl border border-line shadow-sm"
          style={{ width: size, height: size }}
        />
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">Chargement…</div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted">
            Données de traits indisponibles pour « {char} » (connexion requise).
          </div>
        )}
        {status === 'done' && (
          <div className="animate-pop absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-jade px-4 py-1.5 text-sm font-semibold text-onfill shadow">
            {mistakes === 0 ? 'Parfait ! 完美' : `Terminé · ${mistakes} erreur${mistakes > 1 ? 's' : ''}`}
          </div>
        )}
      </div>

      <div className="flex w-full items-center justify-between px-1 text-sm text-muted">
        <span>
          Trait {Math.min(strokes.done + (status === 'done' ? 0 : 1), strokes.total) || '–'} / {strokes.total || '–'}
        </span>
        <span>
          {mistakes} erreur{mistakes > 1 ? 's' : ''}
        </span>
      </div>

      <div className={`grid w-full gap-2 ${exercise ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {!exercise && <ToolButton icon={<Play size={20} />} label="Animer" onClick={animate} />}
        <ToolButton icon={<Lightbulb size={20} />} label="Indice" onClick={hint} />
        <ToolButton
          icon={showOutline ? <EyeOff size={20} /> : <Eye size={20} />}
          label={showOutline ? 'Sans guide' : 'Guide'}
          onClick={() => setShowOutline((s) => !s)}
        />
        <ToolButton icon={<RotateCcw size={20} />} label="Refaire" onClick={() => startQuiz()} primary />
      </div>
    </div>
  )
}

function ToolButton({
  icon,
  label,
  onClick,
  primary,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  primary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-xs font-medium transition active:scale-95 ${
        primary ? 'bg-ink text-onfill' : 'border border-line bg-card text-ink'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

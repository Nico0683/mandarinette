import { Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { CharWriter } from '../components/CharWriter'
import { HSK1 } from '../data/hsk1'
import { HAN_RE } from '../lib/pinyin'

interface Props {
  initialText?: string
}

export function WriteView({ initialText }: Props) {
  const [text, setText] = useState(initialText ?? HSK1[0].hanzi)
  const [charIdx, setCharIdx] = useState(0)
  const [searching, setSearching] = useState(false)
  const [custom, setCustom] = useState('')
  const [size, setSize] = useState(300)
  const box = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)

  // Taille du canevas adaptée à l'écran (largeur et hauteur disponibles)
  useLayoutEffect(() => {
    const update = () => {
      const w = (box.current?.clientWidth ?? 352) - 32
      setSize(Math.round(Math.max(180, Math.min(w, window.innerHeight - 420, 420))))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    chipsRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [text, searching])

  const chars = [...text].filter((c) => HAN_RE.test(c))
  const char = chars[Math.min(charIdx, chars.length - 1)] ?? '我'
  const word = HSK1.find((w) => w.hanzi === text)
  const reading = word?.pinyin ?? pinyin(text)

  function select(t: string) {
    setText(t)
    setCharIdx(0)
  }

  return (
    <div ref={box} className="mx-auto flex h-full max-w-md flex-col">
      {/* Sélecteur de mots, ou saisie d'un autre caractère */}
      {searching ? (
        <form
          className="flex shrink-0 items-center gap-2 px-4 pt-3 pb-2"
          onSubmit={(e) => {
            e.preventDefault()
            if ([...custom].some((c) => HAN_RE.test(c))) {
              select(custom.trim())
              setCustom('')
              setSearching(false)
            }
          }}
        >
          <input
            autoFocus
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Tapez un caractère : 学"
            lang="zh-CN"
            enterKeyHint="go"
            className="han h-11 min-w-0 flex-1 rounded-full border border-line bg-card px-4 outline-none focus:border-accent"
          />
          <button type="submit" className="h-11 rounded-full bg-ink px-4 font-medium text-white">
            Tracer
          </button>
          <button
            type="button"
            aria-label="Annuler"
            onClick={() => setSearching(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card"
          >
            <X size={18} />
          </button>
        </form>
      ) : (
        <div ref={chipsRef} className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 pt-3 pb-2">
          <button
            type="button"
            aria-label="Autre caractère"
            onClick={() => setSearching(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card"
          >
            <Search size={18} />
          </button>
          {HSK1.map((w) => {
            const active = w.hanzi === text
            return (
              <button
                key={w.id}
                type="button"
                data-active={active}
                onClick={() => select(w.hanzi)}
                className={`han h-11 shrink-0 rounded-full border px-3.5 text-lg transition ${
                  active ? 'border-accent bg-accent text-white' : 'border-line bg-card'
                }`}
              >
                {w.hanzi}
              </button>
            )
          })}
        </div>
      )}

      <div className="flex flex-1 flex-col items-center gap-3 overflow-y-auto px-4 pb-4">
        {/* Infos sur le mot + choix du caractère */}
        <div className="flex w-full items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="font-medium text-accent">{reading}</div>
            <div className="truncate text-sm text-muted">{word ? word.fr.join(', ') : 'Hors lexique'}</div>
          </div>
          {chars.length > 1 &&
            chars.map((c, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Caractère ${i + 1}`}
                onClick={() => setCharIdx(i)}
                className={`han h-10 w-10 shrink-0 rounded-xl border text-xl ${
                  i === charIdx ? 'border-accent bg-accent-soft text-accent' : 'border-line'
                }`}
              >
                {c}
              </button>
            ))}
          <AudioButton text={chars.length > 1 ? text : char} size="sm" />
        </div>

        <CharWriter
          key={char + charIdx}
          char={char}
          size={size}
          onComplete={() => setTimeout(() => setCharIdx((i) => Math.min(i + 1, chars.length - 1)), 1200)}
        />
      </div>
    </div>
  )
}

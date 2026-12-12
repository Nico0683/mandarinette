import { Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { CharWriter } from '../components/CharWriter'
import { levelOf, type Word } from '../data/vocab'
import { HAN_RE } from '../lib/pinyin'
import { searchWords } from '../lib/search'
import type { Settings } from '../lib/settings'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  settings: Settings
  initialText?: string
}

export function WriteView({ words, deck, settings, initialText }: Props) {
  // Mots proposés : les derniers révisés, complétés par ceux des niveaux choisis
  const suggestions = useMemo(() => {
    const recent = words
      .filter((w) => deck[w.id])
      .sort((a, b) => (deck[b.id].lastReview ?? 0) - (deck[a.id].lastReview ?? 0))
      .slice(0, 40)
    const levels = new Set(settings.levels)
    const fill = words
      .filter((w) => !deck[w.id] && levels.has(levelOf(w, settings.system) ?? 0))
      .sort((a, b) => a.freq - b.freq)
      .slice(0, Math.max(0, 40 - recent.length))
    return [...recent, ...fill]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words])
  const byHanzi = useMemo(() => new Map(words.map((w) => [w.hanzi, w])), [words])
  const [text, setText] = useState(initialText ?? suggestions[0]?.hanzi ?? '我')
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
  const word = byHanzi.get(text)
  const reading = word?.pinyin ?? pinyin(text)

  // Le mot en cours (venu du dictionnaire par ex.) est ajouté en tête s'il n'est pas proposé
  const chips = suggestions.some((w) => w.hanzi === text)
    ? suggestions.map((w) => w.hanzi)
    : [text, ...suggestions.map((w) => w.hanzi)]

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
            const q = custom.trim()
            // Caractères tapés directement, sinon premier résultat de recherche (pinyin ou français)
            const target = HAN_RE.test(q) ? [...q].filter((c) => HAN_RE.test(c)).join('') : searchWords(words, q, 1)[0]?.hanzi
            if (target) {
              select(target)
              setCustom('')
              setSearching(false)
            }
          }}
        >
          <input
            autoFocus
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="汉字, pinyin ou français"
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
          {chips.map((h) => {
            const active = h === text
            return (
              <button
                key={h}
                type="button"
                data-active={active}
                onClick={() => select(h)}
                className={`han h-11 shrink-0 rounded-full border px-3.5 text-lg transition ${
                  active ? 'border-accent bg-accent text-white' : 'border-line bg-card'
                }`}
              >
                {h}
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
            <div className="truncate text-sm text-muted">{word ? word.fr.join(', ') : 'Hors vocabulaire HSK'}</div>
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

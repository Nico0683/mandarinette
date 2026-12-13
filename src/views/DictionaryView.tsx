import { Check, ChevronRight, Copy, ScanText, Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useDeferredValue, useMemo, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { ThemeIcon } from '../components/ThemeIcon'
import { WordDetail } from '../components/WordDetail'
import { ScanSheet } from '../components/ScanSheet'
import { Han, Pinyin } from '../components/Tones'
import { getThemes, levelLabel, levelOf, mainForm, otherForm, SYSTEMS, wordLevelLabel, type HskSystem, type Script, type Theme, type Word } from '../data/vocab'
import { HAN_RE, normalizeFr, numberedToAccented, stripTones } from '../lib/pinyin'
import { splitPinyin } from '../lib/tones'
import { searchWords } from '../lib/search'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (hanzi: string) => void
  /** Thème présélectionné (depuis l'accueil) */
  initialTheme?: string | null
  /** Thème en cours d'apprentissage */
  learningTheme: string | null
  onLearnTheme: (id: string | null) => void
}

const PAGE = 60

type Sort = 'pinyin' | 'fr' | 'level'
const SORTS: { id: Sort; label: string }[] = [
  { id: 'pinyin', label: 'A–Z pinyin' },
  { id: 'fr', label: 'A–Z français' },
  { id: 'level', label: 'Programme' },
]
const SORT_KEY = 'hanzi-fr:dict-sort'
function readSort(): Sort {
  try {
    const v = localStorage.getItem(SORT_KEY)
    return v === 'fr' || v === 'level' ? v : 'pinyin'
  } catch {
    return 'pinyin'
  }
}

const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true })

/** Clé de tri pinyin : lettres sans tons, puis tons syllabe par syllabe (mā < má < mǎ < mà < ma) */
function pinyinKey(w: Word): [string, string] {
  const letters = stripTones(w.pinyin).replace(/[^a-z]/g, '')
  const tones = (splitPinyin(w.pinyin, [...w.hanzi].length) ?? [])
    .filter((x) => x.tone)
    .map((x) => x.tone)
    .join('')
  return [letters, tones]
}

/** Clé de tri français : premier sens, sans les précisions entre parenthèses en tête */
function frKey(w: Word): string {
  const first = w.fr[0] ?? ''
  return normalizeFr(first.replace(/^(\s*\([^)]*\)\s*)+/, '').replace(/^[^\p{L}\d]+/u, '')) || normalizeFr(first)
}

/** Lettre d'en-tête de section */
function initial(w: Word, sort: Sort): string {
  const k = sort === 'pinyin' ? stripTones(w.pinyin) : frKey(w)
  const c = k.replace(/^[^a-z\d]+/, '')[0] ?? '#'
  return /[a-z]/.test(c) ? c.toUpperCase() : '#'
}

export function DictionaryView({ words, deck, system, script, onWrite, initialTheme = null, learningTheme, onLearnTheme }: Props) {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<number | null>(null)
  const [theme, setTheme] = useState<string | null>(initialTheme)
  const themes = getThemes()
  const themeInfo = themes.find((t) => t.id === theme)
  const [open, setOpen] = useState<Word | null>(null)
  const [scanning, setScanning] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const [copied, setCopied] = useState(false)
  const [now] = useState(Date.now)
  const [sort, setSort] = useState<Sort>(readSort)
  const deferred = useDeferredValue(query)

  // Clés de tri calculées une fois pour tout le vocabulaire
  const keys = useMemo(() => new Map(words.map((w) => [w.id, { py: pinyinKey(w), fr: frKey(w) }])), [words])

  const pool = useMemo(() => {
    const list = words.filter((w) => (level === null || levelOf(w, system) === level) && (!theme || w.themes?.includes(theme)))
    const byLevel = (a: Word, b: Word) => (levelOf(a, system) ?? 99) - (levelOf(b, system) ?? 99) || a.freq - b.freq
    if (sort === 'level') return [...list].sort(byLevel)
    if (sort === 'fr') return [...list].sort((a, b) => collator.compare(keys.get(a.id)!.fr, keys.get(b.id)!.fr) || a.freq - b.freq)
    return [...list].sort((a, b) => {
      const ka = keys.get(a.id)!.py
      const kb = keys.get(b.id)!.py
      return ka[0] < kb[0] ? -1 : ka[0] > kb[0] ? 1 : ka[1] < kb[1] ? -1 : ka[1] > kb[1] ? 1 : a.freq - b.freq
    })
  }, [words, level, theme, system, sort, keys])
  const searching = deferred.trim() !== ''
  const sections = !searching && sort !== 'level'

  const results = useMemo(() => searchWords(pool, deferred), [pool, deferred])

  // Convertisseur : pinyin numéroté → accents ; caractères → pinyin
  const hasHan = HAN_RE.test(query)
  const hasNumbers = /[a-zA-Züv:][0-5]/.test(query)
  const conversion = hasHan ? pinyin(query, { type: 'string' }) : hasNumbers ? numberedToAccented(query) : ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(conversion)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* presse-papiers indisponible */
    }
  }

  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <div className="shrink-0 space-y-2 px-4 pt-3 pb-2">
        <div className="flex gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line bg-card px-3 focus-within:border-accent">
          <Search size={20} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setShown(PAGE)
            }}
            placeholder="Français, pinyin (wo3 ai4 ni3) ou 汉字"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent py-3.5 text-base outline-none"
          />
          {query && (
            <button type="button" aria-label="Effacer" onClick={() => setQuery('')} className="p-1 text-muted">
              <X size={18} />
            </button>
          )}
        </label>
          <button
            type="button"
            onClick={() => setScanning(true)}
            aria-label="Scanner un texte chinois avec l’appareil photo"
            className="flex w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent text-onfill active:scale-95"
          >
            <ScanText size={22} />
            <span className="text-[9px] leading-none font-semibold">Scanner</span>
          </button>
        </div>

        {conversion && (
          <div className="animate-pop flex items-center gap-2 rounded-2xl bg-accent-soft px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium tracking-wide text-accent/80 uppercase">
                {hasHan ? 'Pinyin' : 'Pinyin accentué'}
              </div>
              <div className="text-xl font-medium break-words text-accent">{conversion}</div>
            </div>
            {hasHan && <AudioButton text={query} size="sm" className="bg-card" />}
            <button
              type="button"
              onClick={copy}
              aria-label="Copier"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-accent"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
        )}

        {/* Filtre par niveau */}
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
          {[null, ...SYSTEMS[system].levels].map((l) => (
            <button
              key={l ?? 'all'}
              type="button"
              onClick={() => {
                setLevel(l)
                setShown(PAGE)
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
                level === l ? 'border-ink bg-ink text-onfill' : 'border-line bg-card text-muted'
              }`}
            >
              {l === null ? 'Tous' : `HSK ${levelLabel(system, l)}`}
            </button>
          ))}
        </div>

        {/* Listes par thème */}
        {themes.length > 0 && (
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={theme === t.id}
                onClick={() => {
                  setTheme(theme === t.id ? null : t.id)
                  setShown(PAGE)
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${
                  theme === t.id ? 'border-accent bg-accent text-onfill' : 'border-line bg-card text-muted'
                }`}
              >
                <ThemeIcon name={t.icon} size={15} />
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Tri */}
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-xs text-muted">Trier :</span>
          {SORTS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={sort === o.id}
              onClick={() => {
                setSort(o.id)
                setShown(PAGE)
                try {
                  localStorage.setItem(SORT_KEY, o.id)
                } catch {
                  /* stockage indisponible */
                }
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${sort === o.id ? 'bg-accent-soft text-accent' : 'text-muted'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {themeInfo && !searching && (
          <ThemeBanner theme={themeInfo} words={words} deck={deck} learning={learningTheme === themeInfo.id} onLearn={onLearnTheme} />
        )}
        {results.length ? (
          <>
            <p className="mb-1.5 px-1 text-xs text-muted">
              {deferred.trim()
                ? `${results.length >= 200 ? '200+' : results.length} résultat${results.length > 1 ? 's' : ''}`
                : `${results.length.toLocaleString('fr-FR')} mots`}
              {level !== null && ` · HSK ${levelLabel(system, level)}`}
              {themeInfo && ` · ${themeInfo.label}`}
              {searching && ' · par pertinence'}
            </p>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
              {results.slice(0, shown).map((w, i, arr) => (
                <WordRow
                  section={sections && (i === 0 || initial(arr[i - 1], sort) !== initial(w, sort)) ? initial(w, sort) : undefined}
                  key={w.id}
                  w={w}
                  deck={deck}
                  now={now}
                  system={system}
                  script={script}
                  onOpen={setOpen}
                />
              ))}
            </ul>
            {results.length > shown && (
              <button
                type="button"
                onClick={() => setShown((s) => s + PAGE)}
                className="mt-3 w-full rounded-2xl border border-line bg-card py-3 font-medium"
              >
                Afficher plus ({(results.length - shown).toLocaleString('fr-FR')} restants)
              </button>
            )}
          </>
        ) : (
          <p className="mt-10 text-center text-muted">Aucun mot trouvé.</p>
        )}
      </div>
      {scanning && <ScanSheet words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setScanning(false)} />}
      {open && (
        <WordDetail
          word={open}
          words={words}
          deck={deck}
          system={system}
          script={script}
          onWrite={onWrite}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}

function WordRow({
  section,
  w,
  deck,
  now,
  system,
  script,
  onOpen,
}: {
  section?: string
  w: Word
  deck: Deck
  now: number
  system: HskSystem
  script: Script
  onOpen: (w: Word) => void
}) {
  const card = deck[w.id]
  const due = card && card.due <= now

  return (
    <li>
      {section && (
        <div className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 py-1 font-display text-sm font-semibold text-accent backdrop-blur">
          {section}
        </div>
      )}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${w.hanzi} : ouvrir la fiche`}
        onClick={() => onOpen(w)}
        onKeyDown={(e) => e.key === 'Enter' && onOpen(w)}
        className="flex items-center gap-3 px-4 py-3 active:bg-paper"
      >
        <span className={`han flex shrink-0 flex-col ${w.hanzi.length > 3 ? 'w-24' : 'w-16'}`}>
          <Han text={mainForm(w, script)} p={w.pinyin} className={w.hanzi.length > 3 ? 'text-lg' : 'text-2xl'} />
          {otherForm(w, script) && <Han text={otherForm(w, script)!} p={w.pinyin} className="text-xs opacity-70" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <Pinyin p={w.pinyin} han={w.hanzi} className="truncate font-medium" />
            <span className="shrink-0 text-[11px] text-muted">{wordLevelLabel(w, system)}</span>
          </div>
          <div className="truncate text-sm text-muted">{w.fr.join(', ')}</div>
        </div>
        <AudioButton text={w.hanzi} size="sm" />
        <ChevronRight size={18} className={`shrink-0 ${due ? 'text-accent' : 'text-muted'}`} />
      </div>
    </li>
  )
}

function ThemeBanner({ theme, words, deck, learning, onLearn }: { theme: Theme; words: Word[]; deck: Deck; learning: boolean; onLearn: (id: string | null) => void }) {
  const total = theme.words.length
  const seen = theme.words.filter((id) => deck[id]).length
  const sample = useMemo(() => {
    const byId = new Map(words.map((w) => [w.id, w]))
    return theme.words.slice(0, 6).map((id) => byId.get(id)?.hanzi).filter(Boolean).join(' ')
  }, [theme, words])
  return (
    <div className="animate-pop mb-3 rounded-2xl bg-lune p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card text-accent">
          <ThemeIcon name={theme.icon} size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg leading-tight font-semibold">
            {theme.label} <span className="han text-sm font-normal text-muted">{theme.zh}</span>
          </p>
          <p className="han truncate text-sm text-muted">{sample}…</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span>
          {seen} / {total} mots étudiés
        </span>
        <span>{Math.round((seen / Math.max(1, total)) * 100)} %</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-card">
        <div className="h-full rounded-full bg-jade" style={{ width: `${(seen / Math.max(1, total)) * 100}%` }} />
      </div>
      <button
        type="button"
        onClick={() => onLearn(learning ? null : theme.id)}
        className={`mt-3 w-full rounded-2xl py-3 font-semibold ${learning ? 'border border-ink/15 bg-card text-ink' : 'bg-ink text-onfill'}`}
      >
        {learning ? '✓ Thème en cours · revenir aux niveaux HSK' : 'Apprendre ce thème'}
      </button>
      {!learning && <p className="mt-1.5 text-center text-xs text-muted">Les nouvelles cartes de « Réviser » viendront de ce thème, des plus simples aux plus difficiles.</p>}
    </div>
  )
}

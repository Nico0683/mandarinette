import { Check, ChevronDown, Copy, PenLine, Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useDeferredValue, useMemo, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { Han, Pinyin } from '../components/Tones'
import { levelLabel, levelOf, mainForm, otherForm, SYSTEMS, wordLevelLabel, type HskSystem, type Script, type Word } from '../data/vocab'
import { HAN_RE, normalizeFr, numberedToAccented, stripTones } from '../lib/pinyin'
import { splitPinyin } from '../lib/tones'
import { searchWords } from '../lib/search'
import { formatInterval } from '../lib/sm2'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (hanzi: string) => void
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

export function DictionaryView({ words, deck, system, script, onWrite }: Props) {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<number | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [shown, setShown] = useState(PAGE)
  const [copied, setCopied] = useState(false)
  const [now] = useState(Date.now)
  const [sort, setSort] = useState<Sort>(readSort)
  const deferred = useDeferredValue(query)

  // Clés de tri calculées une fois pour tout le vocabulaire
  const keys = useMemo(() => new Map(words.map((w) => [w.id, { py: pinyinKey(w), fr: frKey(w) }])), [words])

  const pool = useMemo(() => {
    const list = level === null ? words : words.filter((w) => levelOf(w, system) === level)
    const byLevel = (a: Word, b: Word) => (levelOf(a, system) ?? 99) - (levelOf(b, system) ?? 99) || a.freq - b.freq
    if (sort === 'level') return [...list].sort(byLevel)
    if (sort === 'fr') return [...list].sort((a, b) => collator.compare(keys.get(a.id)!.fr, keys.get(b.id)!.fr) || a.freq - b.freq)
    return [...list].sort((a, b) => {
      const ka = keys.get(a.id)!.py
      const kb = keys.get(b.id)!.py
      return ka[0] < kb[0] ? -1 : ka[0] > kb[0] ? 1 : ka[1] < kb[1] ? -1 : ka[1] > kb[1] ? 1 : a.freq - b.freq
    })
  }, [words, level, system, sort, keys])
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
        <label className="flex items-center gap-2 rounded-2xl border border-line bg-card px-3 focus-within:border-accent">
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

        {conversion && (
          <div className="animate-pop flex items-center gap-2 rounded-2xl bg-accent-soft px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium tracking-wide text-accent/80 uppercase">
                {hasHan ? 'Pinyin' : 'Pinyin accentué'}
              </div>
              <div className="text-xl font-medium break-words text-accent">{conversion}</div>
            </div>
            {hasHan && <AudioButton text={query} size="sm" className="bg-white" />}
            <button
              type="button"
              onClick={copy}
              aria-label="Copier"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-accent"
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
                level === l ? 'border-ink bg-ink text-white' : 'border-line bg-card text-muted'
              }`}
            >
              {l === null ? 'Tous' : `HSK ${levelLabel(system, l)}`}
            </button>
          ))}
        </div>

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
        {results.length ? (
          <>
            <p className="mb-1.5 px-1 text-xs text-muted">
              {deferred.trim()
                ? `${results.length >= 200 ? '200+' : results.length} résultat${results.length > 1 ? 's' : ''}`
                : `${results.length.toLocaleString('fr-FR')} mots`}
              {level !== null && ` · HSK ${levelLabel(system, level)}`}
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
                  open={open === w.id}
                  onToggle={setOpen}
                  onWrite={onWrite}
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
  open,
  onToggle,
  onWrite,
}: {
  section?: string
  w: Word
  deck: Deck
  now: number
  system: HskSystem
  script: Script
  open: boolean
  onToggle: (id: string | null) => void
  onWrite: (hanzi: string) => void
}) {
  const card = deck[w.id]
  const days = card ? Math.ceil((card.due - now) / 86_400_000) : 0
  const status = !card ? 'pas encore étudié' : days <= 0 ? 'à réviser' : `dans ${formatInterval(days)}`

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
        onClick={() => onToggle(open ? null : w.id)}
        onKeyDown={(e) => e.key === 'Enter' && onToggle(open ? null : w.id)}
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
        <ChevronDown size={18} className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </div>
      {open && (
        <div className="animate-pop space-y-2 bg-paper/60 px-4 py-3 text-sm">
          <ol className="list-decimal space-y-0.5 pl-5">
            {w.fr.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
          {w.alt?.map((a, i) => (
            <div key={a.pinyin}>
              <AudioButton text={`${w.hanzi}~${i + 2}`} label={`${w.hanzi} ${a.pinyin}`} size="xs" className="mr-1.5 align-middle" />
              <Pinyin p={a.pinyin} han={w.hanzi} className="font-medium" />
              {a.trad && script !== 'simp' && <span className="han"> ({a.trad})</span>} : {a.fr.join(', ')}
            </div>
          ))}
          {w.trad !== w.hanzi && (
            <div>
              <span className="text-muted">Simplifié </span>
              <span className="han text-base">{w.hanzi}</span>
              <span className="text-muted"> · traditionnel </span>
              <span className="han text-base">{w.trad}</span>
            </div>
          )}
          {w.hanzi.length > 1 && (
            <div className="han text-muted">{[...w.hanzi].map((c) => `${c} ${pinyin(c)}`).join(' · ')}</div>
          )}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-muted">
              Révision : {status}
              {w.hsk2 && w.hsk3 && system === 'hsk3' && ` · HSK 2.0 : ${w.hsk2}`}
              {w.hsk2 && w.hsk3 && system === 'hsk2' && ` · HSK 3.0 : ${levelLabel('hsk3', w.hsk3)}`}
            </span>
            <button
              type="button"
              onClick={() => onWrite(w.hanzi)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-medium text-white"
            >
              <PenLine size={16} /> Écrire
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

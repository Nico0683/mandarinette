import { Check, ChevronDown, Copy, PenLine, Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useMemo, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { HSK1, type Word } from '../data/hsk1'
import { HAN_RE, numberedToAccented } from '../lib/pinyin'
import { formatInterval } from '../lib/sm2'
import { searchWords } from '../lib/search'
import type { Deck } from '../lib/storage'

interface Props {
  deck: Deck
  onWrite: (hanzi: string) => void
}

export function DictionaryView({ deck, onWrite }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [now] = useState(Date.now)

  const results = useMemo(() => searchWords(HSK1, query), [query])

  // Convertisseur : pinyin numéroté → accents ; caractères → pinyin
  const hasHan = HAN_RE.test(query)
  const hasNumbers = /[a-zA-Züv:][0-5]/.test(query)
  const conversion = hasHan
    ? pinyin(query, { type: 'string' })
    : hasNumbers
      ? numberedToAccented(query)
      : ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(conversion)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* presse-papiers indisponible */
    }
  }

  const grouped = useMemo(() => {
    if (query.trim()) return null
    const map = new Map<string, Word[]>()
    for (const w of HSK1) map.set(w.category, [...(map.get(w.category) ?? []), w])
    return [...map.entries()]
  }, [query])

  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <div className="shrink-0 space-y-2 px-4 pt-3 pb-2">
        <label className="flex items-center gap-2 rounded-2xl border border-line bg-card px-3 focus-within:border-accent">
          <Search size={20} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Français, pinyin (wo3 ai4 ni3) ou 汉字"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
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
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {grouped ? (
          grouped.map(([cat, words]) => (
            <section key={cat} className="mb-4">
              <h3 className="mb-1.5 px-1 text-xs font-semibold tracking-wide text-muted uppercase">{cat}</h3>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                {words.map((w) => (
                  <WordRow key={w.id} w={w} deck={deck} now={now} open={open === w.id} onToggle={setOpen} onWrite={onWrite} />
                ))}
              </ul>
            </section>
          ))
        ) : results.length ? (
          <>
            <p className="mb-1.5 px-1 text-xs text-muted">
              {results.length} résultat{results.length > 1 ? 's' : ''} · HSK 1
            </p>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
              {results.map((w) => (
                <WordRow key={w.id} w={w} deck={deck} now={now} open={open === w.id} onToggle={setOpen} onWrite={onWrite} />
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-10 text-center text-muted">Aucun mot trouvé dans le lexique HSK 1.</p>
        )}
      </div>
    </div>
  )
}

function WordRow({
  w,
  deck,
  now,
  open,
  onToggle,
  onWrite,
}: {
  w: Word
  deck: Deck
  now: number
  open: boolean
  onToggle: (id: string | null) => void
  onWrite: (hanzi: string) => void
}) {
  const card = deck[w.id]
  const days = card ? Math.ceil((card.due - now) / 86_400_000) : 0
  const status = !card ? 'Nouveau' : days <= 0 ? 'À réviser' : `Dans ${formatInterval(days)}`

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        onClick={() => onToggle(open ? null : w.id)}
        onKeyDown={(e) => e.key === 'Enter' && onToggle(open ? null : w.id)}
        className="flex items-center gap-3 px-4 py-3 active:bg-paper"
      >
        <span className="han w-16 shrink-0 text-2xl">{w.hanzi}</span>
        <div className="min-w-0 flex-1">
          <div className="font-medium text-accent">{w.pinyin}</div>
          <div className="truncate text-sm text-muted">{w.fr.join(', ')}</div>
        </div>
        <AudioButton text={w.hanzi} size="sm" />
        <ChevronDown size={18} className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </div>
      {open && (
        <div className="animate-pop flex items-center gap-2 bg-paper/60 px-4 py-3">
          <div className="flex-1 text-sm">
            <div>
              <span className="text-muted">Caractères : </span>
              <span className="han">
                {[...w.hanzi].map((c) => `${c} (${pinyin(c)})`).join(' · ')}
              </span>
            </div>
            <div>
              <span className="text-muted">Révision : </span>
              {status}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onWrite(w.hanzi)}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white"
          >
            <PenLine size={16} /> Écrire
          </button>
        </div>
      )}
    </li>
  )
}

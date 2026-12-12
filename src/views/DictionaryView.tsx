import { Check, ChevronDown, Copy, PenLine, Search, X } from 'lucide-react'
import { pinyin } from 'pinyin-pro'
import { useDeferredValue, useMemo, useState } from 'react'
import { AudioButton } from '../components/AudioButton'
import { levelLabel, levelOf, mainForm, otherForm, SYSTEMS, wordLevelLabel, type HskSystem, type Script, type Word } from '../data/vocab'
import { HAN_RE, numberedToAccented } from '../lib/pinyin'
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

export function DictionaryView({ words, deck, system, script, onWrite }: Props) {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<number | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [shown, setShown] = useState(PAGE)
  const [copied, setCopied] = useState(false)
  const [now] = useState(Date.now)
  const deferred = useDeferredValue(query)

  const pool = useMemo(() => {
    const list = level === null ? words : words.filter((w) => levelOf(w, system) === level)
    // Sans recherche : ordre d'apprentissage du programme choisi
    return [...list].sort((a, b) => (levelOf(a, system) ?? 99) - (levelOf(b, system) ?? 99) || a.freq - b.freq)
  }, [words, level, system])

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
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {results.length ? (
          <>
            <p className="mb-1.5 px-1 text-xs text-muted">
              {deferred.trim()
                ? `${results.length >= 200 ? '200+' : results.length} résultat${results.length > 1 ? 's' : ''}`
                : `${results.length.toLocaleString('fr-FR')} mots`}
              {level !== null && ` · HSK ${levelLabel(system, level)}`}
            </p>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
              {results.slice(0, shown).map((w) => (
                <WordRow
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
  w,
  deck,
  now,
  system,
  script,
  open,
  onToggle,
  onWrite,
}: {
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
      <div
        role="button"
        tabIndex={0}
        onClick={() => onToggle(open ? null : w.id)}
        onKeyDown={(e) => e.key === 'Enter' && onToggle(open ? null : w.id)}
        className="flex items-center gap-3 px-4 py-3 active:bg-paper"
      >
        <span className={`han flex shrink-0 flex-col ${w.hanzi.length > 3 ? 'w-24' : 'w-16'}`}>
          <span className={w.hanzi.length > 3 ? 'text-lg' : 'text-2xl'}>{mainForm(w, script)}</span>
          {otherForm(w, script) && <span className="text-xs text-muted">{otherForm(w, script)}</span>}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate font-medium text-accent">{w.pinyin}</span>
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
              <span className="font-medium text-accent">{a.pinyin}</span>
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

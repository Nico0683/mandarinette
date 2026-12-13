import { Check, Plus, Star, TriangleAlert, X } from 'lucide-react'
import { useState } from 'react'
import { createList, FAVORITES, HARD, LIST_IDEAS, toggleWord, useLists } from '../lib/lists'
import { useBackClose } from '../lib/useBack'

/** Choisir les listes d'un mot (cases à cocher) et en créer de nouvelles. */
export function ListPicker({ wordId, label, onClose }: { wordId: string; label: string; onClose: () => void }) {
  const lists = useLists()
  const close = useBackClose(onClose)
  const [name, setName] = useState('')
  const ideas = LIST_IDEAS.filter((i) => !lists.some((l) => l.name.toLowerCase() === i.toLowerCase())).slice(0, 4)

  function create(n: string) {
    if (!n.trim()) return
    const l = createList(n)
    toggleWord(l.id, wordId, true)
    setName('')
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/50" onClick={close}>
      <div
        role="dialog"
        aria-label={`Listes de ${label}`}
        onClick={(e) => e.stopPropagation()}
        className="animate-pop pb-safe mx-auto max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-paper px-4 pt-3"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Ajouter <span className="han">{label}</span> à…
          </h2>
          <button type="button" aria-label="Fermer" onClick={close} className="rounded-full p-2 text-muted">
            <X size={20} />
          </button>
        </div>
        <ul className="space-y-2">
          {lists.map((l) => {
            const on = l.words.includes(wordId)
            return (
              <li key={l.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleWord(l.id, wordId)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left ${on ? 'border-accent bg-accent-soft' : 'border-line bg-card'}`}
                >
                  <ListIcon id={l.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{l.name}</span>
                    <span className="text-xs text-muted">
                      {l.words.length} mot{l.words.length > 1 ? 's' : ''}
                    </span>
                  </span>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-md border-2 ${on ? 'border-accent bg-accent text-onfill' : 'border-line'}`}>
                    {on && <Check size={16} strokeWidth={3} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            create(name)
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nouvelle liste…"
            maxLength={40}
            enterKeyHint="done"
            className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-card px-4 py-2.5 outline-none focus:border-accent"
          />
          <button type="submit" disabled={!name.trim()} aria-label="Créer la liste" className="rounded-2xl bg-ink px-4 text-onfill disabled:opacity-40">
            <Plus size={20} />
          </button>
        </form>
        {ideas.length > 0 && (
          <div className="mt-2 mb-4 flex flex-wrap gap-1.5">
            {ideas.map((i) => (
              <button key={i} type="button" onClick={() => create(i)} className="rounded-full border border-line bg-card px-3 py-1 text-sm text-muted">
                + {i}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ListIcon({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  if (id === FAVORITES)
    return (
      <span className={`flex ${box} shrink-0 items-center justify-center rounded-xl bg-mandarine/25 text-accent`}>
        <Star size={18} fill="currentColor" />
      </span>
    )
  if (id === HARD)
    return (
      <span className={`flex ${box} shrink-0 items-center justify-center rounded-xl bg-vermillon/15 text-vermillon`}>
        <TriangleAlert size={18} />
      </span>
    )
  return (
    <span className={`flex ${box} shrink-0 items-center justify-center rounded-xl bg-lune font-display font-semibold text-accent`}>
      <ListGlyph />
    </span>
  )
}

function ListGlyph() {
  return <span className="han text-base">单</span>
}
